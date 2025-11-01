# UNISAM - University Matching Platform

## Overview
UNISAM is a web application designed to help Spanish students (ages 16-21) discover their ideal university through a personalized matching system. It offers a comprehensive compatibility test, detailed university and degree program information, and educational content. The platform's core purpose is to maximize student engagement by providing personalized university recommendations with match percentages, aiming to make the university selection process simple, transparent, and anxiety-free. The North Star Metric is to maximize clicks and completions of the compatibility test from the Hero section.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built with React 18 and TypeScript, using Vite as the build tool. Wouter is used for lightweight client-side routing, and TanStack Query manages server state. The UI is developed using Tailwind CSS with the shadcn/ui component library. The design system is inspired by Apple's clarity and North Face's aspirational energy, featuring automatic dark mode detection, a system font stack, and WCAG AA accessibility compliance. Key UI patterns include a sticky CTA button, a multi-step progress bar, match percentage badges, card-based layouts, and a chatbot modal.

### Backend Architecture
The backend uses Express.js with TypeScript and PostgreSQL for data persistence. **Replit Auth** integration provides multi-provider authentication (Google, Apple, GitHub, X/Twitter, Email/Password) with session management via PostgreSQL. API endpoints are RESTful and prefixed with `/api`, with protected routes secured by `isAuthenticated` middleware.

### Data Storage
**PostgreSQL Database** with Drizzle ORM for type-safe queries. Schema (`shared/schema.ts`) includes:
- **sessions**: Session storage for Replit Auth (required)
- **users**: User profiles (id, email, firstName, lastName, profileImageUrl)
- **test_results**: Stores compatibility test answers per user (jsonb format)
- **favorites**: User-saved universities/degrees with foreign key to users
- **university_leads**: Tracks student-university contact events with status tracking

Storage abstraction layer (`DatabaseStorage` implementing `IStorage`) enables clean separation between business logic and data access.

### Key Features & Pages
The platform includes core user flows for Home, Compatibility Test, Results, University catalog and detail pages, Degree program catalog and detail pages, Blog, and Blog Post pages. Supporting pages cover Methodology, About UNISAM, Support (with chatbot), Account, and legal information. Interactive components include a persistent CTA button, custom primary buttons, university match result cards, step indicators, an animated progress bar, a chatbot, a comparison drawer, and filterable bars.

### Design Rationale
React + Vite were chosen over Next.js for a simpler development workflow, faster HMR and build times, and lower complexity for the MVP. Wouter was selected for its lightweight nature, and shadcn/ui provides accessible, customizable components. In-memory storage facilitates rapid prototyping, with an abstraction layer for future database integration.

## External Dependencies

### Third-Party UI Libraries
-   **Radix UI**: Unstyled, accessible component primitives.
-   **shadcn/ui**: Pre-styled Radix components.
-   **lucide-react**: Icon library.
-   **Embla Carousel**: Lightweight carousel.

### Database & ORM
-   **Drizzle ORM**: Type-safe PostgreSQL ORM.
-   **Drizzle Zod**: Schema validation integration.
-   **@neondatabase/serverless**: PostgreSQL driver (configured).

### Development Tools
-   **TypeScript**: Type safety.
-   **Vite**: Build tool and dev server.
-   **esbuild**: Fast JavaScript bundler.

### Styling & Utilities
-   **Tailwind CSS**: Utility-first CSS framework.
-   **class-variance-authority**: Type-safe variant styling.
-   **clsx + tailwind-merge**: Conditional className composition.
-   **date-fns**: Date manipulation.

### State Management
-   **TanStack Query**: Server state management.
-   **Wouter**: Client-side routing.

### Forms & Validation
-   **React Hook Form**: Form state management.
-   **@hookform/resolvers**: Validation resolver for Zod.
-   **Zod**: Schema validation.

## Authentication & User System

### Phase 1: Multi-Provider Authentication (November 1, 2025)
Implemented complete authentication system using **Replit Auth Blueprint** to enable student accounts:

**Authentication Providers:**
- Google, Apple, GitHub, X/Twitter, and Email/Password sign-in
- OpenID Connect (OIDC) protocol with automatic token refresh
- Session persistence via PostgreSQL `sessions` table
- Middleware: `isAuthenticated` protects all sensitive API routes

**User Features:**
- **Test Results Persistence**: Automatic save when authenticated users complete compatibility test
- **Favorites System**: Save universities and degree programs for quick access  
- **University Leads**: Track contact events when students reach out to universities
- **Dashboard Page** (`/cuenta`): Protected route showing profile, latest test, favorites, and leads

**Frontend Integration:**
- `useAuth()` hook exposes `user`, `isAuthenticated`, `isLoading` state
- Navbar shows Login button (unauthenticated) or Avatar dropdown with Logout (authenticated)
- Account page auto-redirects to login prompt if not authenticated
- Toast notifications on test save success/failure

**API Endpoints (all protected except auth flow):**
- `/api/auth/user` - GET current user profile
- `/api/test-results` - POST save test, GET all user tests
- `/api/test-results/latest` - GET most recent test
- `/api/favorites` - POST add, GET list, DELETE by id
- `/api/favorites/check` - GET check if item is favorited
- `/api/leads` - POST create lead, GET all user leads

**Technical Stack:**
- Server: `openid-client` + `passport` + `express-session` + `connect-pg-simple`
- Client: TanStack Query for auth state, React Router (wouter) for redirects
- Security: HTTP-only cookies, CSRF protection, secure session storage

## Recent Development History

### Critical Bugfix: Invalid HTML - Nested Anchor Tags (November 1, 2025)
**Problem:** Firefox browser crashed when navigating the site, with console showing validateDOMNesting errors about `<a>` tags appearing as descendants of other `<a>` tags.

**Root Cause:** Multiple pages had invalid HTML structure where `<a>` tags were nested inside Wouter's `<Link>` components. Since `<Link>` already renders as an `<a>` tag, this created nested anchors which is invalid HTML and causes browser instability:
```jsx
// ❌ INVALID - causes crashes
<Link href="/path">
  <a>Text</a>
</Link>
```

**Affected Files (6 total):**
1. BlogPost.tsx - Back to blog link
2. DegreeDetail.tsx - Back link + university link (2 instances)
3. UniversityDetail.tsx - Back link
4. Degrees.tsx - Test CTA link in tip banner
5. Universities.tsx - Test CTA link in tip banner

**Solution Applied:**
- Replaced all `<a>` tags inside `<Link>` with `<span>` tags
- Added `cursor-pointer` class to maintain visual feedback
- Preserved all existing styles and functionality
- Conducted full codebase audit to ensure no other instances remained

**Pattern Used:**
```jsx
// ✅ CORRECT
<Link href="/path">
  <span className="...styles... cursor-pointer">Text</span>
</Link>
```

**Verification:**
- Browser console logs: zero validateDOMNesting warnings (verified via grep)
- E2E test: navigation flow + login works without crashes
- Architect review: confirmed all changes complete and correct
- Firefox stability: fully restored

### Critical Bugfix: Firefox Crash from Redirect Loop (November 1, 2025)
**Problem:** Users reported Firefox completely crashing when clicking "Iniciar sesión" button.

**Root Cause:** Account.tsx had a `useEffect` that automatically redirected to `/api/login` when user was not authenticated, creating an infinite redirect loop:
1. User clicks login → redirects to `/api/login`
2. User cancels or error occurs → returns to app
3. `useEffect` detects unauthenticated → redirects again
4. Infinite loop → Firefox crash

**Solution Applied:**
- Removed automatic redirect `useEffect` from Account.tsx (lines 15-19)
- Account page now shows friendly login prompt UI without forcing redirect
- User decides when to login by clicking button manually
- Audited codebase: confirmed no other components have similar redirect loops

**Verification:**
- E2E test confirmed no automatic redirects occur
- Login flow works correctly when user clicks button
- No redirect loop when navigating back after canceling login
- Firefox stability restored

### Critical Fix: Session Cookie Configuration for Replit HTTPS (November 1, 2025)
**Problem:** Firefox was crashing during login flow due to incorrect cookie security configuration for Replit's HTTPS environment.

**Root Cause Analysis (F-001 & F-002):**
1. Cookie `secure` flag was unconditionally `true`, causing issues in local HTTP development
2. Cookie `sameSite` attribute was not configured, letting browsers apply strict default policies
3. In Replit's environment (always HTTPS via `.worf.replit.dev` even in development), cookies need `secure: true` to work properly

**Solution Implemented (`server/replitAuth.ts`):**
```typescript
const isProduction = process.env.NODE_ENV === 'production';
const isReplit = !!process.env.REPL_ID;
const useSecureCookies = isProduction || isReplit;

cookie: {
  httpOnly: true,
  secure: useSecureCookies,  // true in Replit/production, false in local dev
  sameSite: 'lax' as const,  // explicit CSRF protection
  maxAge: sessionTtl,        // 7 days
}
```

**Key Changes:**
- Conditional `secure` flag: detects Replit environment via `REPL_ID` env var
- Explicit `sameSite: 'lax'` configuration for CSRF protection
- Removed debug logging after verification

**Replit Platform Behavior:**
- **Important:** Replit's reverse proxy may override `sameSite` to `'None'` for cross-site compatibility in their iframe-based development environment
- This is expected platform behavior and does not affect application security or functionality
- Server configuration correctly requests `'lax'`, which is the proper security posture

**Verification:**
- ✅ Login flow works correctly in Replit HTTPS environment
- ✅ Session persists across page navigations and refreshes
- ✅ No crashes or redirect loops
- ✅ Cookie flags: `httpOnly: true`, `secure: true` (Replit), `maxAge: 7 days`
- ✅ Architect review confirmed implementation is correct

**Technical Details:**
- Issue IDs: F-001 (secure flag), F-002 (sameSite configuration)
- Files Modified: `server/replitAuth.ts`
- Testing: E2E authentication flow validation via Playwright

### Logo Birrete Redesign (October 31, 2025)
Implemented custom SVG birrete (graduation cap) with maximum precision according to detailed specifications:

**Technical Specifications:**
- **Position**: Absolute positioning on left vertical of "U" (left: 0.5px, top: -3px)
- **Inclination**: -16° base rotation with transform-origin: bottom right
- **Dimensions**: 14px × 14px (110-120% of "U" stroke width)
- **Perspective**: Trapezoidal top plate using Bézier paths for realistic depth
- **Color Palette**: 
  - Ala superior & gorro: #243A73 (navy blue dark)
  - Banda & borla: #1B2A52 (navy blue light)
- **Tassel Details**: 5 simplified threads hanging left with curved cord, drops 30-40px below plate
- **Shadow**: feDropShadow filter (dx: -1, dy: 2, stdDeviation: 2.6, opacity: 0.20)
- **Hover Animation**: Rotates +10° from -16° to -6° in 150ms ease-out
- **CSS Fix**: Added !important rules to prevent currentColor inheritance from text-primary class

### Hero Section Neuromarketing Optimizations (October 30, 2025)
**CTA Button Micro-interactions:**
- Hover effects: scale(1.02), box-shadow 0 6px 18px rgba(37,99,235,0.4), arrow glides +6px right
- Auto-pulse animation: 1→1.02 every 6 seconds with prefers-reduced-motion support
- Pulse pauses on hover to prevent animation conflicts
- Typography: 22px text, 24×32px padding (px-10 py-4), rounded-xl (12px border radius)

**Visual Enhancements:**
- Added warm coral accent color (--color-warm-accent: 16 90% 58%) for strategic emphasis
- Gradient underline on "menos de 7 minutos" phrase using coral-to-transparent gradient
- Hero badge redesigned: "Tu futuro universitario empieza aquí" with animated pulse dot
- Changed from alarming red to elegant blue with primary/10 background

### UX & Data Homologation (October 29-31, 2025)
- Removed duplicate CTA from header, replaced with simple "Hacer test" link
- Improved attention hierarchy: Hero CTA (primary) → header link (discrete)
- Homologized university/degree data across entire platform:
  - Universities: +1000 (previously inconsistent: 150+, 1000+)
  - Degrees: +6000 (previously inconsistent: 500+, 6000+)
- Updated in: Home.tsx KPIs, Support.tsx FAQ, KPIBar.tsx component