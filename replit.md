# UNISAM - University Matching Platform

## Overview
UNISAM is a web application designed to help Spanish students (16-21) find their ideal university through a personalized matching system. It provides a compatibility test, detailed university/degree information, educational content, and a bidirectional messaging system connecting students with universities. The platform aims to simplify the university selection process, reduce anxiety, and maximize student engagement by offering personalized recommendations with match percentages. The primary goal is to maximize compatibility test completions from the Hero section, ultimately maximizing student-university connections.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
The frontend is built with React 18, TypeScript, and Vite. It uses Wouter for routing, TanStack Query for server state management, and Tailwind CSS with shadcn/ui for the UI. The design emphasizes clarity and aspirational energy, including automatic dark mode, a system font stack, and WCAG AA accessibility. Key UI patterns include a sticky CTA, multi-step progress bar, match percentage badges, card layouts, and a chatbot modal. The frontend integrates with backend APIs for test results, university recommendations, favorites, and a comprehensive Content Management System (CMS). Role-based navigation and CTA visibility are implemented to differentiate student, university, and admin experiences.

### Backend
The backend uses Express.js with TypeScript and PostgreSQL. It integrates **Replit Auth** for multi-provider student authentication and a separate email/password system for university and admin users. Authentication includes session management and robust authorization guards (`isAuthenticated`, `requireAdmin`). API endpoints are RESTful, prefixed with `/api`, and handle core functionalities like test result persistence, university matching, favorites management, messaging, and full CRUD operations for the CMS. Admin functionalities include user analytics, invitation code management, and secure hard deletion with password re-verification. Google Sheets integration allows exporting test results.

### Data Storage
A PostgreSQL database with Drizzle ORM stores all application data. Key tables manage user profiles, authentication sessions, test results, university favorites, communication leads, conversations, messages, notifications, and comprehensive CMS content (university profiles, degrees, blog posts, static content pages, media assets, audit logs, tags). A `DatabaseStorage` abstraction layer separates business logic from data access.

### Key Features
The platform offers:
- A personalized 17-step compatibility test with localStorage caching for anonymous users and automatic synchronization upon authentication.
- Detailed university and degree catalogs.
- A blog and static content pages managed via a CMS.
- Account management with test history and favorites.
- A bidirectional messaging system between students and universities.
- A comprehensive admin dashboard for user analytics, content management, and system administration.
- Role-based access control for students, university staff, and administrators.
- Integration for exporting data to Google Sheets with all 15 test question columns.

### System Design Choices
- **Authentication**: Dual system with Replit Auth for students and email/password for university/admin roles, supporting secure session management and role-based access.
- **Compatibility Test**: 17-step test (intro + 15 questions + closing) with localStorage caching allowing anonymous completion. Upon authentication, the `useSyncTestResults` hook automatically syncs cached answers to the backend. localStorage is cleared after successful sync/save to prevent duplicate submissions.
- **CMS**: Full-featured content management for universities, degrees, blog posts, and static pages, including status workflows (draft, published, archived), scheduling, and robust CRUD operations.
- **Data Persistence**: Complete persistence for all user and CMS data, including test results with flexible JSONB storage for 15 answer fields, favorites, and comprehensive university details.
- **User Analytics**: Admin dashboard provides detailed user funnel tracking (registered, tested, favorites, active).
- **Google Sheets Export**: Exports test results with 15 question-specific columns (areas de interés, vida universitaria, ubicación, tipo de ciudad, apertura cultural, intercambio, valores, actividades extras, estilo de trabajo, notas, certificaciones, becas, trabajo durante estudios, clima, presupuesto).
- **Security**: Argon2 hashing for passwords, password re-verification for critical admin actions, Zod schemas for validation, and soft-delete capabilities for CMS entities.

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
-   **argon2**: Password hashing.

### Other Integrations
-   **Google Sheets API**: For data export functionality.

## Deployment Strategy

### Dual-Environment Support

The application is designed to run seamlessly in two environments:

1. **Replit Development** (Default)
   - Uses Replit's built-in PostgreSQL database
   - Automatic DATABASE_URL configuration
   - Replit Auth with auto-configured OIDC
   - Ideal for development and testing

2. **AWS Production** (When configured)
   - AWS RDS PostgreSQL for scalable data storage
   - AWS ECS Fargate for containerized deployment
   - Auto-detects AWS credentials (AWS_RDS_USER, AWS_RDS_PASSWORD)
   - Application Load Balancer for high availability

### Configuration System

The application uses environment variables for all configuration:
- **Database**: Automatically uses AWS RDS when `AWS_RDS_*` variables are set, otherwise falls back to Replit DATABASE_URL
- **Authentication**: Works with both Replit Auth (development) and custom domains (production)
- **Sessions**: PostgreSQL-backed sessions work in both environments
- **Secrets**: All sensitive data managed via environment variables

See `.env.example` for complete list of required variables.

### Database Architecture

**Dual Table System:**
- `users`: UUID-based table for Replit Auth compatibility
- `UserStatic`: INT auto-incremental table matching AWS RDS/ERD structure

Both tables are populated automatically during authentication to support future migrations.

### Deployment Files

- **Dockerfile**: Multi-stage build optimized for AWS ECS
- **docker-compose.yml**: Local testing environment mimicking AWS setup
- **.dockerignore**: Optimized Docker build context
- **DEPLOYMENT.md**: Complete step-by-step AWS deployment guide
- **AWS_SETUP.md**: Quick checklist for AWS configuration

### Migration Tools

Located in `scripts/`:
- **export-db.ts**: Exports Replit database to SQL dump
- **import-db.ts**: Imports SQL dump into AWS RDS
- Usage: See DEPLOYMENT.md for complete migration workflow

### AWS Architecture

```
CloudFront CDN → ALB → ECS Fargate (UNISAM App) → RDS PostgreSQL
```

**Estimated Monthly Cost:** $90-120 for 2,500 users
- RDS PostgreSQL (db.t4g.micro): $25-30
- ECS Fargate (2 tasks): $30-40
- Application Load Balancer: $20-25
- Data Transfer & CloudWatch: $15-25

### Next Steps for AWS Deployment

1. Configure AWS RDS instance (see AWS_SETUP.md)
2. Build and push Docker image to ECR
3. Create ECS cluster and task definition
4. Configure Security Groups and networking
5. Migrate database schema and data
6. Configure DNS and HTTPS
7. Monitor with CloudWatch

For complete instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md) and [AWS_SETUP.md](./AWS_SETUP.md).