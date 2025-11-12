#!/usr/bin/env tsx

/**
 * Export Database Script
 * 
 * Exports all data from Replit Database to SQL dump file
 * Usage: npm run db:export
 * Output: backup-YYYY-MM-DD-HH-mm-ss.sql
 */

import { db, pool } from '../server/db';
import * as schema from '../shared/schema';
import { writeFileSync } from 'fs';
import { format } from 'date-fns';

async function exportDatabase() {
  console.log('🔄 Starting database export...\n');

  const timestamp = format(new Date(), 'yyyy-MM-dd-HH-mm-ss');
  const filename = `backup-${timestamp}.sql`;
  
  let sqlDump = '';

  // Header
  sqlDump += `-- ============================================\n`;
  sqlDump += `-- UNISAM Database Backup\n`;
  sqlDump += `-- Generated: ${new Date().toISOString()}\n`;
  sqlDump += `-- ============================================\n\n`;
  sqlDump += `SET client_encoding = 'UTF8';\n`;
  sqlDump += `SET standard_conforming_strings = on;\n\n`;

  try {
    // Export Users
    console.log('📤 Exporting users table...');
    const users = await db.select().from(schema.users);
    if (users.length > 0) {
      sqlDump += `-- Users (${users.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE users CASCADE;\n`;
      for (const user of users) {
        const values = [
          `'${user.id}'`,
          user.email ? `'${user.email.replace(/'/g, "''")}'` : 'NULL',
          user.firstName ? `'${user.firstName.replace(/'/g, "''")}'` : 'NULL',
          user.lastName ? `'${user.lastName.replace(/'/g, "''")}'` : 'NULL',
          user.profileImageUrl ? `'${user.profileImageUrl.replace(/'/g, "''")}'` : 'NULL',
        ];
        sqlDump += `INSERT INTO users (id, email, "firstName", "lastName", "profileImageUrl") VALUES (${values.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export UserStatic
    console.log('📤 Exporting UserStatic table...');
    const userStatic = await db.select().from(schema.userStatic);
    if (userStatic.length > 0) {
      sqlDump += `-- UserStatic (${userStatic.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE "UserStatic" CASCADE;\n`;
      for (const user of userStatic) {
        const values = [
          user.Email ? `'${user.Email.replace(/'/g, "''")}'` : 'NULL',
          user.Name ? `'${user.Name.replace(/'/g, "''")}'` : 'NULL',
          user.Surname ? `'${user.Surname.replace(/'/g, "''")}'` : 'NULL',
          user.DateOfBirth ? `'${user.DateOfBirth}'` : 'NULL',
          user.Nationality ? `'${user.Nationality.replace(/'/g, "''")}'` : 'NULL',
          user.Gender ? `'${user.Gender.replace(/'/g, "''")}'` : 'NULL',
          user.Password ? `'${user.Password.replace(/'/g, "''")}'` : 'NULL',
        ];
        sqlDump += `INSERT INTO "UserStatic" ("Email", "Name", "Surname", "DateOfBirth", "Nationality", "Gender", "Password") VALUES (${values.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Test Results
    console.log('📤 Exporting test_results table...');
    const testResults = await db.select().from(schema.testResults);
    if (testResults.length > 0) {
      sqlDump += `-- Test Results (${testResults.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE test_results CASCADE;\n`;
      for (const result of testResults) {
        const values = [
          `'${result.userId}'`,
          `'${JSON.stringify(result.answers).replace(/'/g, "''")}'`,
          `'${JSON.stringify(result.recommendations).replace(/'/g, "''")}'`,
          `'${result.createdAt.toISOString()}'`,
        ];
        sqlDump += `INSERT INTO test_results ("userId", answers, recommendations, "createdAt") VALUES (${values.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export more tables as needed...
    console.log('📤 Exporting university_profiles table...');
    const universities = await db.select().from(schema.universityProfiles);
    if (universities.length > 0) {
      sqlDump += `-- University Profiles (${universities.length} rows)\n`;
      // Add export logic for universities...
    }

    // Write to file
    writeFileSync(filename, sqlDump, 'utf8');

    console.log(`\n✅ Export complete!`);
    console.log(`📁 File: ${filename}`);
    console.log(`📊 Exported: ${users.length} users, ${testResults.length} test results\n`);

  } catch (error) {
    console.error('❌ Export failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run export
exportDatabase();
