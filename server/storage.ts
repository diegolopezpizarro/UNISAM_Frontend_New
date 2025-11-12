// Database storage implementation for UNISAM
import {
  users,
  userStatic,
  testResults,
  favorites,
  universityLeads,
  universityProfiles,
  universityMembers,
  admins,
  invitationCodes,
  conversations,
  conversationParticipants,
  messages,
  messageReads,
  notifications,
  blogPosts,
  degrees,
  contentPages,
  type User,
  type UpsertUser,
  type UserStatic,
  type InsertUserStatic,
  type TestResult,
  type InsertTestResult,
  type Favorite,
  type InsertFavorite,
  type UniversityLead,
  type InsertUniversityLead,
  type UniversityProfile,
  type InsertUniversityProfile,
  type UniversityMember,
  type InsertUniversityMember,
  type Admin,
  type InsertAdmin,
  type InvitationCode,
  type InsertInvitationCode,
  type Conversation,
  type InsertConversation,
  type ConversationParticipant,
  type InsertConversationParticipant,
  type Message,
  type InsertMessage,
  type MessageRead,
  type InsertMessageRead,
  type Notification,
  type InsertNotification,
  type BlogPost,
  type InsertBlogPost,
  type Degree,
  type InsertDegree,
  type ContentPage,
  type InsertContentPage,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, or, sql, ilike } from "drizzle-orm";

export type UserWithStatus = User & {
  testCount: number;
  favoritesCount: number;
  conversationsCount: number;
  status: "registered" | "tested" | "favorites" | "active";
};

export type UserDetails = {
  user: User;
  name: string | null;
  recommendations: Array<{
    universityId: string;
    universityName: string;
    matchPercentage: number;
  }>;
  favorites: Array<{
    id: number;
    universityId: string | null;
    universityName: string | null;
    degreeId: string | null;
    degreeName: string | null;
    createdAt: Date;
  }>;
  conversations: Array<{
    id: number;
    universityId: number;
    universityName: string;
    createdAt: Date;
  }>;
};

export interface IStorage {
  // User operations (REQUIRED for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getAllUsersWithStatus(): Promise<UserWithStatus[]>;
  getUserDetails(userId: string): Promise<UserDetails | null>;
  hardDeleteUser(userId: string): Promise<void>;

  // UserStatic operations (AWS RDS table)
  getUserStaticByEmail(email: string): Promise<UserStatic | undefined>;
  getUserStaticById(id: number): Promise<UserStatic | undefined>;
  createUserStatic(user: InsertUserStatic): Promise<UserStatic>;
  updateUserStatic(id: number, user: Partial<InsertUserStatic>): Promise<UserStatic>;
  deleteUserStatic(id: number): Promise<void>;

  // Test results operations
  saveTestResult(testResult: InsertTestResult): Promise<TestResult>;
  getUserTestResults(userId: string): Promise<TestResult[]>;
  getLatestTestResult(userId: string): Promise<TestResult | undefined>;
  getAllTestResultsWithUserInfo(): Promise<Array<{
    userId: string;
    email: string | null;
    createdAt: Date;
    answers: any;
  }>>;

  // Favorites operations
  addFavorite(favorite: InsertFavorite): Promise<Favorite>;
  removeFavorite(id: number): Promise<void>;
  getUserFavorites(userId: string): Promise<Favorite[]>;
  isFavorite(
    userId: string,
    universityId?: string,
    degreeId?: string
  ): Promise<boolean>;

  // University leads operations
  createLead(lead: InsertUniversityLead): Promise<UniversityLead>;
  getUserLeads(userId: string): Promise<UniversityLead[]>;

  // University profiles operations
  getUniversityProfile(id: number): Promise<UniversityProfile | undefined>;
  getUniversityProfileBySlug(slug: string): Promise<UniversityProfile | undefined>;
  getUniversityProfileByName(name: string): Promise<UniversityProfile | undefined>;
  createUniversityProfile(profile: InsertUniversityProfile): Promise<UniversityProfile>;

  // Invitation codes operations
  getInvitationCodeByCode(code: string): Promise<InvitationCode | undefined>;
  markInvitationCodeAsUsed(id: number, usedByEmail: string): Promise<void>;
  createInvitationCode(invitationCode: InsertInvitationCode): Promise<InvitationCode>;
  getAllInvitationCodes(): Promise<InvitationCode[]>;

  // Admin operations
  getAdminByUsername(username: string): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;

  // University members operations
  getUniversityMember(id: number): Promise<UniversityMember | undefined>;
  getUniversityMemberByEmail(email: string): Promise<UniversityMember | undefined>;
  createUniversityMember(member: InsertUniversityMember): Promise<UniversityMember>;
  updateLastLogin(id: number): Promise<void>;

  // Conversations operations
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  getConversation(id: number): Promise<Conversation | undefined>;
  getUserConversations(userId: string): Promise<Conversation[]>;
  getUniversityConversations(universityId: number): Promise<Conversation[]>;
  updateConversationLastMessage(conversationId: number): Promise<void>;

  // Conversation participants operations
  addParticipant(participant: InsertConversationParticipant): Promise<ConversationParticipant>;
  getConversationParticipants(conversationId: number): Promise<ConversationParticipant[]>;

  // Messages operations
  createMessage(message: InsertMessage): Promise<Message>;
  getConversationMessages(conversationId: number): Promise<Message[]>;
  markMessageAsRead(messageId: number, userId: string): Promise<void>;
  getUnreadMessageCount(userId: string): Promise<number>;

  // Notifications operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string): Promise<Notification[]>;
  markNotificationAsRead(id: number, userId: string): Promise<void>;
  getUnreadNotificationCount(userId: string): Promise<number>;

  // Blog posts operations
  createBlogPost(data: InsertBlogPost): Promise<BlogPost>;
  updateBlogPost(id: number, data: Partial<InsertBlogPost>): Promise<BlogPost | null>;
  getBlogPost(id: number): Promise<BlogPost | null>;
  getBlogPostBySlug(slug: string): Promise<BlogPost | null>;
  getBlogPosts(filters?: { status?: string; category?: string; search?: string; limit?: number; offset?: number }): Promise<BlogPost[]>;
  deleteBlogPost(id: number): Promise<void>;

  // Degrees operations
  createDegree(data: InsertDegree): Promise<Degree>;
  updateDegree(id: number, data: Partial<InsertDegree>): Promise<Degree | null>;
  getDegree(id: number): Promise<Degree | null>;
  getDegreeBySlug(slug: string): Promise<Degree | null>;
  getDegrees(filters?: { status?: string; universityId?: number; modality?: string; branch?: string; search?: string; limit?: number; offset?: number }): Promise<Degree[]>;
  deleteDegree(id: number): Promise<void>;

  // Content pages operations
  createContentPage(data: InsertContentPage): Promise<ContentPage>;
  updateContentPage(id: number, data: Partial<InsertContentPage>): Promise<ContentPage | null>;
  getContentPage(id: number): Promise<ContentPage | null>;
  getContentPageBySlug(slug: string): Promise<ContentPage | null>;
  getContentPages(filters?: { status?: string; search?: string }): Promise<ContentPage[]>;
  deleteContentPage(id: number): Promise<void>;

  // Universities operations (CMS extended)
  createUniversity(data: InsertUniversityProfile): Promise<UniversityProfile>;
  updateUniversity(id: number, data: Partial<InsertUniversityProfile>): Promise<UniversityProfile | null>;
  getUniversity(id: number): Promise<UniversityProfile | null>;
  getUniversityBySlug(slug: string): Promise<UniversityProfile | null>;
  getUniversities(filters?: { status?: string; type?: string; search?: string; limit?: number; offset?: number }): Promise<UniversityProfile[]>;
  deleteUniversity(id: number): Promise<void>;
  hardDeleteUniversity(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations (REQUIRED for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getAllUsersWithStatus(): Promise<UserWithStatus[]> {
    // Get all users with role 'student' or null (excluding university and admin users)
    const allUsers = await db
      .select()
      .from(users)
      .where(
        or(
          eq(users.role, "student"),
          sql`${users.role} IS NULL`
        )
      )
      .orderBy(desc(users.createdAt));

    // Get counts for each user
    const usersWithStatus = await Promise.all(
      allUsers.map(async (user) => {
        // Count test results
        const testResultsQuery = await db
          .select({ count: sql<number>`count(*)` })
          .from(testResults)
          .where(eq(testResults.userId, user.id));
        const testCount = Number(testResultsQuery[0]?.count || 0);

        // Count favorites
        const favoritesQuery = await db
          .select({ count: sql<number>`count(*)` })
          .from(favorites)
          .where(eq(favorites.userId, user.id));
        const favoritesCount = Number(favoritesQuery[0]?.count || 0);

        // Count conversations
        const conversationsQuery = await db
          .select({ count: sql<number>`count(*)` })
          .from(conversations)
          .where(eq(conversations.studentId, user.id));
        const conversationsCount = Number(conversationsQuery[0]?.count || 0);

        // Determine status based on funnel progression
        let status: "registered" | "tested" | "favorites" | "active";
        if (conversationsCount > 0) {
          status = "active"; // Has communicated with universities
        } else if (favoritesCount > 0) {
          status = "favorites"; // Saved favorites but hasn't contacted universities
        } else if (testCount > 0) {
          status = "tested"; // Completed test but no favorites
        } else {
          status = "registered"; // Just registered, no test yet
        }

        return {
          ...user,
          testCount,
          favoritesCount,
          conversationsCount,
          status,
        };
      })
    );

    return usersWithStatus;
  }

  // Test results operations
  async saveTestResult(testResult: InsertTestResult): Promise<TestResult> {
    const [result] = await db
      .insert(testResults)
      .values(testResult)
      .returning();
    return result;
  }

  async getUserTestResults(userId: string): Promise<TestResult[]> {
    return await db
      .select()
      .from(testResults)
      .where(eq(testResults.userId, userId))
      .orderBy(desc(testResults.createdAt));
  }

  async getLatestTestResult(userId: string): Promise<TestResult | undefined> {
    const [result] = await db
      .select()
      .from(testResults)
      .where(eq(testResults.userId, userId))
      .orderBy(desc(testResults.createdAt))
      .limit(1);
    return result || undefined;
  }

  async getAllTestResultsWithUserInfo(): Promise<Array<{
    userId: string;
    email: string | null;
    createdAt: Date;
    answers: any;
  }>> {
    const results = await db
      .select({
        userId: testResults.userId,
        email: users.email,
        createdAt: testResults.createdAt,
        answers: testResults.answers,
      })
      .from(testResults)
      .leftJoin(users, eq(testResults.userId, users.id))
      .orderBy(desc(testResults.createdAt));

    return results.map(r => ({
      userId: r.userId,
      email: r.email,
      createdAt: r.createdAt!,
      answers: r.answers,
    }));
  }

  // Favorites operations
  async addFavorite(favorite: InsertFavorite): Promise<Favorite> {
    const [fav] = await db.insert(favorites).values(favorite).returning();
    return fav;
  }

  async removeFavorite(id: number): Promise<void> {
    await db.delete(favorites).where(eq(favorites.id, id));
  }

  async getUserFavorites(userId: string): Promise<Favorite[]> {
    return await db
      .select()
      .from(favorites)
      .where(eq(favorites.userId, userId))
      .orderBy(desc(favorites.createdAt));
  }

  async isFavorite(
    userId: string,
    universityId?: string,
    degreeId?: string
  ): Promise<boolean> {
    const conditions = [eq(favorites.userId, userId)];

    if (universityId) {
      conditions.push(eq(favorites.universityId, universityId));
    }
    if (degreeId) {
      conditions.push(eq(favorites.degreeId, degreeId));
    }

    const [result] = await db
      .select()
      .from(favorites)
      .where(and(...conditions))
      .limit(1);

    return !!result;
  }

  // University leads operations
  async createLead(lead: InsertUniversityLead): Promise<UniversityLead> {
    const [newLead] = await db
      .insert(universityLeads)
      .values(lead)
      .returning();
    return newLead;
  }

  async getUserLeads(userId: string): Promise<UniversityLead[]> {
    return await db
      .select()
      .from(universityLeads)
      .where(eq(universityLeads.userId, userId))
      .orderBy(desc(universityLeads.createdAt));
  }

  // University profiles operations
  async getUniversityProfile(id: number): Promise<UniversityProfile | undefined> {
    const [profile] = await db
      .select()
      .from(universityProfiles)
      .where(eq(universityProfiles.id, id));
    return profile || undefined;
  }

  async getUniversityProfileBySlug(slug: string): Promise<UniversityProfile | undefined> {
    const [profile] = await db
      .select()
      .from(universityProfiles)
      .where(eq(universityProfiles.slug, slug));
    return profile || undefined;
  }

  async createUniversityProfile(profile: InsertUniversityProfile): Promise<UniversityProfile> {
    const [newProfile] = await db
      .insert(universityProfiles)
      .values(profile)
      .returning();
    return newProfile;
  }

  async getUniversityProfileByName(name: string): Promise<UniversityProfile | undefined> {
    const [profile] = await db
      .select()
      .from(universityProfiles)
      .where(eq(universityProfiles.name, name));
    return profile || undefined;
  }

  // Invitation codes operations
  async getInvitationCodeByCode(code: string): Promise<InvitationCode | undefined> {
    const [invitationCode] = await db
      .select()
      .from(invitationCodes)
      .where(eq(invitationCodes.code, code));
    return invitationCode || undefined;
  }

  async markInvitationCodeAsUsed(id: number, usedByEmail: string): Promise<void> {
    await db
      .update(invitationCodes)
      .set({ 
        used: true, 
        usedAt: new Date(),
        usedByEmail 
      })
      .where(eq(invitationCodes.id, id));
  }

  async createInvitationCode(invitationCode: InsertInvitationCode): Promise<InvitationCode> {
    const [newCode] = await db
      .insert(invitationCodes)
      .values(invitationCode)
      .returning();
    return newCode;
  }

  async getAllInvitationCodes(): Promise<InvitationCode[]> {
    return await db
      .select()
      .from(invitationCodes)
      .orderBy(desc(invitationCodes.createdAt));
  }

  // Admin operations
  async getAdminByUsername(username: string): Promise<Admin | undefined> {
    const [admin] = await db
      .select()
      .from(admins)
      .where(eq(admins.username, username));
    return admin || undefined;
  }

  async createAdmin(admin: InsertAdmin): Promise<Admin> {
    const [newAdmin] = await db
      .insert(admins)
      .values(admin)
      .returning();
    return newAdmin;
  }

  // University members operations
  async getUniversityMember(id: number): Promise<UniversityMember | undefined> {
    const [member] = await db
      .select()
      .from(universityMembers)
      .where(eq(universityMembers.id, id));
    return member || undefined;
  }

  async getUniversityMemberByEmail(email: string): Promise<UniversityMember | undefined> {
    const [member] = await db
      .select()
      .from(universityMembers)
      .where(eq(universityMembers.email, email));
    return member || undefined;
  }

  async createUniversityMember(member: InsertUniversityMember): Promise<UniversityMember> {
    const [newMember] = await db
      .insert(universityMembers)
      .values(member)
      .returning();
    return newMember;
  }

  async updateLastLogin(id: number): Promise<void> {
    await db
      .update(universityMembers)
      .set({ lastLoginAt: new Date() })
      .where(eq(universityMembers.id, id));
  }

  // Conversations operations
  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const [newConversation] = await db
      .insert(conversations)
      .values(conversation)
      .returning();
    return newConversation;
  }

  async getConversation(id: number): Promise<Conversation | undefined> {
    const [conversation] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.id, id));
    return conversation || undefined;
  }

  async getUserConversations(userId: string): Promise<Conversation[]> {
    return await db
      .select()
      .from(conversations)
      .where(eq(conversations.studentId, userId))
      .orderBy(desc(conversations.lastMessageAt));
  }

  async getUniversityConversations(universityId: number): Promise<Conversation[]> {
    return await db
      .select()
      .from(conversations)
      .where(eq(conversations.universityId, universityId))
      .orderBy(desc(conversations.lastMessageAt));
  }

  async updateConversationLastMessage(conversationId: number): Promise<void> {
    await db
      .update(conversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(conversations.id, conversationId));
  }

  // Conversation participants operations
  async addParticipant(participant: InsertConversationParticipant): Promise<ConversationParticipant> {
    const [newParticipant] = await db
      .insert(conversationParticipants)
      .values(participant)
      .returning();
    return newParticipant;
  }

  async getConversationParticipants(conversationId: number): Promise<ConversationParticipant[]> {
    return await db
      .select()
      .from(conversationParticipants)
      .where(eq(conversationParticipants.conversationId, conversationId));
  }

  // Messages operations
  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db
      .insert(messages)
      .values(message)
      .returning();
    
    // Update conversation last message timestamp
    await this.updateConversationLastMessage(message.conversationId);
    
    return newMessage;
  }

  async getConversationMessages(conversationId: number): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(desc(messages.createdAt));
  }

  async markMessageAsRead(messageId: number, userId: string): Promise<void> {
    // Check if already marked as read
    const [existing] = await db
      .select()
      .from(messageReads)
      .where(
        and(
          eq(messageReads.messageId, messageId),
          eq(messageReads.userId, userId)
        )
      )
      .limit(1);

    if (!existing) {
      await db.insert(messageReads).values({
        messageId,
        userId,
      });
    }
  }

  async getUnreadMessageCount(userId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(messages)
      .leftJoin(
        messageReads,
        and(
          eq(messageReads.messageId, messages.id),
          eq(messageReads.userId, userId)
        )
      )
      .where(
        and(
          eq(messages.senderId, userId),
          sql`${messageReads.id} IS NULL`
        )
      );

    return result[0]?.count || 0;
  }

  // Notifications operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db
      .insert(notifications)
      .values(notification)
      .returning();
    return newNotification;
  }

  async getUserNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async markNotificationAsRead(id: number, userId: string): Promise<void> {
    // SECURITY: Only mark as read if notification belongs to the user
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(
        and(
          eq(notifications.id, id),
          eq(notifications.userId, userId)
        )
      );
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.isRead, false)
        )
      );

    return result[0]?.count || 0;
  }

  // Blog posts operations
  async createBlogPost(data: InsertBlogPost): Promise<BlogPost> {
    const [post] = await db
      .insert(blogPosts)
      .values(data)
      .returning();
    return post;
  }

  async updateBlogPost(id: number, data: Partial<InsertBlogPost>): Promise<BlogPost | null> {
    const [post] = await db
      .update(blogPosts)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(blogPosts.id, id))
      .returning();
    return post || null;
  }

  async getBlogPost(id: number): Promise<BlogPost | null> {
    const [post] = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.id, id));
    return post || null;
  }

  async getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
    const [post] = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.slug, slug));
    return post || null;
  }

  async getBlogPosts(filters?: { 
    status?: string; 
    category?: string; 
    search?: string; 
    limit?: number; 
    offset?: number 
  }): Promise<BlogPost[]> {
    const conditions = [];

    if (filters?.status) {
      conditions.push(eq(blogPosts.status, filters.status));
    }

    if (filters?.category) {
      conditions.push(eq(blogPosts.category, filters.category));
    }

    if (filters?.search) {
      conditions.push(
        or(
          ilike(blogPosts.title, `%${filters.search}%`),
          ilike(blogPosts.summary, `%${filters.search}%`),
          ilike(blogPosts.body, `%${filters.search}%`)
        )
      );
    }

    let query = db.select().from(blogPosts);

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    query = query.orderBy(desc(blogPosts.createdAt)) as any;

    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }

    if (filters?.offset) {
      query = query.offset(filters.offset) as any;
    }

    return await query;
  }

  async deleteBlogPost(id: number): Promise<void> {
    await db
      .update(blogPosts)
      .set({ status: 'archived', updatedAt: new Date() })
      .where(eq(blogPosts.id, id));
  }

  // Degrees operations
  async createDegree(data: InsertDegree): Promise<Degree> {
    const [degree] = await db
      .insert(degrees)
      .values(data)
      .returning();
    return degree;
  }

  async updateDegree(id: number, data: Partial<InsertDegree>): Promise<Degree | null> {
    const [degree] = await db
      .update(degrees)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(degrees.id, id))
      .returning();
    return degree || null;
  }

  async getDegree(id: number): Promise<Degree | null> {
    const [degree] = await db
      .select()
      .from(degrees)
      .where(eq(degrees.id, id));
    return degree || null;
  }

  async getDegreeBySlug(slug: string): Promise<Degree | null> {
    const [degree] = await db
      .select()
      .from(degrees)
      .where(eq(degrees.slug, slug));
    return degree || null;
  }

  async getDegrees(filters?: { 
    status?: string; 
    universityId?: number; 
    modality?: string; 
    branch?: string; 
    search?: string; 
    limit?: number; 
    offset?: number 
  }): Promise<Degree[]> {
    const conditions = [];

    if (filters?.status) {
      conditions.push(eq(degrees.status, filters.status));
    }

    if (filters?.universityId) {
      conditions.push(eq(degrees.universityId, filters.universityId));
    }

    if (filters?.modality) {
      conditions.push(eq(degrees.modality, filters.modality));
    }

    if (filters?.branch) {
      conditions.push(eq(degrees.branch, filters.branch));
    }

    if (filters?.search) {
      conditions.push(
        or(
          ilike(degrees.name, `%${filters.search}%`),
          ilike(degrees.description, `%${filters.search}%`),
          ilike(degrees.outcomes, `%${filters.search}%`)
        )
      );
    }

    let query = db.select().from(degrees);

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    query = query.orderBy(desc(degrees.createdAt)) as any;

    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }

    if (filters?.offset) {
      query = query.offset(filters.offset) as any;
    }

    return await query;
  }

  async deleteDegree(id: number): Promise<void> {
    await db
      .update(degrees)
      .set({ status: 'archived', updatedAt: new Date() })
      .where(eq(degrees.id, id));
  }

  // Content pages operations
  async createContentPage(data: InsertContentPage): Promise<ContentPage> {
    const [page] = await db
      .insert(contentPages)
      .values(data)
      .returning();
    return page;
  }

  async updateContentPage(id: number, data: Partial<InsertContentPage>): Promise<ContentPage | null> {
    const [page] = await db
      .update(contentPages)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(contentPages.id, id))
      .returning();
    return page || null;
  }

  async getContentPage(id: number): Promise<ContentPage | null> {
    const [page] = await db
      .select()
      .from(contentPages)
      .where(eq(contentPages.id, id));
    return page || null;
  }

  async getContentPageBySlug(slug: string): Promise<ContentPage | null> {
    const [page] = await db
      .select()
      .from(contentPages)
      .where(eq(contentPages.slug, slug));
    return page || null;
  }

  async getContentPages(filters?: { 
    status?: string; 
    search?: string 
  }): Promise<ContentPage[]> {
    const conditions = [];

    if (filters?.status) {
      conditions.push(eq(contentPages.status, filters.status));
    }

    if (filters?.search) {
      conditions.push(
        or(
          ilike(contentPages.title, `%${filters.search}%`),
          ilike(contentPages.subtitle, `%${filters.search}%`),
          ilike(contentPages.bodyMdx, `%${filters.search}%`)
        )
      );
    }

    let query = db.select().from(contentPages);

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    query = query.orderBy(desc(contentPages.createdAt)) as any;

    return await query;
  }

  async deleteContentPage(id: number): Promise<void> {
    await db
      .update(contentPages)
      .set({ status: 'archived', updatedAt: new Date() })
      .where(eq(contentPages.id, id));
  }

  // Universities operations (CMS extended)
  async createUniversity(data: InsertUniversityProfile): Promise<UniversityProfile> {
    const [university] = await db
      .insert(universityProfiles)
      .values(data)
      .returning();
    return university;
  }

  async updateUniversity(id: number, data: Partial<InsertUniversityProfile>): Promise<UniversityProfile | null> {
    const [university] = await db
      .update(universityProfiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(universityProfiles.id, id))
      .returning();
    return university || null;
  }

  async getUniversity(id: number): Promise<UniversityProfile | null> {
    const [university] = await db
      .select()
      .from(universityProfiles)
      .where(eq(universityProfiles.id, id));
    return university || null;
  }

  async getUniversityBySlug(slug: string): Promise<UniversityProfile | null> {
    const [university] = await db
      .select()
      .from(universityProfiles)
      .where(eq(universityProfiles.slug, slug));
    return university || null;
  }

  async getUniversities(filters?: { 
    status?: string; 
    type?: string; 
    search?: string; 
    limit?: number; 
    offset?: number 
  }): Promise<UniversityProfile[]> {
    const conditions = [];

    if (filters?.status) {
      conditions.push(eq(universityProfiles.status, filters.status));
    }

    if (filters?.type) {
      conditions.push(eq(universityProfiles.type, filters.type));
    }

    if (filters?.search) {
      conditions.push(
        or(
          ilike(universityProfiles.name, `%${filters.search}%`),
          ilike(universityProfiles.shortDescription, `%${filters.search}%`),
          ilike(universityProfiles.longDescription, `%${filters.search}%`)
        )
      );
    }

    let query = db.select().from(universityProfiles);

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    query = query.orderBy(desc(universityProfiles.createdAt)) as any;

    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }

    if (filters?.offset) {
      query = query.offset(filters.offset) as any;
    }

    return await query;
  }

  async deleteUniversity(id: number): Promise<void> {
    await db
      .update(universityProfiles)
      .set({ status: 'archived', updatedAt: new Date() })
      .where(eq(universityProfiles.id, id));
  }

  async hardDeleteUniversity(id: number): Promise<void> {
    // Hard delete - permanently removes university from database
    await db
      .delete(universityProfiles)
      .where(eq(universityProfiles.id, id));
  }

  async hardDeleteUser(userId: string): Promise<void> {
    // Hard delete - permanently removes user from database
    await db
      .delete(users)
      .where(eq(users.id, userId));
  }

  // UserStatic operations (AWS RDS table)
  async getUserStaticByEmail(email: string): Promise<UserStatic | undefined> {
    const [user] = await db
      .select()
      .from(userStatic)
      .where(eq(userStatic.Email, email));
    return user || undefined;
  }

  async getUserStaticById(id: number): Promise<UserStatic | undefined> {
    const [user] = await db
      .select()
      .from(userStatic)
      .where(eq(userStatic.UserID, id));
    return user || undefined;
  }

  async createUserStatic(userData: InsertUserStatic): Promise<UserStatic> {
    const [user] = await db
      .insert(userStatic)
      .values(userData)
      .returning();
    return user;
  }

  async updateUserStatic(id: number, userData: Partial<InsertUserStatic>): Promise<UserStatic> {
    const [user] = await db
      .update(userStatic)
      .set(userData)
      .where(eq(userStatic.UserID, id))
      .returning();
    return user;
  }

  async deleteUserStatic(id: number): Promise<void> {
    await db
      .delete(userStatic)
      .where(eq(userStatic.UserID, id));
  }

  async getUserDetails(userId: string): Promise<UserDetails | null> {
    // Get user
    const user = await this.getUser(userId);
    if (!user) {
      return null;
    }

    // Extract name from user profile if available
    const name = user.email || null;

    // Get latest test result with recommendations
    const latestTest = await this.getLatestTestResult(userId);
    const recommendations = latestTest?.recommendations || [];

    // Get favorites with university/degree names
    const userFavorites = await db
      .select({
        id: favorites.id,
        universityId: favorites.universityId,
        degreeId: favorites.degreeId,
        createdAt: favorites.createdAt,
        universityName: universityProfiles.name,
        degreeName: degrees.name,
      })
      .from(favorites)
      .leftJoin(universityProfiles, eq(favorites.universityId, universityProfiles.slug))
      .leftJoin(degrees, eq(favorites.degreeId, degrees.slug))
      .where(eq(favorites.userId, userId))
      .orderBy(desc(favorites.createdAt));

    // Get conversations with university names
    const userConversations = await db
      .select({
        id: conversations.id,
        universityId: conversations.universityId,
        createdAt: conversations.createdAt,
        universityName: universityProfiles.name,
      })
      .from(conversations)
      .innerJoin(universityProfiles, eq(conversations.universityId, universityProfiles.id))
      .where(eq(conversations.studentId, userId))
      .orderBy(desc(conversations.createdAt));

    return {
      user,
      name,
      recommendations: recommendations.map(rec => ({
        universityId: rec.universityId,
        universityName: rec.universityName,
        matchPercentage: rec.matchPercentage,
      })),
      favorites: userFavorites.map(fav => ({
        id: fav.id,
        universityId: fav.universityId,
        universityName: fav.universityName || null,
        degreeId: fav.degreeId,
        degreeName: fav.degreeName || null,
        createdAt: fav.createdAt,
      })),
      conversations: userConversations.map(conv => ({
        id: conv.id,
        universityId: conv.universityId,
        universityName: conv.universityName,
        createdAt: conv.createdAt,
      })),
    };
  }
}

export const storage = new DatabaseStorage();
