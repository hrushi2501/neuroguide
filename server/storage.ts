import type {
  InsertProfile, Profile,
  InsertTransaction, Transaction,
  InsertTask, Task,
  InsertSettings, Settings,
  InsertEmergencyContact, EmergencyContact,
  InsertPanicEvent, PanicEvent,
  InsertCommunityPost, CommunityPost,
  InsertCategory, Category
} from "@shared/schema";
import { promises as fs } from "fs";
import path from "path";

export interface IStorage {
  // Profiles
  getProfile(userId: string): Promise<Profile | undefined>;
  getProfileByUsername(username: string): Promise<Profile | undefined>;
  getProfileByEmail(email: string): Promise<Profile | undefined>;
  createProfile(profile: InsertProfile & { passwordHash: string }): Promise<Profile>;
  updateProfile(userId: string, updates: Partial<InsertProfile>): Promise<Profile | undefined>;
  
  // Settings
  getSettings(userId: string): Promise<Settings | undefined>;
  createSettings(settings: InsertSettings): Promise<Settings>;
  updateSettings(userId: string, updates: Partial<InsertSettings>): Promise<Settings | undefined>;
  
  // Transactions
  getTransactions(userId: string, limit?: number): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  
  // Tasks
  getTasks(userId: string): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, userId: string, updates: Partial<InsertTask>): Promise<Task | undefined>;
  
  // Emergency Contacts
  getEmergencyContacts(userId: string): Promise<EmergencyContact[]>;
  createEmergencyContact(contact: InsertEmergencyContact): Promise<EmergencyContact>;
  
  // Panic Events
  createPanicEvent(event: InsertPanicEvent): Promise<PanicEvent>;
  
  // Community
  getCommunityPosts(limit?: number): Promise<CommunityPost[]>;
  createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost>;
  
  // Categories
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  
  // Data Management
  clearAllData(): Promise<void>;
  isEmpty(): Promise<boolean>;
}

// File-based storage implementation
export class FileStorage implements IStorage {
  private dataDir: string;
  private profiles: Map<string, Profile> = new Map();
  private settings: Map<string, Settings> = new Map();
  private transactions: Transaction[] = [];
  private tasks: Task[] = [];
  private emergencyContacts: EmergencyContact[] = [];
  private panicEvents: PanicEvent[] = [];
  private communityPosts: CommunityPost[] = [];
  private categories: Category[] = [];

  constructor(dataDir: string = "data") {
    this.dataDir = dataDir;
  }

  async initialize(): Promise<void> {
    try {
      await fs.mkdir(this.dataDir, { recursive: true });
    } catch (error) {
      console.error("Error creating data directory:", error);
    }

    await this.loadAllData();
  }

  private async loadAllData(): Promise<void> {
    await Promise.all([
      this.loadProfiles(),
      this.loadSettings(),
      this.loadTransactions(),
      this.loadTasks(),
      this.loadEmergencyContacts(),
      this.loadPanicEvents(),
      this.loadCommunityPosts(),
      this.loadCategories(),
    ]);
  }

  private async loadProfiles(): Promise<void> {
    try {
      const data = await fs.readFile(path.join(this.dataDir, "profiles.json"), "utf-8");
      const profiles: Profile[] = JSON.parse(data);
      this.profiles = new Map(profiles.map(p => [p.userId, p]));
    } catch (error: any) {
      if (error.code !== "ENOENT") {
        console.error("Error loading profiles:", error);
      }
    }
  }

  private async saveProfiles(): Promise<void> {
    try {
      const profiles = Array.from(this.profiles.values());
      await fs.writeFile(
        path.join(this.dataDir, "profiles.json"),
        JSON.stringify(profiles, null, 2)
      );
    } catch (error) {
      console.error("Error saving profiles:", error);
    }
  }

  private async loadSettings(): Promise<void> {
    try {
      const data = await fs.readFile(path.join(this.dataDir, "settings.json"), "utf-8");
      const settings: Settings[] = JSON.parse(data);
      this.settings = new Map(settings.map(s => [s.userId, s]));
    } catch (error: any) {
      if (error.code !== "ENOENT") {
        console.error("Error loading settings:", error);
      }
    }
  }

  private async saveSettings(): Promise<void> {
    try {
      const settings = Array.from(this.settings.values());
      await fs.writeFile(
        path.join(this.dataDir, "settings.json"),
        JSON.stringify(settings, null, 2)
      );
    } catch (error) {
      console.error("Error saving settings:", error);
    }
  }

  private async loadTransactions(): Promise<void> {
    try {
      const data = await fs.readFile(path.join(this.dataDir, "transactions.json"), "utf-8");
      this.transactions = JSON.parse(data);
    } catch (error: any) {
      if (error.code !== "ENOENT") {
        console.error("Error loading transactions:", error);
      }
    }
  }

  private async saveTransactions(): Promise<void> {
    try {
      await fs.writeFile(
        path.join(this.dataDir, "transactions.json"),
        JSON.stringify(this.transactions, null, 2)
      );
    } catch (error) {
      console.error("Error saving transactions:", error);
    }
  }

  private async loadTasks(): Promise<void> {
    try {
      const data = await fs.readFile(path.join(this.dataDir, "tasks.json"), "utf-8");
      this.tasks = JSON.parse(data);
    } catch (error: any) {
      if (error.code !== "ENOENT") {
        console.error("Error loading tasks:", error);
      }
    }
  }

  private async saveTasks(): Promise<void> {
    try {
      await fs.writeFile(
        path.join(this.dataDir, "tasks.json"),
        JSON.stringify(this.tasks, null, 2)
      );
    } catch (error) {
      console.error("Error saving tasks:", error);
    }
  }

  private async loadEmergencyContacts(): Promise<void> {
    try {
      const data = await fs.readFile(path.join(this.dataDir, "emergencyContacts.json"), "utf-8");
      this.emergencyContacts = JSON.parse(data);
    } catch (error: any) {
      if (error.code !== "ENOENT") {
        console.error("Error loading emergency contacts:", error);
      }
    }
  }

  private async saveEmergencyContacts(): Promise<void> {
    try {
      await fs.writeFile(
        path.join(this.dataDir, "emergencyContacts.json"),
        JSON.stringify(this.emergencyContacts, null, 2)
      );
    } catch (error) {
      console.error("Error saving emergency contacts:", error);
    }
  }

  private async loadPanicEvents(): Promise<void> {
    try {
      const data = await fs.readFile(path.join(this.dataDir, "panicEvents.json"), "utf-8");
      this.panicEvents = JSON.parse(data);
    } catch (error: any) {
      if (error.code !== "ENOENT") {
        console.error("Error loading panic events:", error);
      }
    }
  }

  private async savePanicEvents(): Promise<void> {
    try {
      await fs.writeFile(
        path.join(this.dataDir, "panicEvents.json"),
        JSON.stringify(this.panicEvents, null, 2)
      );
    } catch (error) {
      console.error("Error saving panic events:", error);
    }
  }

  private async loadCommunityPosts(): Promise<void> {
    try {
      const data = await fs.readFile(path.join(this.dataDir, "communityPosts.json"), "utf-8");
      this.communityPosts = JSON.parse(data);
    } catch (error: any) {
      if (error.code !== "ENOENT") {
        console.error("Error loading community posts:", error);
      }
    }
  }

  private async saveCommunityPosts(): Promise<void> {
    try {
      await fs.writeFile(
        path.join(this.dataDir, "communityPosts.json"),
        JSON.stringify(this.communityPosts, null, 2)
      );
    } catch (error) {
      console.error("Error saving community posts:", error);
    }
  }

  private async loadCategories(): Promise<void> {
    try {
      const data = await fs.readFile(path.join(this.dataDir, "categories.json"), "utf-8");
      this.categories = JSON.parse(data);
    } catch (error: any) {
      if (error.code !== "ENOENT") {
        console.error("Error loading categories:", error);
      }
    }
  }

  private async saveCategories(): Promise<void> {
    try {
      await fs.writeFile(
        path.join(this.dataDir, "categories.json"),
        JSON.stringify(this.categories, null, 2)
      );
    } catch (error) {
      console.error("Error saving categories:", error);
    }
  }

  // Profiles
  async getProfile(userId: string): Promise<Profile | undefined> {
    return this.profiles.get(userId);
  }

  async getProfileByUsername(username: string): Promise<Profile | undefined> {
    return Array.from(this.profiles.values()).find(p => p.username === username);
  }

  async getProfileByEmail(email: string): Promise<Profile | undefined> {
    return Array.from(this.profiles.values()).find(p => p.email === email);
  }

  async createProfile(profile: InsertProfile & { passwordHash: string }): Promise<Profile> {
    const newProfile: Profile = {
      id: `profile_${Date.now()}`,
      ...profile,
      baselineIncome: profile.baselineIncome || null,
      currentBalance: profile.currentBalance || null,
      spendingPattern: profile.spendingPattern || null,
      surveyResult: profile.surveyResult || null,
      dyslexiaFontOptIn: profile.dyslexiaFontOptIn || false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.profiles.set(profile.userId, newProfile);
    await this.saveProfiles();
    return newProfile;
  }

  async updateProfile(userId: string, updates: Partial<InsertProfile>): Promise<Profile | undefined> {
    const existing = this.profiles.get(userId);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    this.profiles.set(userId, updated);
    await this.saveProfiles();
    return updated;
  }

  // Settings
  async getSettings(userId: string): Promise<Settings | undefined> {
    return this.settings.get(userId);
  }

  async createSettings(settingsData: InsertSettings): Promise<Settings> {
    const newSettings: Settings = {
      id: `settings_${Date.now()}`,
      userId: settingsData.userId,
      fontSize: settingsData.fontSize ?? null,
      fontStyle: settingsData.fontStyle ?? null,
      density: settingsData.density ?? null,
      theme: settingsData.theme ?? null,
      motionPref: settingsData.motionPref ?? null,
      notificationPrefs: settingsData.notificationPrefs ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.settings.set(settingsData.userId, newSettings);
    await this.saveSettings();
    return newSettings;
  }

  async updateSettings(userId: string, updates: Partial<InsertSettings>): Promise<Settings | undefined> {
    const existing = this.settings.get(userId);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    this.settings.set(userId, updated);
    await this.saveSettings();
    return updated;
  }

  // Transactions
  async getTransactions(userId: string, limit: number = 50): Promise<Transaction[]> {
    return this.transactions
      .filter(t => t.userId === userId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const newTransaction: Transaction = {
      id: `tx_${Date.now()}_${Math.random()}`,
      ...transaction,
      currency: transaction.currency || "USD",
      category: transaction.category || null,
      tags: transaction.tags || null,
      note: transaction.note || null,
      createdAt: new Date(),
    };
    this.transactions.push(newTransaction);
    await this.saveTransactions();
    return newTransaction;
  }

  // Tasks
  async getTasks(userId: string): Promise<Task[]> {
    return this.tasks
      .filter(t => t.userId === userId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createTask(task: InsertTask): Promise<Task> {
    const newTask: Task = {
      id: `task_${Date.now()}_${Math.random()}`,
      ...task,
      description: task.description || null,
      dueDate: task.dueDate || null,
      recurrenceRule: task.recurrenceRule || null,
      status: task.status || "todo",
      reminderChannels: task.reminderChannels || null,
      isRecurring: task.isRecurring || null,
      daysOfWeek: task.daysOfWeek || null,
      createdAt: new Date(),
    };
    this.tasks.push(newTask);
    await this.saveTasks();
    return newTask;
  }

  async updateTask(id: string, userId: string, updates: Partial<InsertTask>): Promise<Task | undefined> {
    const index = this.tasks.findIndex(t => t.id === id && t.userId === userId);
    if (index === -1) return undefined;
    this.tasks[index] = { ...this.tasks[index], ...updates };
    await this.saveTasks();
    return this.tasks[index];
  }

  // Emergency Contacts
  async getEmergencyContacts(userId: string): Promise<EmergencyContact[]> {
    return this.emergencyContacts.filter(c => c.userId === userId);
  }

  async createEmergencyContact(contact: InsertEmergencyContact): Promise<EmergencyContact> {
    const newContact: EmergencyContact = {
      id: `contact_${Date.now()}_${Math.random()}`,
      ...contact,
      email: contact.email || null,
      methodPreference: contact.methodPreference || null,
      createdAt: new Date(),
    };
    this.emergencyContacts.push(newContact);
    await this.saveEmergencyContacts();
    return newContact;
  }

  // Panic Events
  async createPanicEvent(event: InsertPanicEvent): Promise<PanicEvent> {
    const newEvent: PanicEvent = {
      id: `panic_${Date.now()}`,
      ...event,
      triggerSource: event.triggerSource || null,
      timestamp: new Date(),
      resolved: false,
      notes: event.notes || null,
    };
    this.panicEvents.push(newEvent);
    await this.savePanicEvents();
    return newEvent;
  }

  // Community
  async getCommunityPosts(limit: number = 20): Promise<CommunityPost[]> {
    return this.communityPosts
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
      .slice(0, limit);
  }

  async createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost> {
    const newPost: CommunityPost = {
      id: `post_${Date.now()}`,
      ...post,
      userId: post.userId || null,
      likesCount: "0",
      commentsCount: "0",
      moderatedFlag: false,
      createdAt: new Date(),
    };
    this.communityPosts.push(newPost);
    await this.saveCommunityPosts();
    return newPost;
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return this.categories;
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const existing = this.categories.find(c => c.name === category.name);
    if (existing) return existing;
    
    const newCategory: Category = {
      id: `cat_${Date.now()}`,
      ...category,
      parentCategory: category.parentCategory || null,
    };
    this.categories.push(newCategory);
    await this.saveCategories();
    return newCategory;
  }

  // Data Management
  async isEmpty(): Promise<boolean> {
    return this.profiles.size === 0 && this.transactions.length === 0;
  }

  async clearAllData(): Promise<void> {
    this.profiles.clear();
    this.settings.clear();
    this.transactions = [];
    this.tasks = [];
    this.emergencyContacts = [];
    this.panicEvents = [];
    this.communityPosts = [];
    this.categories = [];

    await Promise.all([
      this.saveProfiles(),
      this.saveSettings(),
      this.saveTransactions(),
      this.saveTasks(),
      this.saveEmergencyContacts(),
      this.savePanicEvents(),
      this.saveCommunityPosts(),
      this.saveCategories(),
    ]);
  }

}

export const storage = new FileStorage();
