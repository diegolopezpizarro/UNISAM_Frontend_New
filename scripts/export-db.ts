#!/usr/bin/env tsx

/**
 * Export Database Script
 * 
 * Exports all data from Replit Database to SQL dump file
 * Usage: tsx scripts/export-db.ts
 * Output: backup-YYYY-MM-DD-HH-mm-ss.sql
 */

import { db, pool } from '../server/db';
import * as schema from '../shared/schema';
import { writeFileSync } from 'fs';
import { format } from 'date-fns';

function escapeValue(value: any): string {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (typeof value === 'number') return String(value);
  if (value instanceof Date) return `'${value.toISOString()}'`;
  if (typeof value === 'object') return `'${JSON.stringify(value).replace(/'/g, "''")}'`;
  return `'${String(value).replace(/'/g, "''")}'`;
}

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
    // Export sessions (skip - auto-managed)
    console.log('⏭️  Skipping sessions table (auto-managed)');

    // Export UserStatic
    console.log('📤 Exporting UserStatic table...');
    const userStatic = await db.select().from(schema.userStatic);
    if (userStatic.length > 0) {
      sqlDump += `-- UserStatic (${userStatic.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE "UserStatic" CASCADE;\n`;
      for (const row of userStatic) {
        const cols = ['Email', 'Name', 'Surname', 'DateOfBirth', 'Nationality', 'Gender', 'Password'];
        const vals = [row.Email, row.Name, row.Surname, row.DateOfBirth, row.Nationality, row.Gender, row.Password].map(escapeValue);
        sqlDump += `INSERT INTO "UserStatic" ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Users
    console.log('📤 Exporting users table...');
    const users = await db.select().from(schema.users);
    if (users.length > 0) {
      sqlDump += `-- Users (${users.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE users CASCADE;\n`;
      for (const row of users) {
        const cols = ['id', 'email', 'firstName', 'lastName', 'profileImageUrl'];
        const vals = [row.id, row.email, row.firstName, row.lastName, row.profileImageUrl].map(escapeValue);
        sqlDump += `INSERT INTO users ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Test Results
    console.log('📤 Exporting test_results table...');
    const testResults = await db.select().from(schema.testResults);
    if (testResults.length > 0) {
      sqlDump += `-- Test Results (${testResults.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE test_results CASCADE;\n`;
      for (const row of testResults) {
        const cols = ['userId', 'answers', 'recommendations', 'createdAt'];
        const vals = [row.userId, row.answers, row.recommendations, row.createdAt].map(escapeValue);
        sqlDump += `INSERT INTO test_results ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Favorites
    console.log('📤 Exporting favorites table...');
    const favorites = await db.select().from(schema.favorites);
    if (favorites.length > 0) {
      sqlDump += `-- Favorites (${favorites.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE favorites CASCADE;\n`;
      for (const row of favorites) {
        const cols = ['id', 'userId', 'universityId', 'createdAt'];
        const vals = [row.id, row.userId, row.universityId, row.createdAt].map(escapeValue);
        sqlDump += `INSERT INTO favorites ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export University Leads
    console.log('📤 Exporting university_leads table...');
    const universityLeads = await db.select().from(schema.universityLeads);
    if (universityLeads.length > 0) {
      sqlDump += `-- University Leads (${universityLeads.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE university_leads CASCADE;\n`;
      for (const row of universityLeads) {
        const cols = ['id', 'universityId', 'userId', 'status', 'createdAt'];
        const vals = [row.id, row.universityId, row.userId, row.status, row.createdAt].map(escapeValue);
        sqlDump += `INSERT INTO university_leads ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export University Profiles
    console.log('📤 Exporting university_profiles table...');
    const universityProfiles = await db.select().from(schema.universityProfiles);
    if (universityProfiles.length > 0) {
      sqlDump += `-- University Profiles (${universityProfiles.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE university_profiles CASCADE;\n`;
      for (const row of universityProfiles) {
        const cols = ['id', 'name', 'slug', 'description', 'logoUrl', 'location', 'ranking', 'studentCount', 'foundedYear', 'website', 'status', 'createdAt', 'updatedAt'];
        const vals = [row.id, row.name, row.slug, row.description, row.logoUrl, row.location, row.ranking, row.studentCount, row.foundedYear, row.website, row.status, row.createdAt, row.updatedAt].map(escapeValue);
        sqlDump += `INSERT INTO university_profiles ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export University Members
    console.log('📤 Exporting university_members table...');
    const universityMembers = await db.select().from(schema.universityMembers);
    if (universityMembers.length > 0) {
      sqlDump += `-- University Members (${universityMembers.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE university_members CASCADE;\n`;
      for (const row of universityMembers) {
        const cols = ['id', 'universityId', 'email', 'name', 'password', 'role', 'createdAt'];
        const vals = [row.id, row.universityId, row.email, row.name, row.password, row.role, row.createdAt].map(escapeValue);
        sqlDump += `INSERT INTO university_members ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Admins
    console.log('📤 Exporting admins table...');
    const admins = await db.select().from(schema.admins);
    if (admins.length > 0) {
      sqlDump += `-- Admins (${admins.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE admins CASCADE;\n`;
      for (const row of admins) {
        const cols = ['id', 'username', 'password', 'email', 'createdAt'];
        const vals = [row.id, row.username, row.password, row.email, row.createdAt].map(escapeValue);
        sqlDump += `INSERT INTO admins ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Invitation Codes
    console.log('📤 Exporting invitation_codes table...');
    const invitationCodes = await db.select().from(schema.invitationCodes);
    if (invitationCodes.length > 0) {
      sqlDump += `-- Invitation Codes (${invitationCodes.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE invitation_codes CASCADE;\n`;
      for (const row of invitationCodes) {
        const cols = ['id', 'code', 'targetType', 'universityId', 'isActive', 'createdAt', 'usedAt', 'usedBy'];
        const vals = [row.id, row.code, row.targetType, row.universityId, row.isActive, row.createdAt, row.usedAt, row.usedBy].map(escapeValue);
        sqlDump += `INSERT INTO invitation_codes ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Conversations
    console.log('📤 Exporting conversations table...');
    const conversations = await db.select().from(schema.conversations);
    if (conversations.length > 0) {
      sqlDump += `-- Conversations (${conversations.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE conversations CASCADE;\n`;
      for (const row of conversations) {
        const cols = ['id', 'createdAt', 'updatedAt'];
        const vals = [row.id, row.createdAt, row.updatedAt].map(escapeValue);
        sqlDump += `INSERT INTO conversations ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Conversation Participants
    console.log('📤 Exporting conversation_participants table...');
    const conversationParticipants = await db.select().from(schema.conversationParticipants);
    if (conversationParticipants.length > 0) {
      sqlDump += `-- Conversation Participants (${conversationParticipants.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE conversation_participants CASCADE;\n`;
      for (const row of conversationParticipants) {
        const cols = ['id', 'conversationId', 'userId', 'userType', 'joinedAt'];
        const vals = [row.id, row.conversationId, row.userId, row.userType, row.joinedAt].map(escapeValue);
        sqlDump += `INSERT INTO conversation_participants ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Messages
    console.log('📤 Exporting messages table...');
    const messages = await db.select().from(schema.messages);
    if (messages.length > 0) {
      sqlDump += `-- Messages (${messages.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE messages CASCADE;\n`;
      for (const row of messages) {
        const cols = ['id', 'conversationId', 'senderId', 'senderType', 'content', 'createdAt'];
        const vals = [row.id, row.conversationId, row.senderId, row.senderType, row.content, row.createdAt].map(escapeValue);
        sqlDump += `INSERT INTO messages ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Message Reads
    console.log('📤 Exporting message_reads table...');
    const messageReads = await db.select().from(schema.messageReads);
    if (messageReads.length > 0) {
      sqlDump += `-- Message Reads (${messageReads.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE message_reads CASCADE;\n`;
      for (const row of messageReads) {
        const cols = ['id', 'messageId', 'userId', 'readAt'];
        const vals = [row.id, row.messageId, row.userId, row.readAt].map(escapeValue);
        sqlDump += `INSERT INTO message_reads ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Notifications
    console.log('📤 Exporting notifications table...');
    const notifications = await db.select().from(schema.notifications);
    if (notifications.length > 0) {
      sqlDump += `-- Notifications (${notifications.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE notifications CASCADE;\n`;
      for (const row of notifications) {
        const cols = ['id', 'userId', 'userType', 'type', 'title', 'message', 'isRead', 'createdAt'];
        const vals = [row.id, row.userId, row.userType, row.type, row.title, row.message, row.isRead, row.createdAt].map(escapeValue);
        sqlDump += `INSERT INTO notifications ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Tags
    console.log('📤 Exporting tags table...');
    const tags = await db.select().from(schema.tags);
    if (tags.length > 0) {
      sqlDump += `-- Tags (${tags.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE tags CASCADE;\n`;
      for (const row of tags) {
        const cols = ['id', 'name', 'slug', 'createdAt'];
        const vals = [row.id, row.name, row.slug, row.createdAt].map(escapeValue);
        sqlDump += `INSERT INTO tags ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Blog Posts
    console.log('📤 Exporting blog_posts table...');
    const blogPosts = await db.select().from(schema.blogPosts);
    if (blogPosts.length > 0) {
      sqlDump += `-- Blog Posts (${blogPosts.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE blog_posts CASCADE;\n`;
      for (const row of blogPosts) {
        const cols = ['id', 'title', 'slug', 'excerpt', 'content', 'featuredImageUrl', 'authorId', 'status', 'createdAt', 'updatedAt', 'publishedAt'];
        const vals = [row.id, row.title, row.slug, row.excerpt, row.content, row.featuredImageUrl, row.authorId, row.status, row.createdAt, row.updatedAt, row.publishedAt].map(escapeValue);
        sqlDump += `INSERT INTO blog_posts ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Degrees
    console.log('📤 Exporting degrees table...');
    const degrees = await db.select().from(schema.degrees);
    if (degrees.length > 0) {
      sqlDump += `-- Degrees (${degrees.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE degrees CASCADE;\n`;
      for (const row of degrees) {
        const cols = ['id', 'universityId', 'name', 'slug', 'description', 'duration', 'tuitionFee', 'language', 'status', 'createdAt', 'updatedAt'];
        const vals = [row.id, row.universityId, row.name, row.slug, row.description, row.duration, row.tuitionFee, row.language, row.status, row.createdAt, row.updatedAt].map(escapeValue);
        sqlDump += `INSERT INTO degrees ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Content Pages
    console.log('📤 Exporting content_pages table...');
    const contentPages = await db.select().from(schema.contentPages);
    if (contentPages.length > 0) {
      sqlDump += `-- Content Pages (${contentPages.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE content_pages CASCADE;\n`;
      for (const row of contentPages) {
        const cols = ['id', 'title', 'slug', 'content', 'status', 'createdAt', 'updatedAt'];
        const vals = [row.id, row.title, row.slug, row.content, row.status, row.createdAt, row.updatedAt].map(escapeValue);
        sqlDump += `INSERT INTO content_pages ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Export Media Assets
    console.log('📤 Exporting media_assets table...');
    const mediaAssets = await db.select().from(schema.mediaAssets);
    if (mediaAssets.length > 0) {
      sqlDump += `-- Media Assets (${mediaAssets.length} rows)\n`;
      sqlDump += `TRUNCATE TABLE media_assets CASCADE;\n`;
      for (const row of mediaAssets) {
        const cols = ['id', 'url', 'type', 'uploadedBy', 'createdAt'];
        const vals = [row.id, row.url, row.type, row.uploadedBy, row.createdAt].map(escapeValue);
        sqlDump += `INSERT INTO media_assets ("${cols.join('", "')}") VALUES (${vals.join(', ')});\n`;
      }
      sqlDump += `\n`;
    }

    // Write to file
    writeFileSync(filename, sqlDump, 'utf8');

    console.log(`\n✅ Export complete!`);
    console.log(`📁 File: ${filename}`);
    console.log(`📊 Exported all tables successfully\n`);

  } catch (error) {
    console.error('❌ Export failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run export
exportDatabase();
