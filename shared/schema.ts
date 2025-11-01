import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (REQUIRED for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

// User storage table (REQUIRED for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Test results table - stores compatibility test results for users
export const testResults = pgTable("test_results", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  answers: jsonb("answers").notNull(), // Stores the 8 test answers
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTestResultSchema = createInsertSchema(testResults, {
  answers: z.any(),
}).omit({
  id: true,
  createdAt: true,
});

export type InsertTestResult = z.infer<typeof insertTestResultSchema>;
export type TestResult = typeof testResults.$inferSelect;

// Favorites table - stores user's favorite universities/degrees
export const favorites = pgTable("favorites", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  universityId: varchar("university_id"), // nullable - could be just a degree
  degreeId: varchar("degree_id"), // nullable - could be just a university
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertFavoriteSchema = createInsertSchema(favorites, {
  universityId: z.string().optional(),
  degreeId: z.string().optional(),
})
  .omit({
    id: true,
    createdAt: true,
  })
  .refine(
    (data) => data.universityId || data.degreeId,
    { message: "At least one of universityId or degreeId must be provided" }
  );

export type InsertFavorite = z.infer<typeof insertFavoriteSchema>;
export type Favorite = typeof favorites.$inferSelect;

// University leads table - captures when a student contacts a university
export const universityLeads = pgTable("university_leads", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  universityId: varchar("university_id").notNull(),
  status: varchar("status").notNull().default("new"), // new, contacted, interested, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUniversityLeadSchema = createInsertSchema(universityLeads, {
  universityId: z.string(),
}).omit({
  id: true,
  createdAt: true,
  status: true,
});

export type InsertUniversityLead = z.infer<typeof insertUniversityLeadSchema>;
export type UniversityLead = typeof universityLeads.$inferSelect;
