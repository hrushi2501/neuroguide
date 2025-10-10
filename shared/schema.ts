import { sql } from "drizzle-orm";

import {

pgTable,

text,

varchar,

uuid,

timestamp,

numeric,

boolean,

jsonb,

pgEnum,

} from "drizzle-orm/pg-core";

import { createInsertSchema } from "drizzle-zod";

import { z } from "zod";



// Enums

export const spendingPatternEnum = pgEnum("spending_pattern", [

"steady",

"variable",

"gig",

]);

export const taskStatusEnum = pgEnum("task_status", [

"todo",

"done",

"snoozed",

]);

export const fontSizeEnum = pgEnum("font_size", [

"small",

"medium",

"large",

"xl",

]);

export const fontStyleEnum = pgEnum("font_style", [

"normal",

"larger",

"dyslexic",

]);

export const densityEnum = pgEnum("density", [

"compact",

"comfortable",

"spacious",

]);

export const themeEnum = pgEnum("theme", ["light", "dark", "system"]);

export const motionPrefEnum = pgEnum("motion_pref", [

"reduce",

"default",

"off",

]);



// Profiles table

export const profiles = pgTable("profiles", {

id: uuid("id").primaryKey().defaultRandom(),

userId: text("user_id").notNull().unique(),

username: text("username").notNull(),

email: text("email").notNull().unique(),

passwordHash: text("password_hash").notNull(),

baselineIncome: numeric("baseline_income"),

currentBalance: numeric("current_balance").default("0"),

spendingPattern: spendingPatternEnum("spending_pattern"),

surveyResult: jsonb("survey_result"),

dyslexiaFontOptIn: boolean("dyslexia_font_opt_in").default(false),

createdAt: timestamp("created_at").defaultNow(),

updatedAt: timestamp("updated_at").defaultNow(),

});



export const insertProfileSchema = createInsertSchema(profiles).omit({

id: true,

createdAt: true,

updatedAt: true,

passwordHash: true,

});

export type InsertProfile = z.infer<typeof insertProfileSchema>;

export type Profile = typeof profiles.$inferSelect;

// Signup schema with password validation
export const signupSchema = insertProfileSchema.omit({ userId: true }).extend({
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  email: z.string().email("Invalid email address"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  baselineIncome: z.string().refine(val => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
    message: "Salary must be a valid positive number"
  }),
  currentBalance: z.string().refine(val => !isNaN(parseFloat(val)), {
    message: "Current balance must be a valid number"
  }),
});

export type SignupData = z.infer<typeof signupSchema>;

// Login schema - supports both email and username
export const loginSchema = z.object({
  emailOrUsername: z.string().min(1, "Email or username is required"),
  password: z.string().min(1, "Password is required"),
});

export type LoginData = z.infer<typeof loginSchema>;



// Settings table

export const settings = pgTable("settings", {

id: uuid("id").primaryKey().defaultRandom(),

userId: text("user_id").notNull().unique(),

fontSize: fontSizeEnum("font_size").default("medium"),

fontStyle: fontStyleEnum("font_style").default("normal"),

density: densityEnum("density").default("comfortable"),

theme: themeEnum("theme").default("light"),

motionPref: motionPrefEnum("motion_pref").default("default"),

notificationPrefs: jsonb("notification_prefs"),

createdAt: timestamp("created_at").defaultNow(),

updatedAt: timestamp("updated_at").defaultNow(),

});



export const insertSettingsSchema = createInsertSchema(settings).omit({

id: true,

createdAt: true,

updatedAt: true,

});

export type InsertSettings = z.infer<typeof insertSettingsSchema>;

export type Settings = typeof settings.$inferSelect;



// Transactions table

export const transactions = pgTable("transactions", {

id: uuid("id").primaryKey().defaultRandom(),

userId: text("user_id").notNull(),

date: timestamp("date").notNull(),

amount: numeric("amount").notNull(),

currency: text("currency").default("USD"),

merchant: text("merchant").notNull(),

category: text("category"),

tags: text("tags").array(),

note: text("note"),

createdAt: timestamp("created_at").defaultNow(),

});



export const insertTransactionSchema = createInsertSchema(transactions)

.omit({

id: true,

createdAt: true,

})

.extend({

date: z.coerce.date(), // Accept string or Date and coerce to Date

});

export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type Transaction = typeof transactions.$inferSelect;



// Tasks table

export const tasks = pgTable("tasks", {

id: uuid("id").primaryKey().defaultRandom(),

userId: text("user_id").notNull(),

title: text("title").notNull(),

description: text("description"),

dueDate: timestamp("due_date"),

recurrenceRule: text("recurrence_rule"),

status: taskStatusEnum("status").default("todo"),

reminderChannels: jsonb("reminder_channels"),

createdAt: timestamp("created_at").defaultNow(),



// 🆕 New columns for recurring task support

isRecurring: boolean("is_recurring").default(false),

daysOfWeek: text("days_of_week").array(),

});



export const insertTaskSchema = createInsertSchema(tasks)

.omit({

id: true,

createdAt: true,

})

.extend({

dueDate: z.coerce.date().optional(),

isRecurring: z.boolean().optional(),

daysOfWeek: z.array(z.string()).optional(),

});

export type InsertTask = z.infer<typeof insertTaskSchema>;

export type Task = typeof tasks.$inferSelect;



// Emergency contacts table

export const emergencyContacts = pgTable("emergency_contacts", {

id: uuid("id").primaryKey().defaultRandom(),

userId: text("user_id").notNull(),

name: text("name").notNull(),

relation: text("relation").notNull(),

phone: text("phone").notNull(),

email: text("email"),

methodPreference: text("method_preference"),

createdAt: timestamp("created_at").defaultNow(),

});



export const insertEmergencyContactSchema = createInsertSchema(

emergencyContacts,

).omit({

id: true,

createdAt: true,

});

export type InsertEmergencyContact = z.infer<

typeof insertEmergencyContactSchema

>;

export type EmergencyContact = typeof emergencyContacts.$inferSelect;



// Community posts table

export const communityPosts = pgTable("community_posts", {

id: uuid("id").primaryKey().defaultRandom(),

userId: text("user_id"),

content: text("content").notNull(),

likesCount: numeric("likes_count").default("0"),

commentsCount: numeric("comments_count").default("0"),

moderatedFlag: boolean("moderated_flag").default(false),

createdAt: timestamp("created_at").defaultNow(),

});



export const insertCommunityPostSchema = createInsertSchema(

communityPosts,

).omit({

id: true,

createdAt: true,

likesCount: true,

commentsCount: true,

moderatedFlag: true,

});

export type InsertCommunityPost = z.infer<typeof insertCommunityPostSchema>;

export type CommunityPost = typeof communityPosts.$inferSelect & {
  score?: number;
  voted?: "up" | "down" | null;
  replies?: CommunityReply[];
  imageUrl?: string | null;
};

export type CommunityReply = {
  id: string;
  postId: string;
  parentId: string | null;
  userId: string | null;
  content: string;
  createdAt: Date | null;
  score: number;
  replies?: CommunityReply[];
  voted?: "up" | "down" | null;
};



// Panic events table

export const panicEvents = pgTable("panic_events", {

id: uuid("id").primaryKey().defaultRandom(),

userId: text("user_id").notNull(),

timestamp: timestamp("timestamp").defaultNow(),

triggerSource: text("trigger_source"),

resolved: boolean("resolved").default(false),

notes: jsonb("notes"),

});



export const insertPanicEventSchema = createInsertSchema(panicEvents).omit({

id: true,

timestamp: true,

resolved: true,

});

export type InsertPanicEvent = z.infer<typeof insertPanicEventSchema>;

export type PanicEvent = typeof panicEvents.$inferSelect;



// Categories master table

export const categories = pgTable("categories", {

id: uuid("id").primaryKey().defaultRandom(),

name: text("name").notNull().unique(),

parentCategory: text("parent_category"),

});



export const insertCategorySchema = createInsertSchema(categories).omit({

id: true,

});

export type InsertCategory = z.infer<typeof insertCategorySchema>;

export type Category = typeof categories.$inferSelect;