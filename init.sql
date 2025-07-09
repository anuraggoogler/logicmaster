-- Database initialization script
-- This script ensures the database is properly set up for the freight logistics platform

-- Create database if it doesn't exist
SELECT 'CREATE DATABASE freight_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'freight_db');

-- Connect to the freight_db database
\c freight_db;

-- Create extensions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Note: Drizzle ORM will handle table creation automatically
-- This file is primarily for database initialization and extensions