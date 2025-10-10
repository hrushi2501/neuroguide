# FinGuide - Neurodivergent-First Fintech Application

## Overview

FinGuide is a neurodivergent-first fintech web application designed to help users manage their finances with cognitive-adaptive UI, AI-powered budgeting, and task management tools. The application prioritizes accessibility for users with ADHD, dyslexia, and anxiety through customizable interfaces, stress-adaptive features, and an emergency "panic mode" for moments of overwhelm.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Updates (October 2025)

### Latest Enhancements (October 10, 2025)
- **INTERACTIVE NEURODIVERGENT ASSESSMENT**: Completely redesigned onboarding quiz with 12 comprehensive questions
  - A/B/C/D multiple choice format for intuitive selection
  - Questions cover reading habits, task execution, sensory processing, emotional regulation, and time management
  - Smart scoring system: A → ADHD traits, B → Dyslexia traits, C → Anxiety traits, D → Neurotypical
  - Adaptive settings automatically configured based on dominant profile
  - Clean, accessible radio button-style UI with visual feedback and progress tracking
- **ENHANCED CALM MODE TRANSITION**: Beautiful 1.4-second animated transition effect
  - Translucent radial gradient overlay (teal/lavender for calm mode, subtle gray for normal mode)
  - Animated mode indicator text that scales and fades elegantly
  - Respects prefers-reduced-motion accessibility preference
  - Pointer-events-none overlay ensures no interaction blocking
- **SECURITY IMPROVEMENTS**: Fixed authentication data persistence and cross-account data leakage
  - Profile data and emergency contacts now properly saved to localStorage after signup/login
  - Emergency contacts always cleared/overwritten when switching users (prevents stale data)
  - All authentication errors use generic messages to prevent user enumeration

### Latest UI/UX Enhancements (October 9, 2025)
- **NEW CALM COLOR PALETTE**: Implemented soothing color scheme with teal, lavender, and sage tones
  - Light mode: Soft aqua-teal (185 40% 42%), gentle lavender (250 25% 88%), sage green accents (155 22% 88%)
  - Dark mode: Luminous teal (185 45% 52%), muted lavender (250 20% 28%), deep backgrounds (200 18% 10%)
  - All colors carefully calibrated for WCAG contrast in both themes
- **SMOOTH CALM MODE TRANSITIONS**: Added animated transitions using Framer Motion and CSS
  - 500ms smooth fade/scale animations when toggling calm mode
  - CSS transitions on all interactive elements (buttons, cards, backgrounds)
  - Respects prefers-reduced-motion for accessibility
- **QUIZ-DRIVEN CALM MODE**: Onboarding quiz now determines initial calm mode setting
  - Anxiety profile → starts in calm mode for reduced stress
  - ADHD profile → normal mode with reduced motion
  - Dyslexia profile → normal mode with dyslexic font
- **RESPONSIVE DESIGN IMPROVEMENTS**: Enhanced mobile/tablet/desktop experience
  - Navigation: Icon-only on mobile (<768px), full labels on desktop
  - Responsive padding: px-4 on mobile, px-6 on larger screens
  - Fluid typography using clamp() for smooth scaling across devices
  - Mobile-optimized grids and flexbox layouts across all pages
- **UI/UX UNIFORMITY**: Consistent spacing, transitions, and component usage throughout app

### Bug Fixes
- **FIXED**: Onboarding error - Transaction date validation now accepts both Date objects and ISO strings using z.coerce.date()
- **FIXED**: apiRequest parameter order corrected (url, method, data)
- **FIXED**: Auth system now uses consistent user IDs across all endpoints
- **FIXED**: All LSP errors resolved, code compiles without errors

### New Features
- Created comprehensive database schema (db/schema.sql) with PostgreSQL support and RLS policies
- Added database migration helper (server/db.ts) with session GUC support for encryption
- Implemented in-memory storage as default (database optional)
- Added comprehensive README.md with local setup instructions for running from downloaded ZIP
- All end-to-end tests passing successfully

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript using Vite as the build tool

**Routing**: Client-side routing implemented with Wouter (lightweight alternative to React Router)

**UI Component System**: Custom accessibility-first design system built on Radix UI primitives and styled with Tailwind CSS. Components follow the "New York" style from shadcn/ui with extensive customization for neurodivergent users.

**Design Philosophy**: Material Design-inspired but heavily customized to reduce cognitive load through:
- Low-saturation color palette (20-45% saturation) to minimize visual overwhelm
- Muted color scheme with specific HSL values for light/dark modes
- Three UI modes: Default, Simplify (stress-adaptive), and Visual
- Font customization including dyslexic-friendly options (OpenDyslexic)
- Adjustable font sizes and motion preferences

**State Management**: 
- React Query (TanStack Query) for server state management
- React Context for auth, theme, and accessibility settings
- Local state with useState/useEffect for component-level logic

**Key Features**:
- Dashboard with modular card-based layout (Finance Summary, Tasks, AI Assistant, Community Feed)
- Real-time transaction categorization with visual heatmaps
- Budget forecasting with chart visualizations (using Recharts)
- Panic button with emergency overlay for crisis situations
- AI chatbot widget with stress detection capabilities
- Accessibility settings modal for personalized experience

### Backend Architecture

**Runtime**: Node.js with Express.js framework

**Language**: TypeScript with ES modules

**API Design**: RESTful API with JSON responses

**Key Endpoints**:
- `/api/profile` - User profile management
- `/api/transactions` - Financial transaction CRUD
- `/api/tasks` - Task management with recurrence support
- `/api/emergency-contacts` - Emergency contact management
- `/api/chat` - AI assistant conversation endpoint
- `/api/community` - Social feed posts
- `/api/panic-events` - Panic button event logging

**Development Features**:
- Vite middleware integration for HMR in development
- Custom logging middleware for API request tracking
- Error handling middleware with structured error responses

**AI Integration**: Google Gemini API for conversational AI assistant with context-aware financial advice and stress detection

### Data Storage

**Database**: PostgreSQL (configured for Neon serverless)

**ORM**: Drizzle ORM with type-safe schema definitions

**Schema Design**:
- `profiles` - User profiles with spending patterns and neurodivergent preferences
- `settings` - Accessibility preferences (font, theme, motion, density)
- `transactions` - Financial transactions with AI-powered categorization
- `tasks` - Task management with status tracking and recurrence
- `emergency_contacts` - Emergency contact information for panic mode
- `panic_events` - Logging of panic button usage
- `community_posts` - Anonymous social feed posts
- `categories` - Transaction categorization system

**Storage Strategy**: Currently using in-memory storage implementation (`MemoryStorage` class) as a development placeholder. The interface (`IStorage`) is designed for easy swapping to database implementation.

**Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)

### Authentication Architecture

**Current Implementation**: Simple localStorage-based authentication for MVP
- User object stored in browser local storage
- AuthContext provides login/logout functionality
- User ID generation using timestamps

**Production Design**: Architecture prepared for Supabase Auth integration with:
- Email/password authentication
- Google OAuth support
- Session-based authentication with secure cookies

### Design System

**Component Library**: Custom components built on Radix UI primitives

**Styling Strategy**:
- Tailwind CSS with extensive custom configuration
- CSS custom properties for theme values
- HSL color system for adaptive theming
- Elevation system using subtle overlays (`elevate-1`, `elevate-2`)
- Border system with opacity-based outlines

**Accessibility Features**:
- ARIA labels and semantic HTML
- Keyboard navigation support
- Screen reader optimizations
- Reduced motion support
- High contrast mode compatibility

**Responsive Design**: Mobile-first approach with breakpoint-based adaptations

## External Dependencies

### Third-Party Services

**AI Service**: Google Generative AI (Gemini)
- Used for conversational AI assistant
- Financial advice and budget recommendations
- Stress detection in user messages
- Transaction categorization assistance

**Database**: PostgreSQL via Neon Serverless
- Configured through `DATABASE_URL` environment variable
- WebSocket support for serverless environment
- Connection pooling with @neondatabase/serverless

### Key NPM Packages

**Frontend**:
- `@tanstack/react-query` - Server state management
- `wouter` - Lightweight routing
- `@radix-ui/*` - Accessible UI primitives (20+ components)
- `recharts` - Data visualization for charts
- `react-hook-form` + `@hookform/resolvers` - Form management
- `zod` - Schema validation
- `date-fns` - Date manipulation
- `class-variance-authority` - Component variant management
- `tailwindcss` - Utility-first CSS framework

**Backend**:
- `express` - Web framework
- `drizzle-orm` - Type-safe ORM
- `@google/generative-ai` - Gemini AI SDK
- `connect-pg-simple` - PostgreSQL session store
- `ws` - WebSocket client for Neon

**Development**:
- `vite` - Build tool and dev server
- `tsx` - TypeScript execution
- `esbuild` - Production bundling
- `@replit/*` packages - Replit-specific development tools

### Configuration Files

- `components.json` - shadcn/ui configuration with custom paths
- `tailwind.config.ts` - Tailwind customization with neurodivergent-first design tokens
- `drizzle.config.ts` - Database migration configuration
- `vite.config.ts` - Build and dev server configuration with path aliases
- `tsconfig.json` - TypeScript compiler options with path mapping

### Environment Variables Required

- `DATABASE_URL` - PostgreSQL connection string
- `GEMINI_API_KEY` - Google Gemini API key (optional, for AI features)
- `NODE_ENV` - Environment mode (development/production)