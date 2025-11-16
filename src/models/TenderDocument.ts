import { pool, DB_SCHEMA } from '../config/database';
import { NotFoundError, DatabaseError } from '../middleware/errorHandler';

export interface TenderDocument {
  document_id?: number;
  tender_id: number;
  document_type?: 'Tender Document' | 'Technical Specification' | 'BOQ Format' | 'Terms & Conditions' | 'Draft Contract' | 'Additional Supporting Document';
  file_name?: string;
  file_path: string;
  file_size?: number;
  mime_type?: string;
  uploaded_by?: string;
  uploaded_at?: Date;
}

export class TenderDocumentModel {
  private static tableName = `${DB_SCHEMA}.tender_documents`;

  static async create(document: TenderDocument): Promise<TenderDocument> {
    const query = `
      INSERT INTO ${this.tableName} (
        tender_id, document_type, file_name, file_path,
        file_size, mime_type, uploaded_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const values = [
      document.tender_id,
      document.document_type || null,
      document.file_name || null,
      document.file_path,
      document.file_size || null,
      document.mime_type || null,
      document.uploaded_by || null,
    ];

    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error: any) {
      throw new DatabaseError(error.message);
    }
  }

  static async findByTenderId(tenderId: number): Promise<TenderDocument[]> {
    const query = `SELECT * FROM ${this.tableName} WHERE tender_id = $1 ORDER BY uploaded_at DESC`;
    
    try {
      const result = await pool.query(query, [tenderId]);
      return result.rows;
    } catch (error: any) {
      throw new DatabaseError(error.message);
    }
  }

  static async findById(documentId: number): Promise<TenderDocument> {
    const query = `SELECT * FROM ${this.tableName} WHERE document_id = $1`;
    
    try {
      const result = await pool.query(query, [documentId]);
      if (result.rows.length === 0) {
        throw new NotFoundError('Tender Document');
      }
      return result.rows[0];
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new DatabaseError(error.message);
    }
  }

  static async update(documentId: number, document: Partial<TenderDocument>): Promise<TenderDocument> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 0;

    Object.keys(document).forEach((key) => {
      if (key !== 'document_id' && key !== 'tender_id' && key !== 'uploaded_at' && document[key as keyof TenderDocument] !== undefined) {
        paramCount++;
        fields.push(`${key} = $${paramCount}`);
        values.push(document[key as keyof TenderDocument]);
      }
    });

    if (fields.length === 0) {
      return this.findById(documentId);
    }

    paramCount++;
    values.push(documentId);

    const query = `
      UPDATE ${this.tableName}
      SET ${fields.join(', ')}
      WHERE document_id = $${paramCount}
      RETURNING *
    `;

    try {
      const result = await pool.query(query, values);
      if (result.rows.length === 0) {
        throw new NotFoundError('Tender Document');
      }
      return result.rows[0];
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new DatabaseError(error.message);
    }
  }

  static async delete(documentId: number): Promise<void> {
    const query = `DELETE FROM ${this.tableName} WHERE document_id = $1 RETURNING document_id`;
    
    try {
      const result = await pool.query(query, [documentId]);
      if (result.rows.length === 0) {
        throw new NotFoundError('Tender Document');
      }
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new DatabaseError(error.message);
    }
  }
}




