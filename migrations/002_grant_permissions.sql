-- Grant permissions to smartfridge_user for tender_management schema
-- Run this script as a superuser (postgres) or the schema owner

-- Grant usage on schema
GRANT USAGE ON SCHEMA tender_management TO smartfridge_user;

-- Grant all privileges on all tables in schema
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA tender_management TO smartfridge_user;

-- Grant all privileges on all sequences in schema (for SERIAL columns)
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA tender_management TO smartfridge_user;

-- Grant execute on all functions in schema
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA tender_management TO smartfridge_user;

-- Set default privileges for future objects
ALTER DEFAULT PRIVILEGES IN SCHEMA tender_management GRANT ALL ON TABLES TO smartfridge_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA tender_management GRANT ALL ON SEQUENCES TO smartfridge_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA tender_management GRANT EXECUTE ON FUNCTIONS TO smartfridge_user;

-- Verify permissions (optional - run as smartfridge_user)
-- SELECT * FROM tender_management.tenders LIMIT 1;



