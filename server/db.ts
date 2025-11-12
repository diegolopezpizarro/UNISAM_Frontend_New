import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";

// Database configuration with environment variables
// Supports two modes:
// 1. Replit Development: Uses DATABASE_URL (auto-configured)
// 2. AWS Production: Uses AWS_RDS_* variables when provided

let connectionString = process.env.DATABASE_URL;

// If AWS RDS credentials are provided, build connection string
if (process.env.AWS_RDS_USER && process.env.AWS_RDS_PASSWORD) {
  const host = process.env.AWS_RDS_HOST || "unisam-db.c9yigoiwe92c.eu-north-1.rds.amazonaws.com";
  const port = process.env.AWS_RDS_PORT || "5432";
  const database = process.env.AWS_RDS_DATABASE || "unisam";
  const user = process.env.AWS_RDS_USER;
  const password = process.env.AWS_RDS_PASSWORD;
  
  connectionString = `postgresql://${user}:${password}@${host}:${port}/${database}?sslmode=require`;
  console.log(`🔗 Connecting to AWS RDS: ${host}/${database}`);
} else if (connectionString) {
  console.log(`🔗 Connecting to Replit Database`);
}

if (!connectionString) {
  throw new Error(
    "DATABASE_URL or AWS RDS credentials must be set. Did you forget to provision a database?",
  );
}

// Use native pg driver for compatibility with both Replit and AWS RDS
export const pool = new Pool({ 
  connectionString,
  ssl: connectionString.includes('sslmode=require') ? {
    rejectUnauthorized: false
  } : undefined
});

export const db = drizzle({ client: pool, schema });
