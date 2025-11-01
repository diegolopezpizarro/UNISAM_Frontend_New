import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertTestResultSchema,
  insertFavoriteSchema,
  insertUniversityLeadSchema,
  insertConversationSchema,
  insertMessageSchema,
  insertNotificationSchema,
  insertUniversityMemberSchema,
} from "@shared/schema";
import { requireAuth, requireStudent, requireUniversityMember, requireAdmin } from "./middleware/roleAuth";
import argon2 from "argon2";

// Helper function to calculate university matches based on test answers
function calculateUniversityMatches(answers: Record<string, any>) {
  // Universidad database with characteristics
  const universities = [
    {
      id: "complutense-madrid",
      name: "Universidad Complutense de Madrid",
      slug: "complutense-madrid",
      type: "pública" as const,
      city: "Madrid",
      imageUrl: "/images/modern-campus.jpg",
      estimatedPrice: "1.500€/año",
      gradeRequirement: "8.5",
      modalities: ["Presencial", "Semipresencial"],
      languages: ["Español", "Inglés"],
      strengths: ["Tecnología", "Ciencias", "Negocios", "Derecho"],
      size: "large",
      location: "urban",
    },
    {
      id: "barcelona",
      name: "Universidad de Barcelona",
      slug: "barcelona",
      type: "pública" as const,
      city: "Barcelona",
      imageUrl: "/images/historic-campus.jpg",
      estimatedPrice: "1.800€/año",
      gradeRequirement: "8.8",
      modalities: ["Presencial"],
      languages: ["Español", "Catalán", "Inglés"],
      strengths: ["Ciencias", "Salud", "Arte y Diseño"],
      size: "large",
      location: "urban",
    },
    {
      id: "carlos-iii",
      name: "Universidad Carlos III de Madrid",
      slug: "carlos-iii",
      type: "pública" as const,
      city: "Madrid",
      estimatedPrice: "1.600€/año",
      gradeRequirement: "9.0",
      modalities: ["Presencial"],
      languages: ["Español", "Inglés"],
      strengths: ["Ingeniería", "Tecnología", "Negocios", "Derecho"],
      size: "medium",
      location: "urban",
    },
    {
      id: "upv",
      name: "Universidad Politécnica de Valencia",
      slug: "upv",
      type: "pública" as const,
      city: "Valencia",
      estimatedPrice: "1.400€/año",
      gradeRequirement: "8.2",
      modalities: ["Presencial", "Semipresencial"],
      languages: ["Español", "Valenciano"],
      strengths: ["Ingeniería", "Tecnología", "Arte y Diseño"],
      size: "large",
      location: "urban",
    },
    {
      id: "ie-university",
      name: "IE University",
      slug: "ie-university",
      type: "privada" as const,
      city: "Madrid",
      estimatedPrice: "25.000€/año",
      gradeRequirement: "8.0",
      modalities: ["Presencial", "Online"],
      languages: ["Inglés", "Español"],
      strengths: ["Negocios", "Derecho", "Tecnología"],
      size: "medium",
      location: "urban",
    },
  ];

  // Calculate match percentage for each university based on user answers
  const scoredUniversities = universities.map((uni) => {
    let score = 0;
    let maxScore = 0;

    // Interest alignment (most important - 40 points)
    if (answers.interests && Array.isArray(answers.interests)) {
      maxScore += 40;
      const matchingInterests = answers.interests.filter((interest: string) =>
        uni.strengths.includes(interest)
      );
      score += (matchingInterests.length / Math.max(answers.interests.length, 1)) * 40;
    }

    // Budget alignment (30 points)
    if (answers.budget) {
      maxScore += 30;
      const price = parseInt(uni.estimatedPrice.replace(/[^\d]/g, ''));
      const budgetRanges: Record<string, { min: number; max: number }> = {
        'low': { min: 0, max: 3000 },
        'medium': { min: 3000, max: 10000 },
        'high': { min: 10000, max: 30000 },
      };
      const range = budgetRanges[answers.budget];
      if (range && price >= range.min && price <= range.max) {
        score += 30;
      } else if (range) {
        const distance = Math.min(
          Math.abs(price - range.min),
          Math.abs(price - range.max)
        );
        score += Math.max(0, 30 - (distance / 1000) * 3);
      }
    }

    // Location preference (15 points)
    if (answers.location) {
      maxScore += 15;
      if (answers.location === uni.city || answers.location === 'any') {
        score += 15;
      }
    }

    // University size preference (10 points)
    if (answers.universitySize) {
      maxScore += 10;
      if (answers.universitySize === uni.size || answers.universitySize === 'any') {
        score += 10;
      }
    }

    // Modality preference (5 points)
    if (answers.modality) {
      maxScore += 5;
      if (uni.modalities.includes(answers.modality)) {
        score += 5;
      }
    }

    const matchPercentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 50;

    return {
      ...uni,
      matchPercentage,
    };
  });

  // Sort by match percentage and return top 5
  return scoredUniversities
    .sort((a, b) => b.matchPercentage - a.matchPercentage)
    .slice(0, 5);
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Replit Auth (Google, Apple, GitHub, X/Twitter, Email/Password)
  await setupAuth(app);

  // ============ AUTH ROUTES ============
  
  // Get current authenticated user
  app.get("/api/auth/user", isAuthenticated, async (req: any, res: Response) => {
    try {
      const user = req.user;

      // Check if user is an admin
      if (user.role === "admin") {
        return res.json({
          id: user.id,
          username: user.username,
          email: user.email,
          role: "admin",
        });
      }

      // Check if user is a university member
      if (user.role === "university_admin" || user.role === "university_agent") {
        return res.json({
          id: user.id,
          email: user.email,
          role: user.role,
          universityId: user.universityId,
        });
      }

      // Otherwise, it's a Replit Auth user (student)
      if (user.claims && user.claims.sub) {
        const userId = user.claims.sub;
        const studentUser = await storage.getUser(userId);
        
        if (!studentUser) {
          return res.status(404).json({ message: "User not found" });
        }
        
        return res.json(studentUser);
      }

      return res.status(404).json({ message: "User not found" });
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

  // Get latest test result for current user with recommended universities (protected)
  app.get("/api/test-results/latest", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const result = await storage.getLatestTestResult(userId);
      
      if (!result) {
        return res.status(404).json({ message: "No test results found" });
      }
      
      // Calculate recommended universities based on test answers
      const answers = result.answers as Record<string, any>;
      const recommendedUniversities = calculateUniversityMatches(answers);
      
      res.json({
        ...result,
        recommendedUniversities,
      });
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

  // ============ MESSAGING ENDPOINTS ============

  // Helper function to get authenticated user ID safely
  const getAuthenticatedUserId = (req: any): string => {
    // For Replit Auth users (students)
    if (req.user.claims && req.user.claims.sub) {
      return req.user.claims.sub;
    }
    // For university members (direct user.id)
    if (req.user.id) {
      return req.user.id.toString();
    }
    throw new Error("Unable to determine user ID");
  };

  // Helper to check if user is participant in conversation
  const isUserParticipant = async (conversationId: number, userId: string, user?: any): Promise<boolean> => {
    const participants = await storage.getConversationParticipants(conversationId);
    const isDirectParticipant = participants.some(p => p.userId === userId);
    
    if (isDirectParticipant) {
      return true;
    }
    
    // University members can access conversations from their university even if not yet added as participant
    if (user && (user.role === "university_admin" || user.role === "university_agent")) {
      const conversation = await storage.getConversation(conversationId);
      if (conversation && conversation.universityId === user.universityProfileId) {
        return true;
      }
    }
    
    return false;
  };

  // Create new conversation (protected - students only)
  app.post("/api/conversations", requireStudent, async (req: any, res: Response) => {
    try {
      const userId = getAuthenticatedUserId(req);
      
      // Force studentId to be the authenticated user - prevent impersonation
      const conversationData = {
        studentId: userId,
        universityId: req.body.universityId,
        subject: req.body.subject,
      };
      
      const validatedData = insertConversationSchema.parse(conversationData);

      // Create conversation
      const conversation = await storage.createConversation(validatedData);

      // Add student as participant
      await storage.addParticipant({
        conversationId: conversation.id,
        userId: conversation.studentId,
        role: "student",
      });

      // Create lead if not exists
      const existingLeads = await storage.getUserLeads(conversation.studentId);
      const leadExists = existingLeads.some(
        (lead) => lead.universityId === conversation.universityId.toString()
      );

      if (!leadExists) {
        await storage.createLead({
          userId: conversation.studentId,
          universityId: conversation.universityId.toString(),
        });
      }

      res.status(201).json(conversation);
    } catch (error: any) {
      console.error("Error creating conversation:", error);
      res.status(400).json({ message: error.message || "Failed to create conversation" });
    }
  });

  // List user's conversations (protected - students only, university members use /api/universidad/conversations)
  app.get("/api/conversations", requireStudent, async (req: any, res: Response) => {
    try {
      const userId = getAuthenticatedUserId(req);
      const conversations = await storage.getUserConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  // Get conversation details (protected)
  app.get("/api/conversations/:id", requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const userId = getAuthenticatedUserId(req);

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid conversation ID" });
      }

      // Verify user is a participant
      const isParticipant = await isUserParticipant(id, userId, req.user);
      if (!isParticipant) {
        return res.status(403).json({ message: "Access denied: You are not a participant in this conversation" });
      }

      const conversation = await storage.getConversation(id);

      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      res.json(conversation);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });

  // Get messages in conversation (protected)
  app.get("/api/conversations/:id/messages", requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const userId = getAuthenticatedUserId(req);

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid conversation ID" });
      }

      // Verify user is a participant
      const isParticipant = await isUserParticipant(id, userId, req.user);
      if (!isParticipant) {
        return res.status(403).json({ message: "Access denied: You are not a participant in this conversation" });
      }

      const messages = await storage.getConversationMessages(id);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // Send message in conversation (protected)
  app.post("/api/conversations/:id/messages", requireAuth, async (req: any, res: Response) => {
    try {
      const conversationId = parseInt(req.params.id);
      const userId = getAuthenticatedUserId(req);
      const user = req.user;

      if (isNaN(conversationId)) {
        return res.status(400).json({ message: "Invalid conversation ID" });
      }

      // Verify user is a participant
      const isParticipant = await isUserParticipant(conversationId, userId, req.user);
      if (!isParticipant) {
        return res.status(403).json({ message: "Access denied: You are not a participant in this conversation" });
      }

      const conversation = await storage.getConversation(conversationId);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      // Determine sender role
      let senderRole = "student";
      if (user.role === "university_admin" || user.role === "university_agent") {
        senderRole = "university_member";
      }

      // Force senderId to be the authenticated user - prevent impersonation
      const validatedData = insertMessageSchema.parse({
        conversationId,
        senderId: userId,
        senderRole,
        body: req.body.body,
        attachments: req.body.attachments,
      });

      const message = await storage.createMessage(validatedData);

      // Update conversation's last message timestamp
      await storage.updateConversationLastMessage(conversationId);

      // Create notification for other participants
      const participants = await storage.getConversationParticipants(conversationId);
      for (const participant of participants) {
        if (participant.userId !== userId) {
          await storage.createNotification({
            userId: participant.userId,
            type: "new_message",
            payload: {
              conversationId,
              messageId: message.id,
              senderName: user.firstName || user.email,
            },
          });
        }
      }

      res.status(201).json(message);
    } catch (error: any) {
      console.error("Error sending message:", error);
      res.status(400).json({ message: error.message || "Failed to send message" });
    }
  });

  // Mark message as read (protected)
  app.post("/api/messages/:id/read", requireAuth, async (req: any, res: Response) => {
    try {
      const messageId = parseInt(req.params.id);
      const userId = getAuthenticatedUserId(req);

      if (isNaN(messageId)) {
        return res.status(400).json({ message: "Invalid message ID" });
      }

      await storage.markMessageAsRead(messageId, userId);
      res.json({ message: "Message marked as read" });
    } catch (error) {
      console.error("Error marking message as read:", error);
      res.status(500).json({ message: "Failed to mark message as read" });
    }
  });

  // ============ NOTIFICATIONS ENDPOINTS ============

  // List user's notifications (protected)
  app.get("/api/notifications", requireAuth, async (req: any, res: Response) => {
    try {
      const userId = getAuthenticatedUserId(req);
      const notifications = await storage.getUserNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  // Mark notification as read (protected)
  app.post("/api/notifications/:id/read", requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const userId = getAuthenticatedUserId(req);

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid notification ID" });
      }

      // SECURITY: Storage layer verifies notification belongs to user
      await storage.markNotificationAsRead(id, userId);
      res.json({ message: "Notification marked as read" });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // Get unread notification count (protected)
  app.get("/api/notifications/unread-count", requireAuth, async (req: any, res: Response) => {
    try {
      const userId = getAuthenticatedUserId(req);
      const count = await storage.getUnreadNotificationCount(userId);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching unread notification count:", error);
      res.status(500).json({ message: "Failed to fetch unread count" });
    }
  });

  // ============ ADMIN AUTH ENDPOINTS ============
  
  // Helper function to ensure default admin exists
  async function ensureDefaultAdmin() {
    const adminUsername = "Unisam2025";
    let admin = await storage.getAdminByUsername(adminUsername);
    
    if (!admin) {
      // Create default admin with password "Lagasca 56"
      const passwordHash = await argon2.hash("Lagasca 56");
      admin = await storage.createAdmin({
        username: adminUsername,
        passwordHash,
        email: null,
      });
      console.log("Default admin created: Unisam2025");
    }
    
    return admin;
  }

  // Login admin (PUBLIC)
  app.post("/api/admin/login", async (req: Request, res: Response) => {
    console.log("[ADMIN LOGIN] Request received:", { username: req.body.username });
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        console.log("[ADMIN LOGIN] Missing credentials");
        return res.status(400).json({ message: "Usuario y contraseña requeridos" });
      }

      // Ensure default admin exists
      console.log("[ADMIN LOGIN] Ensuring default admin exists");
      await ensureDefaultAdmin();

      const admin = await storage.getAdminByUsername(username);
      if (!admin) {
        console.log("[ADMIN LOGIN] Admin not found:", username);
        return res.status(401).json({ message: "Credenciales inválidas" });
      }

      // Verify password with argon2
      console.log("[ADMIN LOGIN] Verifying password");
      const isValid = await argon2.verify(admin.passwordHash, password);
      if (!isValid) {
        console.log("[ADMIN LOGIN] Invalid password");
        return res.status(401).json({ message: "Credenciales inválidas" });
      }

      // Create session using passport's req.login()
      const userForSession = {
        id: admin.id.toString(),
        username: admin.username,
        email: admin.email,
        role: "admin",
      };

      console.log("[ADMIN LOGIN] Creating session for:", userForSession);
      req.login(userForSession, (err) => {
        if (err) {
          console.error("[ADMIN LOGIN] Error creating admin session:", err);
          return res.status(500).json({ message: "Error al crear sesión" });
        }

        console.log("[ADMIN LOGIN] Session created successfully");
        // Don't return password hash
        const { passwordHash: _, ...adminData } = admin;
        res.json({ 
          message: "Login exitoso", 
          admin: adminData 
        });
      });
    } catch (error: any) {
      console.error("[ADMIN LOGIN] Error logging in admin:", error);
      res.status(400).json({ message: error.message || "Error al iniciar sesión" });
    }
  });

  // Create invitation code (PROTECTED - admin only)
  app.post("/api/admin/invitation-codes", requireAdmin, async (req: Request, res: Response) => {
    try {
      const { code, universityName } = req.body;

      if (!code || !universityName) {
        return res.status(400).json({ message: "Código y nombre de universidad requeridos" });
      }

      // Check if code already exists
      const existingCode = await storage.getInvitationCodeByCode(code);
      if (existingCode) {
        return res.status(400).json({ message: "Este código ya existe" });
      }

      const invitationCode = await storage.createInvitationCode({
        code,
        universityName,
      });

      res.status(201).json(invitationCode);
    } catch (error: any) {
      console.error("Error creating invitation code:", error);
      res.status(400).json({ message: error.message || "Error al crear código" });
    }
  });

  // Get all invitation codes (PROTECTED - admin only)
  app.get("/api/admin/invitation-codes", requireAdmin, async (req: Request, res: Response) => {
    try {
      const codes = await storage.getAllInvitationCodes();
      res.json(codes);
    } catch (error: any) {
      console.error("Error fetching invitation codes:", error);
      res.status(500).json({ message: "Error al obtener códigos" });
    }
  });

  // ============ UNIVERSITY AUTH ENDPOINTS ============

  // Register university member
  // SECURITY: Requires invitation code linked to exact university name
  app.post("/api/universidad/register", async (req: Request, res: Response) => {
    try {
      const { universityName, email, password, invitationCode } = req.body;

      if (!email || !password || !universityName || !invitationCode) {
        return res.status(400).json({ message: "Nombre de universidad, email, contraseña y código de invitación son requeridos" });
      }

      // SECURITY CHECK: Validate invitation code exists in database
      const invitation = await storage.getInvitationCodeByCode(invitationCode);
      if (!invitation) {
        return res.status(403).json({ 
          message: "Código de invitación inválido" 
        });
      }

      // SECURITY CHECK: Validate code hasn't been used
      if (invitation.used) {
        return res.status(403).json({ 
          message: "Este código de invitación ya ha sido utilizado" 
        });
      }

      // SECURITY CHECK: Validate university name matches EXACTLY
      if (invitation.universityName !== universityName) {
        return res.status(403).json({ 
          message: "El nombre de la universidad no coincide con el código de invitación" 
        });
      }

      // Check if member already exists
      const existingMember = await storage.getUniversityMemberByEmail(email);
      if (existingMember) {
        return res.status(400).json({ message: "Este email ya está registrado" });
      }

      // Find or create university profile
      let universityProfile = await storage.getUniversityProfileByName(universityName);
      if (!universityProfile) {
        // Create slug from university name
        const slug = universityName.toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[áàäâ]/g, 'a')
          .replace(/[éèëê]/g, 'e')
          .replace(/[íìïî]/g, 'i')
          .replace(/[óòöô]/g, 'o')
          .replace(/[úùüû]/g, 'u')
          .replace(/ñ/g, 'n')
          .replace(/[^a-z0-9-]/g, '');
        
        universityProfile = await storage.createUniversityProfile({
          name: universityName,
          slug,
          contactEmail: email,
        });
      }

      // Hash password with argon2
      const passwordHash = await argon2.hash(password);

      // Create university member
      const validatedData = insertUniversityMemberSchema.parse({
        universityId: universityProfile.id,
        email,
        passwordHash,
        firstName: null,
        lastName: null,
        role: "admin", // First member is always admin
      });

      const member = await storage.createUniversityMember(validatedData);

      // Mark invitation code as used
      await storage.markInvitationCodeAsUsed(invitation.id, email);

      // Auto-login after registration - create session
      const userForSession = {
        id: member.id.toString(),
        email: member.email,
        firstName: member.firstName,
        lastName: member.lastName,
        role: "university_admin",
        universityProfileId: member.universityId,
      };

      req.login(userForSession, (err) => {
        if (err) {
          console.error("Error creating session after registration:", err);
          return res.status(500).json({ message: "Registro exitoso pero no se pudo crear la sesión" });
        }

        // Don't return password hash
        const { passwordHash: _, ...memberData } = member;
        res.status(201).json({ 
          message: "Registro exitoso", 
          universityMember: memberData 
        });
      });
    } catch (error: any) {
      console.error("Error registering university member:", error);
      res.status(400).json({ message: error.message || "Error al registrar" });
    }
  });

  // Login university member (PUBLIC)
  app.post("/api/universidad/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      const member = await storage.getUniversityMemberByEmail(email);
      if (!member) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Verify password with argon2
      const isValid = await argon2.verify(member.passwordHash, password);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Update last login
      await storage.updateLastLogin(member.id);

      // Create session using passport's req.login()
      const userForSession = {
        id: member.id.toString(),
        email: member.email,
        firstName: member.firstName,
        lastName: member.lastName,
        role: member.role === "admin" ? "university_admin" : "university_agent",
        universityProfileId: member.universityId,
      };

      req.login(userForSession, (err) => {
        if (err) {
          console.error("Error creating session:", err);
          return res.status(500).json({ message: "Failed to create session" });
        }

        const { passwordHash: _, ...memberData } = member;
        res.json(memberData);
      });
    } catch (error: any) {
      console.error("Error logging in university member:", error);
      res.status(500).json({ message: error.message || "Failed to login" });
    }
  });

  // Get current university session (PUBLIC - returns null if not authenticated)
  app.get("/api/universidad/session", async (req: any, res: Response) => {
    try {
      // Check if user is authenticated as university member
      if (!req.isAuthenticated() || !req.user || !req.user.universityProfileId) {
        return res.json(null);
      }

      const user = req.user;
      res.json({
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        universityId: user.universityProfileId,
        role: user.role,
      });
    } catch (error) {
      console.error("Error fetching university session:", error);
      res.status(500).json({ message: "Failed to fetch session" });
    }
  });

  // Logout university member (protected)
  app.get("/api/universidad/logout", requireUniversityMember, async (req: Request, res: Response) => {
    try {
      req.logout((err) => {
        if (err) {
          console.error("Error logging out:", err);
          return res.status(500).json({ message: "Failed to logout" });
        }
        res.json({ message: "Logged out successfully" });
      });
    } catch (error) {
      console.error("Error logging out:", error);
      res.status(500).json({ message: "Failed to logout" });
    }
  });

  // ============ UNIVERSITY CRM ENDPOINTS ============

  // List all leads for member's university (protected)
  app.get("/api/universidad/leads", requireUniversityMember, async (req: any, res: Response) => {
    try {
      const user = req.user;
      const member = await storage.getUniversityMemberByEmail(user.email);

      if (!member) {
        return res.status(404).json({ message: "University member not found" });
      }

      // Get all leads for this university
      const allLeads = await storage.getUserLeads("");
      const universityLeads = allLeads.filter(
        (lead) => lead.universityId === member.universityId.toString()
      );

      res.json(universityLeads);
    } catch (error) {
      console.error("Error fetching university leads:", error);
      res.status(500).json({ message: "Failed to fetch leads" });
    }
  });

  // List conversations for member's university (protected)
  app.get("/api/universidad/conversations", requireUniversityMember, async (req: any, res: Response) => {
    try {
      const user = req.user;
      const member = await storage.getUniversityMemberByEmail(user.email);

      if (!member) {
        return res.status(404).json({ message: "University member not found" });
      }

      const conversations = await storage.getUniversityConversations(member.universityId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching university conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  // Get conversation details for university member (protected)
  app.get("/api/universidad/conversations/:id", requireUniversityMember, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const user = req.user;

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid conversation ID" });
      }

      const member = await storage.getUniversityMemberByEmail(user.email);
      if (!member) {
        return res.status(404).json({ message: "University member not found" });
      }

      const conversation = await storage.getConversation(id);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      // Ensure conversation belongs to member's university
      if (conversation.universityId !== member.universityId) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(conversation);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });

  // Send message as university member (protected)
  app.post("/api/universidad/conversations/:id/messages", requireUniversityMember, async (req: any, res: Response) => {
    try {
      const conversationId = parseInt(req.params.id);
      const user = req.user;

      if (isNaN(conversationId)) {
        return res.status(400).json({ message: "Invalid conversation ID" });
      }

      const member = await storage.getUniversityMemberByEmail(user.email);
      if (!member) {
        return res.status(404).json({ message: "University member not found" });
      }

      const conversation = await storage.getConversation(conversationId);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      // Ensure conversation belongs to member's university
      if (conversation.universityId !== member.universityId) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Add university member as participant if not already
      const participants = await storage.getConversationParticipants(conversationId);
      const memberParticipant = participants.find((p) => p.userId === member.id.toString());

      if (!memberParticipant) {
        await storage.addParticipant({
          conversationId,
          userId: member.id.toString(),
          role: "university_member",
        });
      }

      const validatedData = insertMessageSchema.parse({
        conversationId,
        senderId: member.id.toString(),
        senderRole: "university_member",
        body: req.body.body,
        attachments: req.body.attachments,
      });

      const message = await storage.createMessage(validatedData);

      // Update conversation's last message timestamp
      await storage.updateConversationLastMessage(conversationId);

      // Create notification for student
      await storage.createNotification({
        userId: conversation.studentId,
        type: "new_message",
        payload: {
          conversationId,
          messageId: message.id,
          senderName: member.firstName || member.email,
        },
      });

      res.status(201).json(message);
    } catch (error: any) {
      console.error("Error sending message:", error);
      res.status(400).json({ message: error.message || "Failed to send message" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
