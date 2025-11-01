// Database storage implementation for UNISAM
import {
  users,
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
  type User,
  type UpsertUser,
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
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, or, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (REQUIRED for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Test results operations
  saveTestResult(testResult: InsertTestResult): Promise<TestResult>;
  getUserTestResults(userId: string): Promise<TestResult[]>;
  getLatestTestResult(userId: string): Promise<TestResult | undefined>;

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
}

export const storage = new DatabaseStorage();
