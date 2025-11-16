import { pool, DB_SCHEMA } from '../config/database';
import { NotFoundError, DatabaseError } from '../middleware/errorHandler';

export interface Tender {
  tender_id?: number;
  tender_title: string;
  tender_reference_no?: string;
  description?: string;
  tender_type?: 'Goods' | 'Services' | 'Works';
  tender_type_cover?: string;
  selection_method: 'L1' | 'QCBS' | 'Item wise L1';
  pre_qualification?: boolean;
  minimum_technical_score?: number;
  technical_weightage?: number;
  financial_weightage?: number;
  qcb_score_formula?: string;
  department?: string;
  division?: string;
  tender_category?: 'Open' | 'Limited' | 'Single';
  tender_validity_days?: number;
  publication_date?: Date;
  prebid_query_submission?: Date;
  bid_submission_end?: Date;
  prebid_meeting_required?: boolean;
  prebid_meeting_datetime?: Date;
  prebid_meeting_location?: string;
  bid_opening_datetime?: Date;
  emd_required?: boolean;
  emd_amount?: number;
  emd_exemption_allowed?: boolean;
  emd_submission_mode?: string;
  tender_fee?: number;
  tender_fee_payment_mode?: 'Online' | 'Offline';
  performance_security_percent?: number;
  created_at?: Date;
  updated_at?: Date;
}

export class TenderModel {
  private static tableName = `${DB_SCHEMA}.tenders`;

  static async create(tender: Tender): Promise<Tender> {
    const query = `
      INSERT INTO ${this.tableName} (
        tender_title, description, tender_type, tender_type_cover, selection_method,
        pre_qualification, minimum_technical_score, technical_weightage,
        financial_weightage, qcb_score_formula, department, division,
        tender_category, tender_validity_days, prebid_query_submission,
        bid_submission_end, prebid_meeting_required, prebid_meeting_datetime,
        prebid_meeting_location, bid_opening_datetime, emd_required,
        emd_amount, emd_exemption_allowed, emd_submission_mode, tender_fee,
        tender_fee_payment_mode, performance_security_percent
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
        $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27
      ) RETURNING *
    `;

    const values = [
      tender.tender_title,
      tender.description || null,
      tender.tender_type || null,
      tender.tender_type_cover || null,
      tender.selection_method,
      tender.pre_qualification || false,
      tender.minimum_technical_score || null,
      tender.technical_weightage || null,
      tender.financial_weightage || null,
      tender.qcb_score_formula || null,
      tender.department || null,
      tender.division || null,
      tender.tender_category || null,
      tender.tender_validity_days || null,
      tender.prebid_query_submission || null,
      tender.bid_submission_end || null,
      tender.prebid_meeting_required || false,
      tender.prebid_meeting_datetime || null,
      tender.prebid_meeting_location || null,
      tender.bid_opening_datetime || null,
      tender.emd_required || false,
      tender.emd_amount || null,
      tender.emd_exemption_allowed || false,
      tender.emd_submission_mode || 'Online',
      tender.tender_fee || null,
      tender.tender_fee_payment_mode || null,
      tender.performance_security_percent || null,
    ];

    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error: any) {
      throw new DatabaseError(error.message);
    }
  }

  static async findAll(filters?: {
    tender_type?: string;
    selection_method?: string;
    tender_category?: string;
    department?: string;
    status?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ tenders: Tender[]; total: number }> {
    let query = `SELECT * FROM ${this.tableName}`;
    const conditions: string[] = [];
    const values: any[] = [];
    let paramCount = 0;

    if (filters) {
      if (filters.tender_type) {
        paramCount++;
        conditions.push(`tender_type = $${paramCount}`);
        values.push(filters.tender_type);
      }
      if (filters.selection_method) {
        paramCount++;
        conditions.push(`selection_method = $${paramCount}`);
        values.push(filters.selection_method);
      }
      if (filters.tender_category) {
        paramCount++;
        conditions.push(`tender_category = $${paramCount}`);
        values.push(filters.tender_category);
      }
      if (filters.department) {
        paramCount++;
        conditions.push(`department ILIKE $${paramCount}`);
        values.push(`%${filters.department}%`);
      }
      
      // Status filter: Active (bid_submission_end > NOW()), Closed (bid_submission_end < NOW()), Draft (bid_submission_end IS NULL)
      if (filters.status) {
        const status = filters.status.toLowerCase();
        if (status === 'active') {
          conditions.push(`bid_submission_end > NOW()`);
        } else if (status === 'closed') {
          conditions.push(`bid_submission_end < NOW()`);
        } else if (status === 'draft') {
          conditions.push(`bid_submission_end IS NULL`);
        }
      }
      
      // Search filter: search across multiple fields
      if (filters.search && filters.search.trim() !== '') {
        paramCount++;
        const searchTerm = `%${filters.search.trim()}%`;
        conditions.push(`(
          tender_title ILIKE $${paramCount} OR
          description ILIKE $${paramCount} OR
          tender_reference_no ILIKE $${paramCount} OR
          department ILIKE $${paramCount} OR
          division ILIKE $${paramCount}
        )`);
        values.push(searchTerm);
      }
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` ORDER BY created_at DESC`;

    const limit = filters?.limit || 10;
    const offset = filters?.offset || 0;
    paramCount++;
    query += ` LIMIT $${paramCount}`;
    values.push(limit);
    paramCount++;
    query += ` OFFSET $${paramCount}`;
    values.push(offset);

    try {
      // Build count query with same conditions
      let countQuery = `SELECT COUNT(*) FROM ${this.tableName}`;
      const countValues: any[] = [];
      let countParamCount = 0;
      const countConditions: string[] = [];

      if (filters) {
        if (filters.tender_type) {
          countParamCount++;
          countConditions.push(`tender_type = $${countParamCount}`);
          countValues.push(filters.tender_type);
        }
        if (filters.selection_method) {
          countParamCount++;
          countConditions.push(`selection_method = $${countParamCount}`);
          countValues.push(filters.selection_method);
        }
        if (filters.tender_category) {
          countParamCount++;
          countConditions.push(`tender_category = $${countParamCount}`);
          countValues.push(filters.tender_category);
        }
        if (filters.department) {
          countParamCount++;
          countConditions.push(`department ILIKE $${countParamCount}`);
          countValues.push(`%${filters.department}%`);
        }
        
        if (filters.status) {
          const status = filters.status.toLowerCase();
          if (status === 'active') {
            countConditions.push(`bid_submission_end > NOW()`);
          } else if (status === 'closed') {
            countConditions.push(`bid_submission_end < NOW()`);
          } else if (status === 'draft') {
            countConditions.push(`bid_submission_end IS NULL`);
          }
        }
        
        if (filters.search && filters.search.trim() !== '') {
          countParamCount++;
          const searchTerm = `%${filters.search.trim()}%`;
          countConditions.push(`(
            tender_title ILIKE $${countParamCount} OR
            description ILIKE $${countParamCount} OR
            tender_reference_no ILIKE $${countParamCount} OR
            department ILIKE $${countParamCount} OR
            division ILIKE $${countParamCount}
          )`);
          countValues.push(searchTerm);
        }
      }

      if (countConditions.length > 0) {
        countQuery += ` WHERE ${countConditions.join(' AND ')}`;
      }
      
      const [result, countResult] = await Promise.all([
        pool.query(query, values),
        pool.query(countQuery, countValues),
      ]);

      return {
        tenders: result.rows,
        total: parseInt(countResult.rows[0].count, 10),
      };
    } catch (error: any) {
      throw new DatabaseError(error.message);
    }
  }

  static async findById(tenderId: number): Promise<Tender> {
    const query = `SELECT * FROM ${this.tableName} WHERE tender_id = $1`;
    
    try {
      const result = await pool.query(query, [tenderId]);
      if (result.rows.length === 0) {
        throw new NotFoundError('Tender');
      }
      return result.rows[0];
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new DatabaseError(error.message);
    }
  }

  static async update(tenderId: number, tender: Partial<Tender>): Promise<Tender> {
    const fields: string[] = [];
    const values: any[] = [];
    const addedColumns = new Set<string>(); // Track which columns have been added
    let paramCount = 0;

    // Map of field names to database column names (camelCase to snake_case)
    // Also handles aliases like min_technical_score -> minimum_technical_score
    const fieldToColumnMap: { [key: string]: string } = {
      tender_title: 'tender_title',
      tender_reference_no: 'tender_reference_no',
      description: 'description',
      tender_type: 'tender_type',
      tender_type_cover: 'tender_type_cover',
      selection_method: 'selection_method',
      pre_qualification: 'pre_qualification',
      minimum_technical_score: 'minimum_technical_score',
      min_technical_score: 'minimum_technical_score', // Alias handling
      technical_weightage: 'technical_weightage',
      financial_weightage: 'financial_weightage',
      qcb_score_formula: 'qcb_score_formula',
      department: 'department',
      division: 'division',
      tender_category: 'tender_category',
      tender_validity_days: 'tender_validity_days',
      publication_date: 'publication_date',
      prebid_query_submission: 'prebid_query_submission',
      bid_submission_end: 'bid_submission_end',
      prebid_meeting_required: 'prebid_meeting_required',
      prebid_meeting_datetime: 'prebid_meeting_datetime',
      prebid_meeting_location: 'prebid_meeting_location',
      bid_opening_datetime: 'bid_opening_datetime',
      emd_required: 'emd_required',
      emd_amount: 'emd_amount',
      emd_exemption_allowed: 'emd_exemption_allowed',
      emd_submission_mode: 'emd_submission_mode',
      tender_fee: 'tender_fee',
      tender_fee_payment_mode: 'tender_fee_payment_mode',
      performance_security_percent: 'performance_security_percent',
    };

    // Process fields, prioritizing minimum_technical_score over min_technical_score if both exist
    const keys = Object.keys(tender);
    
    // If both min_technical_score and minimum_technical_score exist, remove min_technical_score
    // Use type assertion since min_technical_score is an alias, not part of the Tender interface
    if (keys.includes('minimum_technical_score') && keys.includes('min_technical_score')) {
      delete (tender as any).min_technical_score;
    }

    Object.keys(tender).forEach((key) => {
      if (key !== 'tender_id' && key !== 'created_at' && key !== 'updated_at' && tender[key as keyof Tender] !== undefined) {
        // Get the database column name from the map
        const columnName = fieldToColumnMap[key];
        
        // Only add if it's a valid column (exists in the map) and hasn't been added yet
        if (columnName && !addedColumns.has(columnName)) {
          addedColumns.add(columnName);
          paramCount++;
          fields.push(`${columnName} = $${paramCount}`);
          values.push(tender[key as keyof Tender]);
        }
      }
    });

    if (fields.length === 0) {
      return this.findById(tenderId);
    }

    paramCount++;
    fields.push(`updated_at = $${paramCount}`);
    values.push(new Date());
    paramCount++;
    values.push(tenderId);

    const query = `
      UPDATE ${this.tableName}
      SET ${fields.join(', ')}
      WHERE tender_id = $${paramCount}
      RETURNING *
    `;

    try {
      const result = await pool.query(query, values);
      if (result.rows.length === 0) {
        throw new NotFoundError('Tender');
      }
      return result.rows[0];
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new DatabaseError(error.message);
    }
  }

  static async delete(tenderId: number): Promise<void> {
    const query = `DELETE FROM ${this.tableName} WHERE tender_id = $1 RETURNING tender_id`;
    
    try {
      const result = await pool.query(query, [tenderId]);
      if (result.rows.length === 0) {
        throw new NotFoundError('Tender');
      }
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new DatabaseError(error.message);
    }
  }
}




