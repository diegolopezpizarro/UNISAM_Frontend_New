# UNISAM Design Guidelines

## Design Approach

**Inspiration**: Apple's clarity and restraint combined with North Face's aspirational, exploration-focused energy. This creates a minimal yet inspiring aesthetic that speaks to ambitious young adults (16-21) in Spain without being juvenile.

**Core Principle**: Clear pathways with aspirational moments. Every interaction should feel effortless while inspiring confidence in major life decisions.

## Typography System

**Font Stack**: System fonts for optimal performance
```
Primary: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', sans-serif
```

**Type Scale**:
- Hero H1: text-5xl md:text-6xl lg:text-7xl (bold/extrabold)
- Section H2: text-3xl md:text-4xl lg:text-5xl (bold)
- Card/Component H3: text-xl md:text-2xl (semibold)
- Body Large: text-lg (regular)
- Body: text-base (regular)
- Small/Meta: text-sm (regular/medium)
- Microcopy: text-xs (medium)

**Hierarchy Rules**:
- Headlines: Bold, generous letter-spacing (-0.02em for large sizes)
- Body: Comfortable line-height (1.6-1.7)
- CTAs: Medium weight, tight letter-spacing
- Microcopys (anti-anxiety text): Slightly muted color, smaller size, gentle tone

## Color Palette

**Light Mode**:
- Text Primary: #0F0F10
- Text Secondary: #6A6B6E
- Background: #FFFFFF
- Background Alt: #F7F7F8
- Accent/CTA: #2D6AE3
- Success: #16A34A
- Warning: #EAB308
- Error: #DC2626

**Dark Mode**: Automatic system detection with inverted tokens using Tailwind's `dark:` variants

**Usage**:
- Primary CTAs use accent blue with high contrast
- Success for match percentages and positive indicators
- Secondary text for supporting information, metadata
- Backgrounds alternate between pure white and subtle gray for depth

## Layout & Spacing System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24
- Tight spacing: p-2, gap-2
- Standard spacing: p-4, gap-4, m-4
- Generous spacing: p-8, gap-8
- Section spacing: py-12 md:py-16 lg:py-24

**Container Strategy**:
- Page containers: max-w-7xl mx-auto px-4 md:px-6 lg:px-8
- Content containers: max-w-6xl
- Text content: max-w-prose (for blog posts)
- Full-bleed sections: w-full with inner containers

**Grid Systems**:
- Desktop: 3-4 columns for cards (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Tablet: 2 columns max
- Mobile: Single column stack

## Component Design Patterns

### Navigation (Navbar)
- Sticky header with subtle backdrop blur
- Logo left, navigation center, account/CTA right
- Dropdown for "Explora" (Universities, Degrees) with smooth expansion
- Mobile: Hamburger menu with slide-in drawer
- Height: h-16 md:h-20

### Hero Section (Home)
- Full viewport height (min-h-screen) with vertical centering
- Large headline with supporting subtext below
- Dual CTAs: Primary "Descubre tu Universidad" + Secondary "Explorar universidades"
- Optional: Subtle gradient overlay or abstract geometric shapes in background
- Visual breathing room with py-20 md:py-32

### Cards (University/Degree/Post)
- Clean white cards with subtle shadow (shadow-sm hover:shadow-md)
- Rounded corners: rounded-xl md:rounded-2xl
- Image aspect ratio: aspect-video for covers
- Content padding: p-4 md:p-6
- Hover state: Slight lift (transform scale) + shadow increase
- Internal spacing: gap-3 md:gap-4

### Match Badge
- Large, prominent percentage display (text-4xl md:text-5xl font-bold)
- Circular or pill-shaped container
- Accent color for high matches (>75%), muted for lower
- Positioned prominently on result cards

### Filters Bar
- Horizontal scrolling chip layout on mobile
- Multi-row grid on desktop (grid-cols-2 md:grid-cols-4 lg:grid-cols-6)
- Active state: Accent background with white text
- Inactive: Subtle border, hover state with background tint
- Filter chips: rounded-full px-4 py-2

### CTASticky (Mobile)
- Fixed bottom bar: fixed bottom-0 inset-x-0
- Backdrop blur with semi-transparent background
- Primary CTA button centered with full width option
- Safe area padding: pb-safe
- Shadow above: shadow-lg

### Testimonial Cards
- Quotation marks or subtle decoration
- User avatar (circular, size-12 md:size-16)
- Name + City metadata below quote
- Star rating visual
- Padding: p-6 md:p-8

### Gallery
- Grid layout with varying sizes for visual interest
- First image larger: aspect-square or aspect-video
- Remaining images: grid-cols-2 gap-2
- Lightbox interaction on click
- Lazy loading for performance

### Progress Bar (Test)
- Full-width sticky top bar
- Segments showing question blocks (5-7 segments)
- Filled state in accent color, unfilled in gray
- Height: h-2, rounded-full
- Smooth transitions between states

### Chatbot Interface
- Floating action button: fixed bottom-6 right-6
- Size: size-14, rounded-full, shadow-lg
- Icon: lucide-react message-circle
- Modal: max-w-md, rounded-2xl, shadow-2xl
- Chat bubbles: User (right, accent bg), Bot (left, gray bg)
- Input field at bottom with send button

### Compare Drawer
- Slide-in from right: fixed right-0 top-0 h-full
- Width: w-96 max-w-full
- Shows up to 3 selected items
- Side-by-side comparison table
- Close button and backdrop overlay

## Page-Specific Patterns

### Home Page
1. Hero (full viewport)
2. How It Works (3 steps, icon + text)
3. Benefits (3 cards in grid)
4. Social Proof (KPI bar + 2-3 testimonials)
5. Blog Teaser (3 featured posts)
6. Methodology Teaser with CTA
7. Final CTA section

### Test Page (/test)
- Progress bar at top
- One question block visible at a time
- Question types: Chips (multi-select), sliders, radio groups
- Anti-anxiety microcopy below questions
- "Next" button bottom-right, "Back" button bottom-left
- Step indicators: "Paso 3 de 7"

### Results Page (/resultados)
- Hero with global match percentage (large MatchBadge)
- Subtitle with encouraging message
- Action buttons: Compare, Save, Share, Chat with AI
- Top 5 results as detailed cards with individual match %
- Each card shows: Logo, Name, Location, Price, Match %, Key features
- CTA: "Ver ficha completa" per card

### University/Degree Detail Pages
- Compact hero with title + key chips
- Gallery section (2x2 grid or carousel)
- Key data in structured grid (2-column on desktop)
- Sections: Overview, Admission Requirements, Costs & Aid, Campus Life, Student Reviews
- Sticky sidebar on desktop with CTA and quick facts
- Reviews with star ratings and location metadata

### Blog Listing
- Featured post (large card) + grid of recent posts
- Category filters as chips
- Post cards: Cover image + category badge + title + excerpt + read time
- Pagination or infinite scroll

### Blog Post
- Wide cover image at top
- Article max-width: max-w-3xl
- Table of contents sticky on desktop
- Inline CTAs every 2-3 sections
- Related posts at bottom
- Reading progress indicator at top

## Accessibility & Interactions

- Focus states: Prominent outline (ring-2 ring-accent ring-offset-2)
- Keyboard navigation: Full support for all interactive elements
- Skip to content link
- ARIA labels for icon-only buttons
- Contrast ratios meet WCAG AA (4.5:1 minimum)
- Touch targets: min-h-12 for mobile interactive elements

## Animations (Minimal)

Use sparingly for impact:
- Page transitions: Subtle fade-in (duration-200)
- Card hovers: Scale + shadow (transition-all duration-300)
- Modal/drawer entrance: Slide + fade
- Progress bar: Smooth width transitions
- **No** distracting scroll-triggered animations
- **No** autoplay carousels without user control

## Images

**Hero Section**: Use a compelling lifestyle image showing diverse young students in modern university settings (collaboration, campus environment, or achievement moments). Image should be optimistic and aspirational but authentic.

**University Cards**: Campus exterior or iconic building shots

**Degree Cards**: Subject-relevant imagery (lab equipment for sciences, design tools for creative fields, etc.)

**Blog Posts**: Relevant featured images matching article topic

**About Page**: Team photos if available, or mission-focused lifestyle imagery

All images use next/image with lazy loading, aspect-ratio containers, and optimized sizes.

## Responsive Breakpoints

- Mobile: base (< 640px)
- Tablet: md (>= 768px)
- Desktop: lg (>= 1024px)
- Wide: xl (>= 1280px)

**Mobile-First Priority**: Test pages feel complete and functional on mobile before expanding to larger screens.