import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  integer,
  boolean,
  serial,
  date,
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

// UserStatic table - AWS RDS structure from ERD
export const userStatic = pgTable("UserStatic", {
  UserID: serial("UserID").primaryKey(),
  Email: varchar("Email", { length: 255 }).notNull().unique(),
  Name: varchar("Name", { length: 255 }).notNull(),
  Surname: varchar("Surname", { length: 255 }).notNull(),
  DateOfBirth: date("DateOfBirth"),
  Nationality: varchar("Nationality", { length: 100 }),
  Gender: integer("Gender"), // 0=No especificado, 1=Masculino, 2=Femenino, 3=Otro
  Password: varchar("Password", { length: 255 }), // Hashed password
});

export const insertUserStaticSchema = createInsertSchema(userStatic).omit({
  UserID: true,
});

export type InsertUserStatic = z.infer<typeof insertUserStaticSchema>;
export type UserStatic = typeof userStatic.$inferSelect;

// User storage table (REQUIRED for Replit Auth - keeping for backward compatibility)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").notNull().default("student"), // student, university_admin, university_agent
  universityProfileId: integer("university_profile_id"), // For university members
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

// University profiles table - information about universities
export const universityProfiles = pgTable("university_profiles", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name").notNull(),
  slug: varchar("slug").notNull().unique(),
  type: varchar("type"), // publica, privada
  shortDescription: text("short_description"),
  longDescription: text("long_description"),
  campuses: jsonb("campuses"), // Array of campus objects with city, province, lat, lon
  officialWebsite: varchar("official_website"),
  contactEmail: varchar("contact_email"),
  phone: varchar("phone"),
  accreditations: text("accreditations").array(),
  languages: text("languages").array(),
  costs: jsonb("costs"), // Object with precioCredito, tasas, etc.
  scholarships: jsonb("scholarships"), // Scholarship information
  images: text("images").array(),
  seoTitle: varchar("seo_title"),
  seoDescription: text("seo_description"),
  ogImage: varchar("og_image"),
  status: varchar("status").notNull().default("draft"), // draft, published, archived
  publishAt: timestamp("publish_at"),
  branding: jsonb("branding"), // Logo, colors, etc.
  createdBy: varchar("created_by"),
  updatedBy: varchar("updated_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUniversityProfileSchema = createInsertSchema(universityProfiles, {
  campuses: z.any().optional(),
  accreditations: z.array(z.string()).optional(),
  languages: z.array(z.string()).optional(),
  costs: z.any().optional(),
  scholarships: z.any().optional(),
  images: z.array(z.string()).optional(),
  branding: z.any().optional(),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUniversityProfile = z.infer<typeof insertUniversityProfileSchema>;
export type UniversityProfile = typeof universityProfiles.$inferSelect;

// University members table - staff who manage university accounts
export const universityMembers = pgTable("university_members", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  universityId: integer("university_id")
    .notNull()
    .references(() => universityProfiles.id, { onDelete: "cascade" }),
  email: varchar("email").notNull().unique(),
  passwordHash: varchar("password_hash").notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  role: varchar("role").notNull().default("agent"), // admin, agent
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUniversityMemberSchema = createInsertSchema(universityMembers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastLoginAt: true,
});

export type InsertUniversityMember = z.infer<typeof insertUniversityMemberSchema>;
export type UniversityMember = typeof universityMembers.$inferSelect;

// Admins table - platform administrators with full system access
export const admins = pgTable("admins", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  username: varchar("username").notNull().unique(),
  passwordHash: varchar("password_hash").notNull(),
  email: varchar("email"),
  createdAt: timestamp("created_at").defaultNow(),
  lastLoginAt: timestamp("last_login_at"),
});

export const insertAdminSchema = createInsertSchema(admins).omit({
  id: true,
  createdAt: true,
  lastLoginAt: true,
});

export type InsertAdmin = z.infer<typeof insertAdminSchema>;
export type Admin = typeof admins.$inferSelect;

// Invitation codes table - codes for universities to register (linked to exact university name)
export const invitationCodes = pgTable("invitation_codes", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  code: varchar("code").notNull().unique(),
  universityName: varchar("university_name").notNull(), // Exact name that must match during registration
  used: boolean("used").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
  usedAt: timestamp("used_at"),
  usedByEmail: varchar("used_by_email"), // Email of university that used this code
});

export const insertInvitationCodeSchema = createInsertSchema(invitationCodes).omit({
  id: true,
  createdAt: true,
  used: true,
  usedAt: true,
  usedByEmail: true,
});

export type InsertInvitationCode = z.infer<typeof insertInvitationCodeSchema>;
export type InvitationCode = typeof invitationCodes.$inferSelect;

// Conversations table - chat threads between students and universities
export const conversations = pgTable("conversations", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  studentId: varchar("student_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  universityId: integer("university_id")
    .notNull()
    .references(() => universityProfiles.id, { onDelete: "cascade" }),
  subject: varchar("subject"),
  status: varchar("status").notNull().default("active"), // active, resolved, closed
  lastMessageAt: timestamp("last_message_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
  lastMessageAt: true,
  status: true,
});

export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;

// Conversation participants table - tracks who's in each conversation
export const conversationParticipants = pgTable("conversation_participants", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  conversationId: integer("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  role: varchar("role").notNull(), // student, university_member
  joinedAt: timestamp("joined_at").defaultNow(),
  leftAt: timestamp("left_at"),
});

export const insertConversationParticipantSchema = createInsertSchema(conversationParticipants).omit({
  id: true,
  joinedAt: true,
});

export type InsertConversationParticipant = z.infer<typeof insertConversationParticipantSchema>;
export type ConversationParticipant = typeof conversationParticipants.$inferSelect;

// Messages table - individual messages in conversations
export const messages = pgTable("messages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  conversationId: integer("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  senderRole: varchar("sender_role").notNull(), // student, university_member
  body: text("body").notNull(),
  attachments: jsonb("attachments"), // Array of file URLs
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMessageSchema = createInsertSchema(messages, {
  attachments: z.any().optional(),
}).omit({
  id: true,
  createdAt: true,
});

export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// Message reads table - tracks who has read which messages
export const messageReads = pgTable("message_reads", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  messageId: integer("message_id")
    .notNull()
    .references(() => messages.id, { onDelete: "cascade" }),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  readAt: timestamp("read_at").defaultNow(),
});

export const insertMessageReadSchema = createInsertSchema(messageReads).omit({
  id: true,
  readAt: true,
});

export type InsertMessageRead = z.infer<typeof insertMessageReadSchema>;
export type MessageRead = typeof messageReads.$inferSelect;

// Notifications table - system notifications for users
export const notifications = pgTable("notifications", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type").notNull(), // new_message, lead_update, etc.
  payload: jsonb("payload").notNull(), // Contains notification data
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertNotificationSchema = createInsertSchema(notifications, {
  payload: z.any(),
}).omit({
  id: true,
  createdAt: true,
  isRead: true,
});

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// Tags table - categorization and filtering system
export const tags = pgTable("tags", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  slug: varchar("slug").notNull().unique(),
  name: varchar("name").notNull(),
  type: varchar("type").notNull(), // global, university, blog, degree
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTagSchema = createInsertSchema(tags).omit({
  id: true,
  createdAt: true,
});

export type InsertTag = z.infer<typeof insertTagSchema>;
export type Tag = typeof tags.$inferSelect;

// Blog posts table - CMS for blog content
export const blogPosts = pgTable("blog_posts", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  slug: varchar("slug").notNull().unique(),
  title: varchar("title").notNull(),
  summary: text("summary"),
  body: text("body").notNull(), // MDX content
  author: varchar("author"),
  category: varchar("category"),
  tags: text("tags").array(),
  coverImage: varchar("cover_image"),
  publishedAt: timestamp("published_at"),
  canonical: varchar("canonical"),
  seoTitle: varchar("seo_title"),
  seoDescription: text("seo_description"),
  ogImage: varchar("og_image"),
  status: varchar("status").notNull().default("draft"), // draft, published, archived
  publishAt: timestamp("publish_at"),
  createdBy: varchar("created_by"),
  updatedBy: varchar("updated_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertBlogPostSchema = createInsertSchema(blogPosts, {
  tags: z.array(z.string()).optional(),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;
export type BlogPost = typeof blogPosts.$inferSelect;

// Degrees table - CMS for degree/course information
export const degrees = pgTable("degrees", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  slug: varchar("slug").notNull().unique(),
  universityId: integer("university_id")
    .references(() => universityProfiles.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  branch: varchar("branch"), // Engineering, Health, Business, etc.
  modality: varchar("modality"), // presencial, online, mixta
  campus: varchar("campus"),
  duration: varchar("duration"), // e.g., "4 años"
  ects: integer("ects"),
  language: varchar("language"),
  pricePerCredit: varchar("price_per_credit"),
  requirements: text("requirements"),
  spots: integer("spots"),
  outcomes: text("outcomes"), // Salidas profesionales
  syllabusUrl: varchar("syllabus_url"),
  description: text("description"),
  accreditations: text("accreditations").array(),
  images: text("images").array(),
  tags: text("tags").array(),
  seoTitle: varchar("seo_title"),
  seoDescription: text("seo_description"),
  ogImage: varchar("og_image"),
  status: varchar("status").notNull().default("draft"),
  publishAt: timestamp("publish_at"),
  createdBy: varchar("created_by"),
  updatedBy: varchar("updated_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDegreeSchema = createInsertSchema(degrees, {
  accreditations: z.array(z.string()).optional(),
  images: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertDegree = z.infer<typeof insertDegreeSchema>;
export type Degree = typeof degrees.$inferSelect;

// Content pages table - CMS for static pages (About, Methodology, etc.)
export const contentPages = pgTable("content_pages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  slug: varchar("slug").notNull().unique(),
  title: varchar("title").notNull(),
  subtitle: varchar("subtitle"),
  bodyMdx: text("body_mdx").notNull(),
  heroImage: varchar("hero_image"),
  ctaText: varchar("cta_text"),
  ctaLink: varchar("cta_link"),
  seoTitle: varchar("seo_title"),
  seoDescription: text("seo_description"),
  ogImage: varchar("og_image"),
  status: varchar("status").notNull().default("draft"),
  publishAt: timestamp("publish_at"),
  createdBy: varchar("created_by"),
  updatedBy: varchar("updated_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertContentPageSchema = createInsertSchema(contentPages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertContentPage = z.infer<typeof insertContentPageSchema>;
export type ContentPage = typeof contentPages.$inferSelect;

// Media assets table - CMS media library
export const mediaAssets = pgTable("media_assets", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  path: varchar("path").notNull(),
  alt: varchar("alt"),
  width: integer("width"),
  height: integer("height"),
  size: integer("size"), // File size in bytes
  variants: jsonb("variants"), // Thumbnails, etc.
  tags: text("tags").array(),
  folder: varchar("folder"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMediaAssetSchema = createInsertSchema(mediaAssets, {
  variants: z.any().optional(),
  tags: z.array(z.string()).optional(),
}).omit({
  id: true,
  createdAt: true,
});

export type InsertMediaAsset = z.infer<typeof insertMediaAssetSchema>;
export type MediaAsset = typeof mediaAssets.$inferSelect;

// Audit log table - tracks all admin actions for security and version control
export const auditLog = pgTable("audit_log", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  resourceType: varchar("resource_type").notNull(), // university, degree, blog_post, etc.
  resourceId: varchar("resource_id").notNull(),
  action: varchar("action").notNull(), // create, update, publish, archive, delete
  diffs: jsonb("diffs"), // Changes made (old vs new values)
  actor: varchar("actor").notNull(), // Admin username/ID who made the change
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertAuditLogSchema = createInsertSchema(auditLog, {
  diffs: z.any().optional(),
}).omit({
  id: true,
  timestamp: true,
});

export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLog.$inferSelect;
