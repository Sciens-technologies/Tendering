import { pool } from '../config/database';
import { readFileSync } from 'fs';
import { join } from 'path';

async function runMigration() {
  const migrationFile = process.argv[2];
  
  if (!migrationFile) {
    console.error('Usage: ts-node src/scripts/runMigration.ts <migration-file>');
    process.exit(1);
  }

  try {
    const sql = readFileSync(join(process.cwd(), migrationFile), 'utf8');
    console.log(`Running migration: ${migrationFile}`);
    
    await pool.query(sql);
    console.log('✓ Migration completed successfully');
    process.exit(0);
  } catch (error: any) {
    console.error('✗ Migration failed:', error.message);
    process.exit(1);
  }
}

runMigration();

