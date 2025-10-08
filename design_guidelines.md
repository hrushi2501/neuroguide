# FinGuide Design Guidelines
**Neurodivergent-First Fintech Web Application**

## Design Approach: Custom Accessibility-First System

**Philosophy**: Based on Material Design principles but heavily customized for neurodivergent users (ADHD, dyslexia, anxiety). Prioritizes cognitive clarity, reduced sensory load, and adaptive simplification over visual flourish.

**Core Principles**:
- Predictable, consistent patterns throughout
- Minimal cognitive load with clear visual hierarchy
- Stress-adaptive interface that simplifies dynamically
- Multi-sensory accessibility (visual, cognitive, motor)

---

## Color Palette

### Light Mode (Default Calm Theme)
- **Primary**: 210 25% 45% (Muted blue - calming, professional)
- **Background**: 210 20% 98% (Soft cool white)
- **Surface**: 0 0% 100% (Pure white cards)
- **Text Primary**: 210 15% 20% (Soft black for reduced eye strain)
- **Text Secondary**: 210 10% 45% (Medium gray)
- **Success**: 145 40% 45% (Muted green - budget on track)
- **Warning**: 35 45% 50% (Amber - attention needed)
- **Error**: 355 45% 50% (Soft red - overspending)

### Dark Mode (Evening-Friendly)
- **Primary**: 210 30% 60% (Lighter muted blue)
- **Background**: 215 20% 12% (Deep charcoal blue)
- **Surface**: 215 15% 18% (Elevated dark cards)
- **Text Primary**: 210 15% 90% (Soft white)
- **Text Secondary**: 210 10% 65% (Light gray)
- Maintain same hue relationships for Success/Warning/Error with adjusted lightness

### Panic Mode Overlay
- Background: 200 15% 25% (Deep calming blue-gray with 95% opacity)
- Accent: 180 20% 70% (Soft aqua for emergency contacts)

**Design Note**: No vibrant or saturated accent colors. All colors maintain low saturation (20-45%) to reduce visual overwhelm. Avoid high-contrast borders; use subtle shadows instead.

---

## Typography

### Font Families
1. **Default (System)**: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
2. **Larger Option**: `'Inter', sans-serif` (same but +2px base size)
3. **Dyslexic Mode**: `'OpenDyslexic', 'Comic Sans MS', sans-serif` (load via Google Fonts or local)

### Type Scale
- **Heading 1 (Dashboard Title)**: 2rem (32px) / font-semibold / tracking-tight
- **Heading 2 (Card Headers)**: 1.5rem (24px) / font-semibold
- **Heading 3 (Section Labels)**: 1.125rem (18px) / font-medium
- **Body (Default)**: 1rem (16px) / font-normal / leading-relaxed (1.75)
- **Small (Metadata)**: 0.875rem (14px) / font-normal
- **Button Text**: 1rem / font-medium / tracking-wide

**Adaptive Sizing**: 
- Small: 0.875x scale
- Medium: 1x (base)
- Large: 1.125x
- XL: 1.25x

---

## Layout System

### Spacing Primitives (Tailwind Units)
Consistent spacing with **4, 8, 12, 16, 24** units (use p-4, m-8, gap-12, etc.)

**Dashboard Grid Structure**:
- Container: `max-w-7xl mx-auto px-8`
- Grid: `grid grid-cols-1 lg:grid-cols-3 gap-6` (3×2 on desktop, stacked on mobile)
- Card Padding: `p-6` (Comfortable) / `p-4` (Compact) / `p-8` (Spacious)
- Vertical Rhythm: Section spacing `mb-12` between major areas

**One-Screen Dashboard Layout**:
```
Header (h-16) + Navigation (h-14) = 30% viewport
Main Grid (3×2 cards) = 60% viewport  
Footer/Status Bar (h-12) = 10% viewport
```

---

## Component Library

### Navigation
- **Header**: Logo (left) + App title (center) + Profile icon + Settings (right)
- **Tab Bar**: Horizontal pills with subtle underline for active state, small icons for visual cueing (💰📅🤖📈)
- **Accessibility**: Full keyboard navigation, skip links, clear focus indicators (3px outline in primary color)

### Cards (Dashboard Modules)
- Rounded corners: `rounded-xl` (12px)
- Shadow: Subtle elevation `shadow-md` in light mode, `border border-white/10` in dark mode
- **Finance Summary**: Balance (large), mini trend chart, 1 smart tip
- **Task Overview**: Today's tasks (max 5 visible), progress bar
- **AI Assistant**: Chat bubble icon + last message preview
- **Panic Button**: Distinct styling - soft red background, large touch target (min 60px)

### Forms & Inputs
- Input fields: `rounded-lg` border with focus ring in primary color
- Labels: Always above input, medium weight, adequate contrast
- Error states: Soft red border + icon + descriptive text below
- Transaction form: Merchant, Amount, Category dropdown, Optional notes
- Dark mode: Input backgrounds slightly elevated from surface

### Buttons
- **Primary**: Filled with primary color, white text, `rounded-lg px-6 py-3`
- **Secondary**: Outline style with primary border, `rounded-lg px-6 py-3`
- **Panic Button**: Large, soft red background `bg-error/20`, red text, positioned bottom-right corner, `w-14 h-14 rounded-full` floating
- Touch targets: Minimum 44px height for mobile accessibility

### Data Visualization
- **Spending Heatmap**: Monthly calendar grid, color-coded cells (green=under budget, amber=close, red=over)
- **Category Pie Chart**: Muted color palette, percentage labels, legend on right
- Use libraries: Chart.js or Recharts with custom theme matching app colors

### Modals & Overlays
- **Settings Panel**: Slide-in from right, frosted glass backdrop `backdrop-blur-lg bg-surface/95`
- **Panic Overlay**: Full-screen takeover, centered emergency contacts card, optional calming audio toggle
- Escape key closes all modals, focus trap within modal

### Chatbot Widget
- **Collapsed**: Floating bubble bottom-right, `w-14 h-14 rounded-full`, primary color with chat icon
- **Expanded**: `w-96 h-[500px]` chat window, message bubbles (user=primary, AI=surface), input at bottom
- Typing indicator: Three animated dots (subtle bounce only if motion not reduced)

---

## Adaptive UI States

### Default Mode (Full Feature)
- All 6 dashboard cards visible
- Standard spacing and density
- Animations enabled (subtle only)

### Stress-Detected Simplified Mode
**Triggered by**: Rapid navigation, repeated panic button use, chatbot sentiment analysis
**Changes**:
- Hide secondary cards (keep Finance, Tasks, Panic only)
- Increase spacing: `gap-8` instead of `gap-6`
- Remove ALL animations
- Larger touch targets: Buttons +8px padding
- Text size auto-bumps to "Large"
- High-contrast mode: Increase color saturation by 10%

---

## Accessibility Features

### Motion Preferences
- **Reduce Motion (prefers-reduced-motion)**: No transitions, instant state changes
- **Default**: Subtle fades only (`transition-opacity duration-200`)
- **Off**: Absolutely no animation or transitions

### Keyboard Navigation
- Tab order follows visual hierarchy
- Focus indicators: 3px solid ring in primary color, offset 2px
- Keyboard shortcuts: `?` for help, `Ctrl+K` for search/chat, `Escape` for panic mode exit

### Screen Reader Support
- ARIA labels on all interactive elements
- Live regions for dynamic content (new transaction added, budget alert)
- Descriptive alt text for charts: "Monthly spending heatmap showing $1,200 spent in week 2"

### Contrast & Legibility
- Minimum 4.5:1 for body text, 7:1 for headings
- OpenDyslexic font increases letter spacing by 0.02em
- Error messages paired with icons (not color-only indicators)

---

## Animation Guidelines

**Rule**: Animations are minimal and purposeful only.

**Allowed**:
- Fade-in on page load (200ms, opacity only)
- Button press feedback (scale 0.98, 100ms)
- Card hover lift (2px translateY, 200ms) - only if motion not reduced
- Panic overlay entrance: Fade-in 300ms

**Forbidden**:
- Parallax scrolling
- Complex keyframe animations
- Attention-seeking pulses or shakes
- Auto-playing videos or GIFs

---

## Special Modes

### Panic Mode Overlay
- Full-screen takeover with calming gradient background
- Large "You're Safe" heading (3rem, centered)
- Emergency contacts in clean cards (name, relation, phone with tap-to-call)
- Optional: Calming soundscape toggle (ocean waves, rain) - muted by default
- "Return to Dashboard" button prominent at bottom
- Logs event to panic_events table for analytics

### Community Forum (Static Demo)
- Simple feed layout: Post card with avatar (anonymous), content, like/comment counts
- "Lightweight" tag on posts (no real-time updates)
- Moderation flag placeholder (not functional in MVP)

---

## Images

**No hero image** - This is a web app dashboard, not a marketing site.

**Icon Usage**:
- Use Heroicons (outline style) via CDN for all UI icons
- Financial icons: 💰 for money, 📅 for calendar, 🤖 for AI, 📈 for trends
- Include emoji icons as visual anchors for neurodivergent users (aids memory and navigation)

**Profile Avatars**: Initials-based colored circles (generated from username first letter)

---

## Final Notes

- **Consistency over novelty**: Repeat patterns, don't introduce new UI elements per page
- **Calm by default**: Low saturation, ample whitespace, predictable interactions
- **Mobile-first grid**: Stack to single column below 1024px, maintain touch targets
- **Settings persistence**: All user preferences (font, theme, density) saved to Supabase and applied on every page load
- **No "fun" elements**: No confetti, no gamification unless stress-free mode detected

This design creates a trustworthy, accessible financial tool that adapts to cognitive needs rather than overwhelming users with visual complexity.