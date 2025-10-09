import type {

Profile,

Transaction,

Task,

Settings,

EmergencyContact,

CommunityPost,

Category,

InsertProfile,

InsertTransaction,

InsertTask,

InsertSettings,

InsertEmergencyContact,

InsertCommunityPost,

InsertCategory,

} from "@shared/schema";



const FORBIDDEN_WORDS = ["badword", "swearword", "insult"];



function censorContent(content: string): string {

let censoredContent = content;

FORBIDDEN_WORDS.forEach((word) => {

const regex = new RegExp(`\\b${word}\\b`, "gi");

censoredContent = censoredContent.replace(regex, "****");

});

return censoredContent;

}



const STORAGE_KEYS = {

PROFILE: "finguide_profile",

SETTINGS: "finguide_settings",

TRANSACTIONS: "finguide_transactions",

TASKS: "finguide_tasks",

EMERGENCY_CONTACTS: "finguide_emergency_contacts",

COMMUNITY_POSTS: "finguide_community_posts",

CATEGORIES: "finguide_categories",

CURRENT_USER: "finguide_current_user",

};



class LocalStorageManager {

private getItem<T>(key: string, defaultValue: T): T {

try {

const item = localStorage.getItem(key);

return item ? JSON.parse(item) : defaultValue;

} catch {

return defaultValue;

}

}



private setItem<T>(key: string, value: T): void {

try {

localStorage.setItem(key, JSON.stringify(value));

} catch (error) {

console.error("Error saving to localStorage:", error);

}

}



getCurrentUserId(): string | null {

return this.getItem<string | null>(STORAGE_KEYS.CURRENT_USER, null);

}



setCurrentUserId(userId: string): void {

this.setItem(STORAGE_KEYS.CURRENT_USER, userId);

}



clearCurrentUser(): void {

localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);

}



getProfile(): Profile | null {

const profile = this.getItem<Profile | null>(STORAGE_KEYS.PROFILE, null);

if (!profile) return null;

return {

...profile,

createdAt: profile.createdAt ? new Date(profile.createdAt) : new Date(),

updatedAt: profile.updatedAt ? new Date(profile.updatedAt) : new Date(),

};

}



setProfile(profile: Profile): void {

this.setItem(STORAGE_KEYS.PROFILE, profile);

}



updateProfile(updates: Partial<InsertProfile>): Profile | null {

const existing = this.getProfile();

if (!existing) return null;

const updated = { ...existing, ...updates, updatedAt: new Date() };

this.setProfile(updated);

return updated;

}



getSettings(): Settings | null {

const settings = this.getItem<Settings | null>(STORAGE_KEYS.SETTINGS, null);

if (!settings) return null;

return {

...settings,

createdAt: settings.createdAt ? new Date(settings.createdAt) : new Date(),

updatedAt: settings.updatedAt ? new Date(settings.updatedAt) : new Date(),

};

}



setSettings(settings: Settings): void {

this.setItem(STORAGE_KEYS.SETTINGS, settings);

}



updateSettings(updates: Partial<InsertSettings>): Settings | null {

const existing = this.getSettings();

if (!existing) return null;

const updated = { ...existing, ...updates, updatedAt: new Date() };

this.setSettings(updated);

return updated;

}



getTransactions(): Transaction[] {

const transactions = this.getItem<Transaction[]>(

STORAGE_KEYS.TRANSACTIONS,

[],

);

return transactions

.map((t) => ({

...t,

date: new Date(t.date),

createdAt: t.createdAt ? new Date(t.createdAt) : new Date(),

}))

.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

}



setTransactions(transactions: Transaction[]): void {

this.setItem(STORAGE_KEYS.TRANSACTIONS, transactions);

}



addTransaction(transaction: InsertTransaction): Transaction {

const transactions = this.getTransactions();

const newTransaction: Transaction = {

id: `tx_${Date.now()}_${Math.random()}`,

...transaction,

currency: transaction.currency || "USD",

category: transaction.category || null,

tags: transaction.tags || null,

note: transaction.note || null,

createdAt: new Date(),

};

transactions.push(newTransaction);

this.setTransactions(transactions);

return newTransaction;

}



getTasks(): Task[] {

const tasks = this.getItem<Task[]>(STORAGE_KEYS.TASKS, []);

return tasks.map((t) => ({

...t,

createdAt: t.createdAt ? new Date(t.createdAt) : null,

dueDate: t.dueDate ? new Date(t.dueDate) : null,

}));

}



setTasks(tasks: Task[]): void {

this.setItem(STORAGE_KEYS.TASKS, tasks);

}



addTask(task: InsertTask): Task {

const tasks = this.getTasks();

const newTask: Task = {

id: `task_${Date.now()}_${Math.random()}`,

...task,

description: task.description || null,

dueDate: task.dueDate || null,

recurrenceRule: task.recurrenceRule || null,

status: task.status || "todo",

reminderChannels: task.reminderChannels || null,

isRecurring: task.isRecurring ?? null,

daysOfWeek: task.daysOfWeek || null,

createdAt: new Date(),

};

tasks.push(newTask);

this.setTasks(tasks);

return newTask;

}



updateTask(id: string, updates: Partial<InsertTask>): Task | null {

const tasks = this.getTasks();

const index = tasks.findIndex((t) => t.id === id);

if (index === -1) return null;

tasks[index] = { ...tasks[index], ...updates };

this.setTasks(tasks);

return tasks[index];

}



getEmergencyContacts(): EmergencyContact[] {

const contacts = this.getItem<EmergencyContact[]>(

STORAGE_KEYS.EMERGENCY_CONTACTS,

[],

);

return contacts.map((c) => ({

...c,

createdAt: c.createdAt ? new Date(c.createdAt) : null,

}));

}



setEmergencyContacts(contacts: EmergencyContact[]): void {

this.setItem(STORAGE_KEYS.EMERGENCY_CONTACTS, contacts);

}



addEmergencyContact(contact: InsertEmergencyContact): EmergencyContact {

const contacts = this.getEmergencyContacts();

const newContact: EmergencyContact = {

id: `contact_${Date.now()}_${Math.random()}`,

...contact,

email: contact.email || null,

methodPreference: contact.methodPreference || null,

createdAt: new Date(),

};

contacts.push(newContact);

this.setEmergencyContacts(contacts);

return newContact;

}



getCommunityPosts(): CommunityPost[] {

const posts = this.getItem<CommunityPost[]>(

STORAGE_KEYS.COMMUNITY_POSTS,

[],

);

return posts

.map((p) => ({

...p,

createdAt: p.createdAt ? new Date(p.createdAt) : null,

}))

.sort(

(a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0),

);

}



setCommunityPosts(posts: CommunityPost[]): void {

this.setItem(STORAGE_KEYS.COMMUNITY_POSTS, posts);

}



addCommunityPost(post: InsertCommunityPost): CommunityPost {

const posts = this.getCommunityPosts();

const newPost: CommunityPost = {

id: `post_${Date.now()}`,

...post,

userId: post.userId || null,

likesCount: "0",

commentsCount: "0",

moderatedFlag: false,

createdAt: new Date(),

score: 0,

voted: null,

replies: [],

};

posts.unshift(newPost);

this.setCommunityPosts(posts);

return newPost;

}



vote(itemId: string, direction: "up" | "down"): CommunityPost[] {

const posts = this.getCommunityPosts();

const voteRecursive = (items: CommunityPost[]): boolean => {

for (const item of items) {

if (item.id === itemId) {

const currentVote = item.voted;

let scoreChange = 0;

if (currentVote === direction) {

scoreChange = direction === "up" ? -1 : 1;

item.voted = null;

} else if (currentVote) {

scoreChange = direction === "up" ? 2 : -2;

item.voted = direction;

} else {

scoreChange = direction === "up" ? 1 : -1;

item.voted = direction;

}

item.score = (item.score || 0) + scoreChange;

return true;

}

if (item.replies && item.replies.length > 0) {

if (voteRecursive(item.replies as any[])) return true;

}

}

return false;

};

voteRecursive(posts);

this.setCommunityPosts(posts);

return posts;

}



addReply(parentId: string, postId: string, content: string): CommunityPost[] {

const posts = this.getCommunityPosts();

const newReply: any = {

id: `reply_${Date.now()}`,

postId,

parentId,

userId: null,

content: censorContent(content),

createdAt: new Date(),

score: 0,

voted: null,

replies: [],

};

const addReplyRecursive = (items: CommunityPost[]): boolean => {

for (const item of items) {

if (item.id === parentId) {

if (!item.replies) item.replies = [];

item.replies.unshift(newReply);

const commentsCount = parseInt(item.commentsCount || "0");

item.commentsCount = (commentsCount + 1).toString();

return true;

}

if (item.replies && item.replies.length > 0) {

if (addReplyRecursive(item.replies as any[])) {

const commentsCount = parseInt(item.commentsCount || "0");

item.commentsCount = (commentsCount + 1).toString();

return true;

}

}

}

return false;

};

addReplyRecursive(posts);

this.setCommunityPosts(posts);

return posts;

}



getCategories(): Category[] {

return this.getItem<Category[]>(STORAGE_KEYS.CATEGORIES, []);

}



setCategories(categories: Category[]): void {

this.setItem(STORAGE_KEYS.CATEGORIES, categories);

}



addCategory(category: InsertCategory): Category {

const categories = this.getCategories();

const existing = categories.find((c) => c.name === category.name);

if (existing) return existing;



const newCategory: Category = {

id: `cat_${Date.now()}`,

...category,

parentCategory: category.parentCategory || null,

};

categories.push(newCategory);

this.setCategories(categories);

return newCategory;

}



clearAllData(): void {

Object.values(STORAGE_KEYS).forEach((key) => {

localStorage.removeItem(key);

});

}



isInitialized(): boolean {

return this.getProfile() !== null;

}

}



export const localStorageManager = new LocalStorageManager();