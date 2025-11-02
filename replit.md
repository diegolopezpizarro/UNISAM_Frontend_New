# UNISAM - University Matching Platform

## Overview
UNISAM is a web application designed to help Spanish students (16-21) find their ideal university through a personalized matching system. It provides a compatibility test, detailed university/degree information, educational content, and a bidirectional messaging system connecting students with universities. The platform aims to simplify the university selection process, reduce anxiety, and maximize student engagement by offering personalized recommendations with match percentages. The primary goal is to maximize compatibility test completions from the Hero section.

## Recent Updates (Nov 2, 2025)
- **Hard Delete Functionality with Password Re-verification**: Implemented secure permanent deletion for universities and users
  - Backend: POST /api/admin/verify-password endpoint validates admin password using argon2 before allowing destructive operations
  - Backend: DELETE /api/admin/universities/:id and DELETE /api/admin/users/:id endpoints for permanent deletion (requireAdmin protected)
  - Storage: hardDeleteUniversity() and hardDeleteUser() methods that permanently remove records from database (no soft delete)
  - Frontend: DeleteConfirmationDialog component requires admin to re-enter password "Lagasca 56" before confirming deletion
  - Frontend: "Borrar" buttons in Universities and Users tables trigger confirmation dialog with password verification
  - Security: Double verification pattern - admin must be logged in AND re-enter password to delete
  - UX: Clear warning messages that deletion is permanent and irreversible
  - E2E tested: Verified delete dialogs open/close, password verification works, cancel functionality preserves data
- **Expandable User Rows with Detailed Analytics**: Implemented collapsible user details view in admin dashboard
  - Backend: GET /api/admin/users/:id/details endpoint returns comprehensive user information
  - Storage: getUserDetails() method with LEFT JOINs to fetch university/degree names for favorites and conversations
  - Frontend: ChevronDown/ChevronUp toggle button in first column of Users table
  - Frontend: Expanded row shows four sections:
    - User information (email, name)
    - University recommendations from test results (with match percentages)
    - Favorites (saved universities/degrees with names)
    - Conversations (with which universities)
  - State management: expandedUserId tracks which row is expanded, enabled guard prevents unnecessary API calls
  - UX: Clean collapsible UI with loading states and muted background for expanded section
  - E2E tested: Verified row expansion/collapse, data fetching, and display of all detail sections
- **User Analytics Feature**: Implemented comprehensive student analytics dashboard for administrators
  - Backend: Added `getAllUsersWithStatus()` method in storage layer that calculates user funnel status
  - Funnel stages: registered (no test) → tested (no favorites) → favorites (no contact) → active (contacted universities)
  - Backend API: Protected endpoint GET `/api/admin/users` returns all students with computed metrics
  - Frontend: New "Usuarios" tab in AdminDashboard with sortable table showing email, status badges, test count, favorites count, conversations count, and registration date
  - Status badges: Color-coded (green=active, blue=favorites, yellow=tested, grey=registered) using CheckCircle/XCircle icons
  - Data aggregation: Queries testResults, favorites, and conversations tables to compute engagement metrics
  - E2E tested: Verified admin can view user analytics with proper authentication and data display
  - Known optimization: N+1 query pattern (3 queries per user) - acceptable for current scale, can optimize with JOINs when user volume grows
- **University Authentication Fix**: Fixed university login session detection by invalidating TanStack Query cache after successful login/register
  - UniversityLogin.tsx now calls `queryClient.invalidateQueries(['/api/auth/user'])` after successful authentication
  - This ensures useAuth() hook immediately detects the new session and updates Navbar
- **Role-Based Navigation**: Implemented role-based visibility in Navbar to differentiate student vs university/admin navigation
  - University/admin users (role: admin, university_admin, university_agent) see only: Inicio, Blog, Metodología, Sobre, Panel de Control
  - Student users see all navigation including: Test, Explora dropdown, Hacer test CTA button
  - Applied to both desktop and mobile navigation menus
- **LSP Error Fixes**: Removed duplicate `name` props in UniversityLogin.tsx form inputs that were being overwritten by `{...field}` spread
- **Test CTA Hiding for University/Admin Roles**: Implemented comprehensive role-based hiding of all test-related CTAs
  - Hidden CTAs: "Descubre tu universidad", "Comenzar test", "Hacer el test ahora", "Comenzar ahora"
  - Modified components: Home.tsx (3 CTAs), Hero.tsx, CTASticky.tsx (desktop + mobile), About.tsx, Methodology.tsx
  - AdminLoginButton hidden for universidad/admin roles with proper React Hooks ordering (all hooks before early return)
  - Pattern: `isStudent = !user?.role || (user.role !== "admin" && user.role !== "university_admin" && user.role !== "university_agent")`
  - E2E test verified: Universidad users (admin@ucm.es) see no test CTAs on any page

## Recent Updates (Nov 1, 2025)
- **Data Persistence System**: Implemented complete persistence for test results, favorites, and university recommendations
- **University Matching Algorithm**: Created `calculateUniversityMatches()` in server/routes.ts that ranks universities based on student test answers (interests, location, budget, etc.)
- **API Endpoints**: Added GET `/api/test-results/latest` with university recommendations, POST/GET `/api/favorites` for saving universities
- **Results Page Enhancement**: Results.tsx now loads real test data from API instead of hardcoded examples, with functional "Save to Favorites" button
- **Account Page Dashboard**: Enhanced Account.tsx with test history section, favorites list with university links, and "View all results" capability
- **AuthDialog Implementation**: Created unified authentication interface that appears when clicking "Iniciar sesión" with 3 clear options: Register (students), Login (students), University Access
- **Routing Fix**: Moved `/universidad/:slug` route after specific university routes to prevent routing conflicts
- **Authentication Fix**: Updated passport serialization to handle both Replit Auth and university email/password sessions
- **Participant Access**: University members can now access conversations from their university without being explicitly added as participants
- **API Endpoint Separation**: ConversationList component now accepts configurable endpoint (students use `/api/conversations`, universities use `/api/universidad/conversations`)
- **Administrator System**: Implemented complete admin authentication and invitation code management system
  - Created `admins` and `invitation_codes` database tables
  - Admin authentication with username "Unisam2025" and password "Lagasca 56" using argon2 hashing
  - AdminLoginButton: floating button in bottom-right corner for admin access
  - AdminDashboard: management interface with tabs for invitation codes, universities, courses, blog, and content
  - Invitation code system: admin creates codes linked to specific university names
  - University registration security: requires valid invitation code AND exact university name match
  - Passport serialization updated to support admins, university members, and Replit Auth users
  - Middleware `requireAdmin` protects admin-only routes
  - API endpoints: POST /api/admin/login, POST /api/admin/invitation-codes, GET /api/admin/invitation-codes
- **Test Data**: Created seed user `admin@ucm.es` (password: SecurePassword123!) for E2E testing
- **Complete CMS System (Nov 1, 2025)**: Implemented comprehensive Content Management System
  - **Database Schema**: Created 6 new tables (blog_posts, degrees, content_pages, media_assets, audit_log, tags) and expanded university_profiles with CMS fields (SEO metadata, JSONB arrays, status workflow, publishAt scheduling)
  - **Storage Layer**: 24 CRUD functions in server/storage.ts for managing blog posts, degrees, content pages, and universities with filtering, pagination, search, and soft-delete capabilities
  - **Backend APIs**: 28 RESTful endpoints - 14 admin-protected endpoints (POST/GET/PATCH/DELETE for each entity) and 14 public read-only endpoints (only published content)
  - **AdminDashboard**: Full-featured admin panel at /admin with 4 tabs:
    - Universities: Manage university profiles with complete metadata (name, slug, type, descriptions, campuses JSONB, costs JSONB, scholarships JSONB, accreditations array, languages array, images array, SEO fields, status, publishAt)
    - Degrees: Manage degree programs with university FK, arrays for accreditations/images/tags, academic details (branch, modality, campus, duration, ECTS, price, requirements, outcomes, syllabus URL)
    - Blog: Manage blog posts with MDX body content (20-row textarea), tags array, cover image, category, canonical URL, publishedAt timestamp
    - Content: Manage static content pages (methodology, about, hero) with MDX bodies, hero images, CTA fields (text/link), SEO metadata
  - **Frontend Integration**: Connected 8 public pages (Universities, UniversityDetail, Degrees, DegreeDetail, Blog, BlogPost, Methodology, About) to database APIs using TanStack Query
  - **Critical Fixes**:
    - Fixed queryKeys to use URL interpolation (e.g., `/api/universities/${slug}`) instead of array format to work with default fetcher
    - Modified isAuthenticated middleware to support admin sessions without OAuth tokens (admin/university_admin/university_agent now bypass OAuth token checks)
    - Added null-checking in UniversityCard for optional fields (modalities, languages) to prevent runtime crashes
  - **Status Workflow**: All entities support draft → published → archived lifecycle with publishAt scheduling
  - **Data Tracking**: createdBy/updatedBy fields track content authors, soft-delete preserves data
  - **Validation**: Zod schemas validate all form inputs and API payloads
  - **User Experience**: React Hook Form, loading states, error handling, success toasts, badge status indicators
  - **Test Coverage**: E2E tests validated complete flow: admin login → create university → publish → verify in public frontend

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
The frontend is built with React 18, TypeScript, and Vite. It uses Wouter for routing, TanStack Query for server state management, and Tailwind CSS with shadcn/ui for the UI. The design emphasizes clarity and aspirational energy, including automatic dark mode, a system font stack, and WCAG AA accessibility. Key UI patterns include a sticky CTA, multi-step progress bar, match percentage badges, card layouts, and a chatbot modal.

### Backend
The backend uses Express.js with TypeScript and PostgreSQL. It integrates **Replit Auth** for multi-provider authentication (Google, Apple, GitHub, X/Twitter, Email/Password) and session management. API endpoints are RESTful, prefixed with `/api`, and protected by `isAuthenticated` middleware.

### Data Storage
A PostgreSQL database with Drizzle ORM stores application data. Key tables include `sessions` (for Replit Auth), `users`, `test_results`, `favorites`, `university_leads`, `conversations`, `conversation_participants`, `messages`, `message_reads`, `notifications`, `university_profiles`, and `university_members`. A `DatabaseStorage` abstraction layer separates business logic from data access.

### Key Features
The platform offers core user flows for compatibility testing, results viewing, university and degree catalogs, a blog, account management, and a comprehensive messaging system. The messaging system allows students to contact universities and university staff to manage leads via a CRM dashboard. It features a dual authentication system supporting both student (Replit Auth) and university (email/password) accounts, with robust authorization guards and notification capabilities.

### Design Rationale
React and Vite were chosen for their development simplicity and performance. Wouter provides lightweight routing, and shadcn/ui offers accessible, customizable components. In-memory storage with an abstraction layer supports rapid prototyping.

## External Dependencies

### Third-Party UI Libraries
-   **Radix UI**: Accessible component primitives.
-   **shadcn/ui**: Pre-styled Radix components.
-   **lucide-react**: Icon library.
-   **Embla Carousel**: Lightweight carousel.

### Database & ORM
-   **Drizzle ORM**: Type-safe PostgreSQL ORM.
-   **Drizzle Zod**: Schema validation.
-   **@neondatabase/serverless**: PostgreSQL driver.

### Development Tools
-   **TypeScript**: Type safety.
-   **Vite**: Build tool and dev server.
-   **esbuild**: Fast JavaScript bundler.

### Styling & Utilities
-   **Tailwind CSS**: Utility-first CSS framework.
-   **class-variance-authority**: Type-safe variant styling.
-   **clsx + tailwind-merge**: Conditional className composition.
-   **date-fns**: Date manipulation.

### State Management & Routing
-   **TanStack Query**: Server state management.
-   **Wouter**: Client-side routing.

### Forms & Validation
-   **React Hook Form**: Form state management.
-   **@hookform/resolvers**: Validation resolver for Zod.
-   **Zod**: Schema validation.

### Authentication (Backend)
-   **openid-client**: OIDC protocol implementation.
-   **passport**: Authentication middleware.
-   **express-session**: Session management.
-   **connect-pg-simple**: PostgreSQL session store.
-   **argon2**: Password hashing for university staff.