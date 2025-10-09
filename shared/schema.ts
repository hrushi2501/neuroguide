import {
  pgTable,
  text,
  uuid,
  timestamp,
  numeric,
  boolean,
  jsonb,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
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
  baselineIncome: numeric("baseline_income"),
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
});
export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type Profile = typeof profiles.$inferSelect;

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
  .omit({ id: true, createdAt: true })
  .extend({ date: z.coerce.date() });
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;

// MERGED: Tasks table with recurring task columns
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
  // Columns from THEIR version
  isRecurring: boolean("is_recurring").default(false),
  daysOfWeek: text("days_of_week").array(),
});
export const insertTaskSchema = createInsertSchema(tasks)
  .omit({ id: true, createdAt: true })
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
).omit({ id: true, createdAt: true });
export type InsertEmergencyContact = z.infer<
  typeof insertEmergencyContactSchema
>;
export type EmergencyContact = typeof emergencyContacts.$inferSelect;

// MERGED: Community tables from YOUR version
export const communityPosts = pgTable("community_posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id"),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  score: numeric("score").default("0"),
  commentsCount: numeric("comments_count").default("0"),
  moderatedFlag: boolean("moderated_flag").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const communityReplies = pgTable("community_replies", {
  id: uuid("id").primaryKey().defaultRandom(),
  postId: uuid("post_id")
    .notNull()
    .references(() => communityPosts.id, { onDelete: "cascade" }),
  parentId: uuid("parent_id"),
  userId: text("user_id"),
  content: text("content").notNull(),
  score: numeric("score").default("0"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCommunityPostSchema = createInsertSchema(
  communityPosts,
).omit({
  id: true,
  createdAt: true,
  score: true,
  commentsCount: true,
  moderatedFlag: true,
});
export type InsertCommunityPost = z.infer<typeof insertCommunityPostSchema>;

// MERGED: Front-end Friendly Types from YOUR version
const selectCommunityPostSchema = createSelectSchema(communityPosts);
const selectCommunityReplySchema = createSelectSchema(communityReplies);

export type VoteStatus = "up" | "down" | null;

const BaseReplySchema = selectCommunityReplySchema.extend({
  score: z.string().transform(Number),
  createdAt: z.coerce.date(),
});
type BaseReply = z.infer<typeof BaseReplySchema>;

export type CommunityReply = BaseReply & {
  replies: CommunityReply[];
  voted: VoteStatus;
};

export const CommunityPostSchema = selectCommunityPostSchema.extend({
  score: z.string().transform(Number),
  commentsCount: z.string().transform(Number),
  createdAt: z.coerce.date(),
});
export type CommunityPost = z.infer<typeof CommunityPostSchema> & {
  replies: CommunityReply[];
  voted: VoteStatus;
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
export interface CommunityReply {
  id: string;
  postId: string;
  parentId?: string | null;
  content: string;
  score: number;
  voted?: "up" | "down" | null;
  replies?: CommunityReply[];
  createdAt: Date;
}

export interface CommunityPost {
  id: string;
  userId?: string | null;
  content: string;
  imageUrl?: string | null;
  score: number;
  voted?: "up" | "down" | null;
  commentsCount?: string;
  replies?: CommunityReply[];
  createdAt: Date;
}
