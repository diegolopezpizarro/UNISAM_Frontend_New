# UNISAM - University Matching Platform

## Overview

UNISAM is a web application designed to help Spanish students (ages 16-21) discover their ideal university through a personalized matching system. The platform combines a comprehensive compatibility test with detailed university and degree program information, making the university selection process simple, transparent, and anxiety-free.

**Core Purpose**: Maximize student engagement through an 8-minute compatibility test that provides personalized university recommendations with match percentages, while offering exploration tools for universities, degree programs, and educational content.

**Target Audience**: Young adults (16-21 years) in Spain preparing for university decisions.

**North Star Metric**: Maximize clicks and completions of the compatibility test from the Hero section.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack Query (React Query) for server state
- **UI Framework**: Tailwind CSS with shadcn/ui component library
- **Component Strategy**: Primarily server-rendered with client components only where interactivity is required

**Design System**:
- **Inspiration**: Apple's clarity and restraint combined with North Face's aspirational energy
- **Theme**: Automatic dark mode detection with manual override capability
- **Typography**: System font stack for optimal performance
- **Accessibility**: WCAG AA compliance (4.5:1 contrast ratios, keyboard navigation, focus states)
- **Color Palette**: Light mode default with muted backgrounds, primary blue accent (#2D6AE3), semantic colors for success/warning/error

**Key UI Patterns**:
- Sticky CTA button (desktop: top-right, mobile: bottom bar) for persistent test access
- Progress bar for multi-step test flow
- Match percentage badges with color coding (green >75%, blue >50%, muted <50%)
- Card-based layouts for universities, degrees, and blog posts
- Gallery lightbox for university images
- Chatbot modal with mock API endpoint

### Backend Architecture

**Server**: Express.js with TypeScript
- **Development**: Vite middleware mode with HMR
- **Production**: Static file serving with API routes
- **Session Management**: Not yet implemented (placeholder in storage interface)

**API Design**:
- RESTful endpoints prefixed with `/api`
- Request/response logging middleware
- JSON body parsing with raw body capture for webhooks

**Current State**: Minimal backend with in-memory storage interface. All data (universities, degrees, blog posts) uses static JSON for MVP phase.

### Data Storage

**ORM**: Drizzle ORM configured for PostgreSQL
- **Schema Location**: `shared/schema.ts`
- **Migration Strategy**: Push-based migrations via `drizzle-kit push`
- **Current Schema**: Basic user table with UUID primary keys

**Storage Interface**:
- Abstract `IStorage` interface for CRUD operations
- `MemStorage` implementation for development (in-memory)
- Designed for easy swap to database-backed storage

**Rationale**: Simple in-memory storage for MVP allows rapid iteration without database setup. The storage interface abstraction enables seamless migration to persistent storage when needed.

### Key Features & Pages

**Core User Flows**:
1. **Home** (`/`) - Hero section with primary CTA, benefits, testimonials, KPIs, blog preview
2. **Test** (`/test`) - Multi-step compatibility quiz (7 steps) with progress tracking
3. **Results** (`/resultados`) - Prioritized university list with match percentages, comparison drawer, save functionality
4. **Universities** (`/universidades`) - Browsable catalog with filters (city, type, modality, extras)
5. **University Detail** (`/universidad/:slug`) - Comprehensive information, image gallery, reviews, related degrees
6. **Degrees** (`/grados`) - Degree program catalog with filters
7. **Degree Detail** (`/grado/:slug`) - Program details, career opportunities, admission requirements
8. **Blog** (`/blog`) - Educational content with category filtering
9. **Blog Post** (`/blog/:slug`) - Article pages with related content

**Supporting Pages**:
- Methodology (`/metodologia`) - Explains matching algorithm
- About (`/sobre-unisam`) - Company story and values
- Support (`/soporte`) - FAQ accordion with chatbot integration
- Account (`/cuenta`) - Login/register tabs (not yet functional)
- Legal pages (privacy, terms, cookies)

**Interactive Components**:
- **CTASticky**: Persistent call-to-action button optimized for desktop and mobile
- **Chatbot**: Mock conversational interface with button trigger and modal
- **CompareDrawer**: Side panel for comparing up to 3 options
- **FiltersBar**: Filterable tags with mobile sheet interface
- **Gallery**: Image grid with lightbox navigation

### Design Rationale

**Why React + Vite over Next.js**: The original brief requested Next.js 14, but this implementation uses Vite + React for:
- Simpler development workflow in Replit
- Faster HMR and build times for MVP
- Lower complexity for small team
- Easier integration with Express backend

**Why Wouter over React Router**: Lightweight alternative (1.3KB vs 11KB) with identical API for basic routing needs.

**Why shadcn/ui**: Provides copy-paste React components built on Radix UI primitives, allowing full customization while maintaining accessibility standards.

**Why In-Memory Storage for MVP**: Enables rapid prototyping without database provisioning. The storage interface abstraction means switching to PostgreSQL requires only implementing the interface, not refactoring business logic.

## External Dependencies

### Third-Party UI Libraries
- **Radix UI**: Unstyled, accessible component primitives (dialogs, dropdowns, accordions, etc.)
- **shadcn/ui**: Pre-styled Radix components following Tailwind conventions
- **lucide-react**: Icon library (consistent with minimal design aesthetic)
- **Embla Carousel**: Lightweight carousel for image galleries

### Database & ORM
- **Drizzle ORM**: Type-safe PostgreSQL ORM with schema-first approach
- **Drizzle Zod**: Schema validation integration
- **@neondatabase/serverless**: PostgreSQL driver for serverless environments (configured but not actively used in MVP)

### Development Tools
- **TypeScript**: Type safety across frontend and backend
- **Vite**: Build tool and dev server
- **esbuild**: Fast JavaScript bundler for production builds
- **Replit plugins**: Runtime error overlay, cartographer, dev banner (development only)

### Styling & Utilities
- **Tailwind CSS**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant styling
- **clsx + tailwind-merge**: Conditional className composition
- **date-fns**: Date manipulation and formatting

### State Management
- **TanStack Query**: Server state management with caching and optimistic updates
- **Wouter**: Client-side routing

### Forms & Validation
- **React Hook Form**: Performant form state management
- **@hookform/resolvers**: Validation resolver for Zod schemas
- **Zod**: Schema validation

### Future Integrations (Configured but Not Implemented)
- **Session Management**: `connect-pg-simple` for PostgreSQL session store
- **Authentication**: User schema exists but no auth flow implemented
- **Chatbot API**: Mock endpoint at `/api/chat` ready for AI integration
- **Analytics**: Structure ready for tracking test completions and CTR metrics