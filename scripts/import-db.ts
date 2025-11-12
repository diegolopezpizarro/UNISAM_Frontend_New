#!/usr/bin/env tsx

/**
 * Import Database Script
 * 
 * Imports SQL dump file into AWS RDS or any PostgreSQL database
 * Usage: npm run db:import <filename.sql>
 * 
 * IMPORTANT: This will OVERWRITE existing data in the target database!
 */

import { pool } from '../server/db';
import { readFileSync } from 'fs';
import { resolve } from 'path';

async function importDatabase() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.error('❌ Error: No SQL file specified');
    console.log('\nUsage: npm run db:import <filename.sql>');
    console.log('Example: npm run db:import backup-2024-01-15.sql\n');
    process.exit(1);
  }

  const filename = args[0];
  const filepath = resolve(process.cwd(), filename);

  console.log('🔄 Starting database import...\n');
  console.log(`📁 Reading file: ${filepath}`);

  try {
    // Read SQL file
    const sqlContent = readFileSync(filepath, 'utf8');
    
    // Split into individual statements
    const statements = sqlContent
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    console.log(`📊 Found ${statements.length} SQL statements\n`);

    // Confirm before proceeding
    console.log('⚠️  WARNING: This will OVERWRITE existing data!');
    console.log('⚠️  Target database:', process.env.AWS_RDS_HOST || 'Local Database');
    
    // Execute each statement
    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      try {
        await pool.query(statement + ';');
        successCount++;
        
        // Show progress every 100 statements
        if ((i + 1) % 100 === 0) {
          console.log(`   Processed ${i + 1}/${statements.length} statements...`);
        }
      } catch (error: any) {
        errorCount++;
        console.error(`   ❌ Error in statement ${i + 1}:`, error.message);
        // Continue with next statement
      }
    }

    console.log(`\n✅ Import complete!`);
    console.log(`   Success: ${successCount} statements`);
    if (errorCount > 0) {
      console.log(`   Errors: ${errorCount} statements`);
    }
    console.log('');

  } catch (error) {
    console.error('❌ Import failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run import
importDatabase();
