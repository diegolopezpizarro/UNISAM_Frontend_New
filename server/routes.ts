import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertTestResultSchema,
  insertFavoriteSchema,
  insertUniversityLeadSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Replit Auth (Google, Apple, GitHub, X/Twitter, Email/Password)
  await setupAuth(app);

  // ============ AUTH ROUTES ============
  
  // Get current authenticated user
  app.get("/api/auth/user", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // ============ TEST RESULTS ROUTES ============
  
  // Save test result (protected - requires authentication)
  app.post("/api/test-results", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertTestResultSchema.parse({
        ...req.body,
        userId,
      });
      
      const result = await storage.saveTestResult(validatedData);
      res.json(result);
    } catch (error: any) {
      console.error("Error saving test result:", error);
      res.status(400).json({ message: error.message || "Failed to save test result" });
    }
  });

  // Get all test results for current user (protected)
  app.get("/api/test-results", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const results = await storage.getUserTestResults(userId);
      res.json(results);
    } catch (error) {
      console.error("Error fetching test results:", error);
      res.status(500).json({ message: "Failed to fetch test results" });
    }
  });

  // Get latest test result for current user (protected)
  app.get("/api/test-results/latest", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const result = await storage.getLatestTestResult(userId);
      
      if (!result) {
        return res.status(404).json({ message: "No test results found" });
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error fetching latest test result:", error);
      res.status(500).json({ message: "Failed to fetch latest test result" });
    }
  });

  // ============ FAVORITES ROUTES ============
  
  // Add favorite (protected)
  app.post("/api/favorites", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertFavoriteSchema.parse({
        ...req.body,
        userId,
      });
      
      const favorite = await storage.addFavorite(validatedData);
      res.json(favorite);
    } catch (error: any) {
      console.error("Error adding favorite:", error);
      res.status(400).json({ message: error.message || "Failed to add favorite" });
    }
  });

  // Remove favorite (protected)
  app.delete("/api/favorites/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid favorite ID" });
      }
      
      await storage.removeFavorite(id);
      res.json({ message: "Favorite removed successfully" });
    } catch (error) {
      console.error("Error removing favorite:", error);
      res.status(500).json({ message: "Failed to remove favorite" });
    }
  });

  // Get all favorites for current user (protected)
  app.get("/api/favorites", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const favorites = await storage.getUserFavorites(userId);
      res.json(favorites);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  // Check if item is favorited (protected)
  app.get("/api/favorites/check", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { universityId, degreeId } = req.query;
      
      const isFav = await storage.isFavorite(
        userId,
        universityId as string | undefined,
        degreeId as string | undefined
      );
      
      res.json({ isFavorite: isFav });
    } catch (error) {
      console.error("Error checking favorite:", error);
      res.status(500).json({ message: "Failed to check favorite" });
    }
  });

  // ============ UNIVERSITY LEADS ROUTES ============
  
  // Create lead when student contacts university (protected)
  app.post("/api/leads", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertUniversityLeadSchema.parse({
        ...req.body,
        userId,
      });
      
      const lead = await storage.createLead(validatedData);
      res.json(lead);
    } catch (error: any) {
      console.error("Error creating lead:", error);
      res.status(400).json({ message: error.message || "Failed to create lead" });
    }
  });

  // Get all leads for current user (protected)
  app.get("/api/leads", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const leads = await storage.getUserLeads(userId);
      res.json(leads);
    } catch (error) {
      console.error("Error fetching leads:", error);
      res.status(500).json({ message: "Failed to fetch leads" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
