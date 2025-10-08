-- FinGuide PostgreSQL Database Schema
-- This schema supports encrypted data storage and user session tracking

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Custom types (enums)
DO $$ BEGIN
    CREATE TYPE spending_pattern AS ENUM ('steady', 'variable', 'gig');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE task_status AS ENUM ('todo', 'done', 'snoozed');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE font_size AS ENUM ('small', 'medium', 'large', 'xl');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE font_style AS ENUM ('normal', 'larger', 'dyslexic');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE density AS ENUM ('compact', 'comfortable', 'spacious');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE theme AS ENUM ('light', 'dark', 'system');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE motion_pref AS ENUM ('reduce', 'default', 'off');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL UNIQUE,
    username TEXT NOT NULL,
    baseline_income NUMERIC,
    spending_pattern spending_pattern,
    survey_result JSONB,
    dyslexia_font_opt_in BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Settings table
CREATE TABLE IF NOT EXISTS settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL UNIQUE,
    font_size font_size DEFAULT 'medium',
    font_style font_style DEFAULT 'normal',
    density density DEFAULT 'comfortable',
    theme theme DEFAULT 'light',
    motion_pref motion_pref DEFAULT 'default',
    notification_prefs JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,
    date TIMESTAMP NOT NULL,
    amount NUMERIC NOT NULL,
    currency TEXT DEFAULT 'USD',
    merchant TEXT NOT NULL,
    category TEXT,
    tags TEXT[],
    note TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    due_date TIMESTAMP,
    recurrence_rule TEXT,
    status task_status DEFAULT 'todo',
    reminder_channels JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Emergency contacts table
CREATE TABLE IF NOT EXISTS emergency_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    relation TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    method_preference TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Panic events table
CREATE TABLE IF NOT EXISTS panic_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT NOW(),
    trigger_source TEXT,
    resolved BOOLEAN DEFAULT false,
    notes TEXT
);

-- Community posts table
CREATE TABLE IF NOT EXISTS community_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT,
    content TEXT NOT NULL,
    anonymous BOOLEAN DEFAULT false,
    likes_count NUMERIC DEFAULT 0,
    comments_count NUMERIC DEFAULT 0,
    moderated_flag BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    parent_category TEXT,
    keywords TEXT[] NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_emergency_contacts_user_id ON emergency_contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_panic_events_user_id ON panic_events(user_id);
CREATE INDEX IF NOT EXISTS idx_community_posts_created_at ON community_posts(created_at);

-- Row Level Security (RLS) policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE panic_events ENABLE ROW LEVEL SECURITY;

-- RLS Policies (using session variables)
CREATE POLICY profiles_policy ON profiles
    FOR ALL
    USING (user_id = current_setting('app.current_user', true));

CREATE POLICY settings_policy ON settings
    FOR ALL
    USING (user_id = current_setting('app.current_user', true));

CREATE POLICY transactions_policy ON transactions
    FOR ALL
    USING (user_id = current_setting('app.current_user', true));

CREATE POLICY tasks_policy ON tasks
    FOR ALL
    USING (user_id = current_setting('app.current_user', true));

CREATE POLICY emergency_contacts_policy ON emergency_contacts
    FOR ALL
    USING (user_id = current_setting('app.current_user', true));

CREATE POLICY panic_events_policy ON panic_events
    FOR ALL
    USING (user_id = current_setting('app.current_user', true));
