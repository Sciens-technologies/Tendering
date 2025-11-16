import { Pool, PoolConfig } from 'pg';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

// Parse DATABASE_URL if provided, otherwise use individual parameters
let poolConfig: PoolConfig;

if (process.env.DATABASE_URL) {
  // Parse DATABASE_URL format: postgresql://user:password@host:port/database
  const url = new URL(process.env.DATABASE_URL);
  poolConfig = {
    host: url.hostname,
    port: parseInt(url.port || '5432', 10),
    database: url.pathname.slice(1), // Remove leading '/'
    user: url.username,
    password: url.password,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  };
  console.log(`Database configuration: Using DATABASE_URL (host: ${poolConfig.host}, database: ${poolConfig.database})`);
} else {
  // Fallback to individual environment variables
  poolConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    database: process.env.DB_NAME || 'tendering',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  };
  console.log(`Database configuration: Using individual parameters (host: ${poolConfig.host}, database: ${poolConfig.database})`);
}

export const pool = new Pool(poolConfig);

export const DB_SCHEMA = process.env.DB_SCHEMA || 'public';

// Test database connection
pool.on('connect', () => {
  console.log('✓ Database connected successfully');
});

pool.on('error', (err: Error) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

