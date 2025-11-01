// Database storage implementation for UNISAM
import {
  users,
  testResults,
  favorites,
  universityLeads,
  type User,
  type UpsertUser,
  type TestResult,
  type InsertTestResult,
  type Favorite,
  type InsertFavorite,
  type UniversityLead,
  type InsertUniversityLead,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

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
}

export const storage = new DatabaseStorage();
