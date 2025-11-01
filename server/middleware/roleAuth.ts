import type { RequestHandler } from "express";

// Middleware to ensure user is authenticated as a student
export const requireStudent: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated() || !user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // Students use Replit Auth (OAuth), so they'll have a role of 'student' (default)
  if (user.role !== "student") {
    return res.status(403).json({ message: "Forbidden: Student access required" });
  }

  next();
};

// Middleware to ensure user is authenticated as a university member
export const requireUniversityMember: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated() || !user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // University members have role 'university_admin' or 'university_agent'
  if (user.role !== "university_admin" && user.role !== "university_agent") {
    return res.status(403).json({ message: "Forbidden: University member access required" });
  }

  next();
};

// Middleware to ensure user is authenticated (any role)
export const requireAuth: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated() || !user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  next();
};
