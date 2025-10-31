# UNISAM - University Matching Platform

## Overview

UNISAM is a web application designed to help Spanish students (ages 16-21) discover their ideal university through a personalized matching system. The platform combines a comprehensive compatibility test with detailed university and degree program information, making the university selection process simple, transparent, and anxiety-free.

**Core Purpose**: Maximize student engagement through an 8-minute compatibility test that provides personalized university recommendations with match percentages, while offering exploration tools for universities, degree programs, and educational content.

**Target Audience**: Young adults (16-21 years) in Spain preparing for university decisions.

**North Star Metric**: Maximize clicks and completions of the compatibility test from the Hero section.

## Recent Changes (October 31, 2025)

**Homepage Redesign - 4-Beat Storytelling Narrative**

Completed comprehensive homepage restructure implementing conversion-optimized narrative flow:

**1. System Enhancements:**
- Created CSS token system (`--color-cta`, `--color-accent`, `--spacing-section`, typography tokens)
- Implemented smooth scroll behavior (`html { scroll-behavior: smooth }`)
- Added section anchors (#problema, #solucion, #confianza, #resultado)

**2. New Components Created:**
- `ButtonPrimary`: Primary CTA button with min-h-48px, AA-compliant focus states (ring-2 ring-offset-2)
- `CardResult`: University result card with match %, badges, GraduationCap icon fallback (no emoji)
- `StepItem`: Step component for "Cómo funciona" with lucide icons + ultra-brief text (≤6 words)
- `ProgressBarDemo`: Custom animated progress bar (replaced Radix Progress to fix React hook errors)

**3. 4-Beat Narrative Structure (35-45s total experience):**
- **Beat 1 - Problema (0-6s)**: Visual difuminado + "Demasiadas opciones, miedo a equivocarte" → Emotional hook
- **Beat 2 - Solución (6-18s)**: Interactive test demo with ProgressBarDemo (8 steps), sample question with radio buttons → Product demonstration
- **Beat 3 - Confianza (18-26s)**: Social proof "+12.000 estudiantes confían en UNISAM" + ultra-brief testimonial → Trust building
- **Beat 4 - Resultado + CTA (26-40s)**: 3 mock CardResult with % match, Pre-CTA "¿Listo para tu match?", final CTA with micro-benefit "Resultados en <2 min" → Value visualization + conversion

**4. Accessibility & UX:**
- Typography scale: body 18-20px, H1 44-56px, H2 30-32px
- All interactive elements have `data-testid` attributes
- Focus states with ≥4.5:1 contrast ratio (AA compliant)
- Sticky CTA (CTASticky) rendered globally in App.tsx

**Testing Results:**
- E2E test passed: All 4 beats functional, navigation to /test works, results page verified
- Minor gap: Some controls lack ARIA attributes (aria-checked/aria-pressed) but have visual selection states
- No runtime errors or crashes

---

**Hero Section Optimization - Neuromarketing & Visual Impact (October 31, 2025)**

Applied conversion optimization techniques based on neuromarketing principles:

**1. Datos actualizados con cifras de impacto:**
- Subtítulo cambiado de "150+ universidades, 500+ grados" a **"Más de 1000 centros universitarios y 6000 grados en España"**
- Font-size: 20px con color #374151 (gris neutro para equilibrio visual)
- Letter-spacing: 0.2px, line-height: 1.4 para óptima legibilidad

**2. Botón CTA principal "Descubre tu universidad" potenciado:**
- Tamaño: 22px texto, padding 24px vertical × 32px horizontal
- Border-radius: 12px (rounded-xl)
- Color: #2563EB (azul vibrante) con sombra elevada (0px 4px 12px rgba(37, 99, 235, 0.4))
- Estados interactivos:
  - **Hover**: #1E40AF (más oscuro), scale(1.04), sombra más intensa
  - **Active**: scale(0.98) para sensación táctil
  - **Focus**: outline 3px solid #93C5FD (AA compliant)
- **Animación de entrada**: fadeInBounce (0.8s, delay 0.3s) - fade-in + bounce sutil
- Transición suave: 0.3s para color, sombra y transform

**3. Logo con birrete universitario:**
- Icono `GraduationCap` de lucide-react integrado al lado izquierdo de "UNISAM"
- Tamaño: h-5 w-5, stroke-width 2.5 para visibilidad
- Gap: 1.5 para espaciado limpio
- Diseño profesional y coherente con identidad de marca

**4. Jerarquía visual optimizada (regla de las 3 miradas):**
- Badge "El dilema de cada estudiante" → mb-8
- H1 título principal → mb-10
- Subtítulo con cifras actualizadas → mb-12
- **Botón CTA** (elemento dominante, primer foco visual)
- Espaciado vertical generoso: 32-48px entre bloques

**5. Accesibilidad mejorada:**
- CTA alcanzable con teclado (Tab navigation index 13)
- Focus outline visible con contraste AA
- Estructura DOM simplificada (Link directo, sin button anidado)
- Sin errores de consola o warnings de React

**Testing E2E Results:**
- ✅ CTA visualmente dominante y primero en captar atención
- ✅ Navegación con teclado funcional (Tab alcanza CTA)
- ✅ Animaciones sutiles y profesionales (no exageradas)
- ✅ Estados hover/active/focus todos funcionando
- ✅ Navegación a /test exitosa
- ✅ Logo con birrete integrado profesionalmente
- ✅ Sin errores de consola

---

**Refinamiento de Branding - Logo y Badge (October 31, 2025)**

Optimización de identidad visual para mayor profesionalismo y coherencia:

**1. Logo UNISAM rediseñado:**
- **Birrete SVG minimalista** sobre la "U":
  - SVG custom con currentColor (adaptación automática light/dark)
  - Tamaño: w-4 h-4 (~0.85em del texto)
  - Posición: absolute sobre esquina superior izquierda de "U"
  - Rotación: -7° para dinamismo visual
  - strokeWidth: 2.5 para claridad óptima
- **Tipografía premium**:
  - text-2xl font-extrabold (upgrade desde xl/bold)
  - tracking-tight para aspecto más refinado
  - "U" destacada en color primario (azul)
  - Resto en foreground para coherencia
- Mantiene hover-elevate para feedback interactivo

**2. Badge del hero refinado:**
- **Eliminado**: badge rojo alarmista (bg-destructive/10)
- **Nuevo diseño elegante**:
  - bg-primary/5 con border-primary/10 (azul suave)
  - Punto animado (animate-pulse) como indicador de actividad
  - shadow-sm backdrop-blur-sm para profundidad sutil
  - Texto: "El dilema universitario" (más conciso)
  - font-semibold text-sm tracking-wide
  - Sin icono AlertCircle (reducción de alarma visual)

**3. Impacto:**
- Paleta coherente 100% azul (eliminación de rojo)
- Mayor profesionalismo y confianza educativa
- Adaptación perfecta a light/dark mode
- Branding más memorable y reconocible

---

**Optimización Final de UX y Branding (October 31, 2025)**

Ajustes finales para mejorar experiencia y comunicación:

**1. Logo con birrete optimizado:**
- **Birrete separado de la U**: Movido fuera de la letra como elemento independiente
- **Posición**: A la izquierda del texto, con gap-2 para separación limpia
- **Tamaño prominente**: w-10 h-10 (el doble del tamaño inicial para mayor visibilidad)
- **Rotación eliminada**: Birrete recto para mayor profesionalismo
- Mantiene currentColor para adaptación light/dark
- Diseño equilibrado: prominente pero profesional

**2. Badge hero más potente:**
- Cambiado de "El dilema universitario" a **"Tu futuro universitario empieza aquí"**
- Mensaje más positivo y orientado a acción
- Mantiene punto animado y diseño elegante
- Mayor impacto emocional sin romper ecosistema visual

**3. Armonización de tiempos (2 min → menos de 7 min):**
Actualizadas todas las referencias de tiempo en toda la aplicación:
- Hero.tsx: "Encuentra tu universidad ideal en menos de 7 minutos"
- Home.tsx badge: "Tu camino claro en menos de 7 minutos"
- Demo test: "Tiempo estimado: menos de 7 minutos"
- StepItem: "Menos de 7 minutos"
- CTA final: "Resultados personalizados en menos de 7 minutos"
- Micro-beneficio: "menos de 7 minutos"

**Resultado:**
- Experiencia de usuario más clara y honesta
- Branding más profesional con birrete prominente pero equilibrado
- Mensajes más potentes sin perder coherencia visual

---

**Refactorización Completa del HERO - UX/UI Neuromarketing (October 31, 2025)**

Aplicados requerimientos de experto senior en UX/UI Gen-Z, neuromarketing educativo y accesibilidad:

**1. Acento cálido coral/naranja:**
- Nuevo color agregado: `--color-warm-accent: 16 90% 58%` (coral/naranja)
- Uso estratégico en subrayado de énfasis en "menos de 7 minutos"
- Gradiente sutil `from-transparent via-coral to-transparent` bajo frase clave
- Mantiene paleta azul principal, añade calidez emocional

**2. CTA Hero con micro-interacciones avanzadas:**
- **Hover optimizado:**
  - Scale 1.02 con transición suave 200ms
  - Sombra suave: `0_6px_18px_rgba(37,99,235,0.4)`
  - Flecha desliza +6px a la derecha (`.cta-arrow` con transform)
- **Pulse automático cada 6s:**
  - Animación `ctaPulseReduced` (0.9 → 1.02) atrae atención periódica
  - Respeta `@media (prefers-reduced-motion)` para accesibilidad
  - Solo activo si usuario no tiene preferencia de movimiento reducido
- **Especificaciones exactas del botón:**
  - Texto: 22px (text-[22px])
  - Padding: 24px horizontal × 32px vertical (px-10 py-4)
  - Bordes redondeados: rounded-xl (12px)
  - Color bg: `bg-primary` (#2563EB)
  - Shadow elevado con hover smooth
  - Focus states AA-compliant: ring-4 con primary/50

**3. Logo con birrete integrado en la "U":**
- **Posicionamiento:**
  - Birrete SVG posicionado absolute en esquina superior derecha de "U"
  - Clase `.logo-birrete` con w-4 h-4
  - Posición: `-top-1 -right-1` respecto a "U"
- **Animación al hover:**
  - Rotación +10° en 150ms ease-out
  - Transform origin: center
  - Activado por hover en `.logo-container`
  - Micro-interacción sutil y profesional

**4. Eliminación CTA duplicado en header:**
- **Antes:** Botón "Hacer Test" con estilo Button completo
- **Ahora:** Link simple "Hacer test" con estilo text link
- Clases: `text-sm font-medium text-muted-foreground hover:text-foreground`
- Reduce competencia visual, enfoca atención en CTA hero
- Mantiene funcionalidad pero con menor prominencia

**5. Mejoras adicionales al Hero:**
- Subtítulo enriquecido: "Test gratuito con resultados personalizados **basados en tu personalidad**"
- Mayor énfasis en personalización (key selling point)
- Estructura visual mejorada con subrayado coral en call-to-action

**Animaciones CSS implementadas:**
```css
@keyframes ctaPulseReduced {
  0%, 100% { transform: scale(0.9); }
  50% { transform: scale(1.02); }
}

@keyframes birreteRotate {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(10deg); }
}
```

**Resultado final:**
- Hero más convincente con neuromarketing aplicado
- Micro-interacciones que guían la atención sin molestar
- Branding distintivo con birrete integrado sutilmente
- Accesibilidad respetada (prefers-reduced-motion)
- Paleta expandida con acento cálido para énfasis estratégico
- Jerarquía visual clara: CTA hero prominente > header link discreto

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
- **CTASticky**: Persistent call-to-action button optimized for desktop and mobile (rendered globally in App.tsx)
- **ButtonPrimary**: Custom primary button with AA-compliant focus states and min-h-48px
- **CardResult**: University match result card with percentage badge, location/cost badges, and icon fallback
- **StepItem**: Step indicator component for process flows with icon + title + brief description
- **ProgressBarDemo**: Custom animated progress bar for test demo (replaced Radix to avoid hook errors)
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