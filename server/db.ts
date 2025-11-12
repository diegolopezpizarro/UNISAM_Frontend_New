import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";

// Build DATABASE_URL from AWS RDS credentials if provided, otherwise use existing
let connectionString = process.env.DATABASE_URL;

if (process.env.AWS_RDS_USER && process.env.AWS_RDS_PASSWORD) {
  const host = "unisam-db.c9yigoiwe92c.eu-north-1.rds.amazonaws.com";
  const port = "5432";
  const database = "unisam";
  const user = process.env.AWS_RDS_USER;
  const password = process.env.AWS_RDS_PASSWORD;
  
  connectionString = `postgresql://${user}:${password}@${host}:${port}/${database}?sslmode=require`;
  console.log(`🔗 Connecting to AWS RDS: ${host}/${database}`);
}

if (!connectionString) {
  throw new Error(
    "DATABASE_URL or AWS RDS credentials must be set. Did you forget to provision a database?",
  );
}

// Use native pg driver for AWS RDS compatibility
export const pool = new Pool({ 
  connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

export const db = drizzle({ client: pool, schema });
