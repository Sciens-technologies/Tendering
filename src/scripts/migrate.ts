import { readFileSync } from 'fs';
import { join } from 'path';
import { pool, DB_SCHEMA } from '../config/database';

async function runMigration() {
  try {
    console.log('🚀 Starting database migration...');
    console.log(`📋 Using schema: ${DB_SCHEMA}\n`);

    // Read the migration file
    const migrationPath = join(__dirname, '../../migrations/001_create_tender_tables.sql');
    const migrationSQL = readFileSync(migrationPath, 'utf-8');

    // Execute the migration
    console.log('⏳ Executing migration SQL...');
    await pool.query(migrationSQL);

    console.log('\n✅ Migration completed successfully!');
    console.log('✅ Tables created:');
    console.log('   - tender_management.tenders');
    console.log('   - tender_management.tender_documents');
    console.log('✅ Indexes and triggers created\n');

    // Close the pool
    await pool.end();
    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ Migration failed:', error.message);
    if (error.stack) {
      console.error(error.stack);
    }
    await pool.end();
    process.exit(1);
  }
}

// Run migration
runMigration();

