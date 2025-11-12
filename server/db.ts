import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";

// Database configuration with environment variables
// Supports two modes:
// 1. Replit Development: Uses DATABASE_URL (auto-configured)
// 2. AWS Production: Uses AWS_RDS_* variables when provided

let connectionString = process.env.DATABASE_URL;

// Check if ALL AWS RDS variables are provided (if any are provided, all must be)
const awsRdsVars = {
  host: process.env.AWS_RDS_HOST,
  port: process.env.AWS_RDS_PORT,
  database: process.env.AWS_RDS_DATABASE,
  user: process.env.AWS_RDS_USER,
  password: process.env.AWS_RDS_PASSWORD,
};

const awsRdsVarsSet = Object.values(awsRdsVars).filter(Boolean).length;

// If any AWS RDS variables are set, require ALL of them
if (awsRdsVarsSet > 0) {
  const missingVars = Object.entries(awsRdsVars)
    .filter(([_, value]) => !value)
    .map(([key]) => `AWS_RDS_${key.toUpperCase()}`);
  
  if (missingVars.length > 0) {
    throw new Error(
      `Partial AWS RDS configuration detected (${awsRdsVarsSet}/5 variables set).
      
Missing variables:
${missingVars.map(v => `- ${v}`).join('\n')}

Either:
1. Set ALL AWS RDS variables (AWS_RDS_HOST, AWS_RDS_PORT, AWS_RDS_DATABASE, AWS_RDS_USER, AWS_RDS_PASSWORD)
2. Remove all AWS RDS variables to use Replit DATABASE_URL instead`
    );
  }
  
  // All AWS variables present - use AWS RDS
  const { host, port, database, user, password } = awsRdsVars;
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
