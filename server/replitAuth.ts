// Replit Auth integration - supports Google, Apple, GitHub, X/Twitter, Email/Password
import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const isProduction = process.env.NODE_ENV === 'production';
  // Replit always serves over HTTPS (even in dev), so we need secure cookies
  const isReplit = !!process.env.REPL_ID;
  const useSecureCookies = isProduction || isReplit;
  
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: useSecureCookies,
      sameSite: 'lax' as const,
      maxAge: sessionTtl,
    },
  });
}

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUser(claims: any) {
  // Keep existing users table for Replit Auth compatibility
  await storage.upsertUser({
    id: claims["sub"],
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"],
  });

  // Also save to UserStatic table (AWS RDS structure)
  if (claims["email"]) {
    try {
      const existingUser = await storage.getUserStaticByEmail(claims["email"]);
      
      if (!existingUser) {
        // Create new user in UserStatic
        await storage.createUserStatic({
          Email: claims["email"],
          Name: claims["first_name"] || "",
          Surname: claims["last_name"] || "",
          DateOfBirth: null,
          Nationality: null,
          Gender: null,
          Password: null, // No password for OAuth users
        });
        console.log(`✅ Created new user in UserStatic: ${claims["email"]}`);
      }
    } catch (error) {
      console.error("Error upserting UserStatic:", error);
      // Don't throw - allow login to continue even if UserStatic fails
    }
  }
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };

  // Keep track of registered strategies
  const registeredStrategies = new Set<string>();

  // Helper function to ensure strategy exists for a domain
  const ensureStrategy = (domain: string) => {
    const strategyName = `replitauth:${domain}`;
    if (!registeredStrategies.has(strategyName)) {
      const strategy = new Strategy(
        {
          name: strategyName,
          config,
          scope: "openid email profile offline_access",
          callbackURL: `https://${domain}/api/callback`,
        },
        verify
      );
      passport.use(strategy);
      registeredStrategies.add(strategyName);
    }
  };

  // Serialize user for session storage
  // Handles Replit Auth users, university members, and admins
  passport.serializeUser((user: any, cb) => {
    // Admin users have role === 'admin'
    if (user.role === 'admin') {
      return cb(null, {
        type: 'admin',
        id: user.id,
        username: user.username,
        email: user.email,
      });
    }
    // University members have universityProfileId
    if (user.universityProfileId) {
      return cb(null, {
        type: 'university',
        id: user.id,
        email: user.email,
      });
    }
    // Replit Auth users have claims
    return cb(null, { type: 'replit', data: user });
  });

  // Deserialize user from session
  passport.deserializeUser(async (serialized: any, cb) => {
    try {
      // Replit Auth user - return as-is
      if (serialized.type === 'replit') {
        return cb(null, serialized.data);
      }

      // Admin user - return session data
      if (serialized.type === 'admin') {
        return cb(null, {
          id: serialized.id,
          username: serialized.username,
          email: serialized.email,
          role: 'admin',
        });
      }

      // University member - fetch from database
      if (serialized.type === 'university') {
        const member = await storage.getUniversityMemberByEmail(serialized.email);
        
        if (!member) {
          return cb(new Error('University member not found'));
        }

        const userForSession = {
          id: member.id.toString(),
          email: member.email,
          firstName: member.firstName,
          lastName: member.lastName,
          role: member.role === "admin" ? "university_admin" : "university_agent",
          universityProfileId: member.universityId,
        };

        return cb(null, userForSession);
      }

      // Unknown type
      return cb(new Error('Unknown user type'));
    } catch (error) {
      return cb(error);
    }
  });

  app.get("/api/login", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/",
      failureRedirect: "/api/login",
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID!,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
        }).href
      );
    });
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // Admin users and university members don't have OAuth tokens
  // They only need to be authenticated via passport session
  if (user.role === 'admin' || user.role === 'university_admin' || user.role === 'university_agent') {
    return next();
  }

  // For Replit Auth users, check OAuth token expiration
  if (!user.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    return next();
  }

  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};
