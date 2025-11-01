import type { RequestHandler } from "express";

// Middleware to ensure user is authenticated as a student
export const requireStudent: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated() || !user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // Students use Replit Auth (OAuth) - they have user.claims but no role field
  // University members have user.role field set to 'university_admin' or 'university_agent'
  const isReplitAuthUser = !!user.claims;
  const isUniversityMember = user.role === "university_admin" || user.role === "university_agent";
  
  if (!isReplitAuthUser || isUniversityMember) {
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

// Middleware to ensure user is authenticated as an admin
export const requireAdmin: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated() || !user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // Admins have role 'admin'
  if (user.role !== "admin") {
    return res.status(403).json({ message: "Forbidden: Administrator access required" });
  }

  next();
};
