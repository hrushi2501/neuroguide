# FinGuide - Neurodivergent-First Fintech Application

FinGuide is a neurodivergent-first fintech web application designed to help users manage their finances with cognitive-adaptive UI, AI-powered budgeting, and task management tools. The application prioritizes accessibility for users with ADHD, dyslexia, and anxiety.

[How much belongs on a budgeting screen?](https://www.hrushi.tech/projects/finguide/) Notes from prototyping FinGuide with Replit Agent.

## Features

- 🧠 **Adaptive UI**: Three UI modes (Default, Simplify, Visual) that adapt based on stress detection
- 🤖 **AI Financial Assistant**: Powered by Google Gemini for personalized financial advice
- 🚨 **Panic Button**: Quick access to calming resources and emergency contacts
- 📊 **Budget Forecasting**: Visual charts and spending heatmaps
- ✅ **Task Management**: Financial task tracking with reminders
- ♿ **Accessibility First**: Customizable fonts (including OpenDyslexic), themes, and motion preferences
- 📱 **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Node.js + Express
- **Database**: PostgreSQL (Neon/Supabase compatible) or In-Memory Storage
- **UI Framework**: Tailwind CSS + Radix UI + shadcn/ui
- **AI**: Google Gemini API
- **State Management**: TanStack Query (React Query)

## Prerequisites

- Node.js 18+ (recommended: 20+)
- npm or yarn
- PostgreSQL database (optional - app works with in-memory storage)
- Google Gemini API key (optional - for AI features)

## Local Setup Instructions

### 1. Download and Extract

Download the ZIP file from Replit and extract it to your desired location:

```bash
unzip finguide.zip
cd finguide
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory:

```bash
# Database (Optional - app works without it using in-memory storage)
DATABASE_URL=postgresql://user:password@localhost:5432/finguide

# Required for database encryption (if using PostgreSQL)
APP_ENCRYPTION_KEY=your-super-secret-encryption-key-here
CURRENT_USER_ID=00000000-0000-0000-0000-000000000000

# AI Features (Optional - chatbot works without it using fallback responses)
GEMINI_API_KEY=your-gemini-api-key-here

# Session Secret
SESSION_SECRET=your-session-secret-here
```

#### Getting API Keys:

**Google Gemini API Key** (Optional):
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy and paste into `.env` as `GEMINI_API_KEY`

**Database URL** (Optional):
- **Option A - Local PostgreSQL**: `postgresql://postgres:password@localhost:5432/finguide`
- **Option B - Neon**: Create free database at [neon.tech](https://neon.tech)
- **Option C - Supabase**: Create project at [supabase.com](https://supabase.com)
- **Option D - In-Memory**: Leave DATABASE_URL empty (default behavior)

### 4. Database Setup (Optional)

If using PostgreSQL, run the schema migration:

```bash
# Create the database tables
node -e "require('./server/db.ts').runMigrationFile()"
```

Or manually run the SQL file:
```bash
psql $DATABASE_URL < db/schema.sql
```

**Note**: The app works perfectly with in-memory storage (no database required). Data will persist during the session but reset on server restart.

### 5. Run the Application

#### Development Mode:
```bash
npm run dev
```

The application will be available at:
- Frontend & Backend: http://localhost:5000

#### Production Build:
```bash
npm run build
npm start
```

## Application Structure

```
finguide/
├── client/                  # Frontend React application
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── pages/          # Route pages
│   │   ├── lib/            # Utilities and context
│   │   └── hooks/          # Custom React hooks
├── server/                 # Backend Express application
│   ├── index.ts           # Server entry point
│   ├── routes.ts          # API routes
│   ├── storage.ts         # Storage interface & in-memory implementation
│   ├── db.ts              # Database connection & migration helper
│   └── lib/               # Server utilities
├── shared/                # Shared types and schemas
│   └── schema.ts          # Database schema & Zod validators
├── db/                    # Database files
│   └── schema.sql         # PostgreSQL schema
└── design_guidelines.md   # UI/UX design system documentation
```

## Usage Guide

### First Time Setup

1. **Onboarding**: When you first open the app, complete the 3-step onboarding:
   - Step 1: Enter your name, income, and income pattern
   - Step 2: Select neurodivergent support preferences (optional)
   - Step 3: Add emergency contact (optional)

2. **Dashboard**: After onboarding, you'll see:
   - Finance Summary card
   - Task Overview card
   - AI Assistant card
   - Transaction List
   - Budget Forecast chart
   - Spending Heatmap

### Key Features

#### 🎨 UI Modes
Access via the mode selector in the dashboard:
- **Default**: Full feature set
- **Simplify**: Reduced complexity (auto-activates during stress)
- **Visual**: Enhanced visual elements

#### ⚙️ Settings
Click the settings icon to customize:
- Font size (Small, Medium, Large, XL)
- Font style (Normal, Larger, Dyslexic-friendly)
- Theme (Light, Dark, System)
- Motion preferences (Default, Reduced, Off)
- UI density (Compact, Comfortable, Spacious)

#### 🆘 Panic Button
Red button in bottom-right corner:
- Shows calming overlay
- Displays emergency contacts
- Provides breathing exercises
- Offers quick actions

#### 💬 AI Chatbot
Widget in bottom-left corner:
- Financial advice and insights
- Budget recommendations
- Stress detection (auto-simplifies UI)
- Transaction categorization help

## API Endpoints

### Profiles
- `GET /api/profile?userId={id}` - Get user profile
- `POST /api/profile` - Create profile

### Transactions
- `GET /api/transactions?userId={id}&limit={n}` - Get transactions
- `POST /api/transactions` - Create transaction

### Tasks
- `GET /api/tasks?userId={id}` - Get tasks
- `POST /api/tasks` - Create task
- `PATCH /api/tasks/:id` - Update task

### Settings
- `GET /api/settings?userId={id}` - Get settings
- `PATCH /api/settings` - Update settings

### Emergency
- `GET /api/emergency-contacts?userId={id}` - Get contacts
- `POST /api/emergency-contacts` - Add contact
- `POST /api/panic` - Log panic event

### AI
- `POST /api/chat` - Chat with AI assistant

## Troubleshooting

### Port Already in Use
If port 5000 is busy, change it in `.env`:
```
PORT=3000
```

### Database Connection Issues
1. Verify DATABASE_URL is correct
2. Check PostgreSQL is running
3. Try using in-memory storage (remove DATABASE_URL)
4. Check firewall/network settings

### AI Chatbot Not Responding
1. Verify GEMINI_API_KEY is set correctly
2. Check API key is valid
3. App will use fallback responses if key is missing

### Onboarding Errors
1. Clear browser localStorage: `localStorage.clear()`
2. Refresh the page
3. Check browser console for errors

## Development Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Run production server
npm start

# Database migrations (if using PostgreSQL)
npm run db:push
npm run db:push --force  # Force migration

# Type checking
npx tsc --noEmit
```

## Environment Variables Reference

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `DATABASE_URL` | No | PostgreSQL connection string | In-memory storage |
| `GEMINI_API_KEY` | No | Google Gemini API key | Fallback responses |
| `APP_ENCRYPTION_KEY` | No* | Database encryption key | - |
| `CURRENT_USER_ID` | No* | Current user session ID | - |
| `SESSION_SECRET` | Yes | Express session secret | - |
| `PORT` | No | Server port | 5000 |
| `NODE_ENV` | No | Environment mode | development |

*Required only if using PostgreSQL database

## Design Philosophy

FinGuide follows neurodivergent-first design principles:

- **Low Cognitive Load**: Minimal distractions, clear hierarchy
- **Calm Colors**: 20-45% saturation to reduce overwhelm
- **Flexible Interface**: Adapts to user needs and stress levels
- **Clear Feedback**: Immediate visual confirmation of actions
- **Consistent Patterns**: Predictable UI behavior

See `design_guidelines.md` for complete design system documentation.

## Security Notes

- Never commit `.env` file to version control
- Use strong encryption keys in production
- Keep API keys secure
- Enable HTTPS in production
- Implement proper authentication for production use

## License

MIT License - See LICENSE file for details

## Support

For issues or questions:
1. Check this README's troubleshooting section
2. Review the `design_guidelines.md`
3. Check browser console for errors
4. Verify all environment variables are set correctly

## Credits

Built with ❤️ for the neurodivergent community

- UI Components: [shadcn/ui](https://ui.shadcn.com/)
- Icons: [Lucide React](https://lucide.dev/)
- AI: [Google Gemini](https://ai.google.dev/)
