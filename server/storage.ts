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
  createProfile(profile: InsertProfile): Promise<Profile>;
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
  resetDemoData(): Promise<void>;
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

  async createProfile(profile: InsertProfile): Promise<Profile> {
    const newProfile: Profile = {
      id: `profile_${Date.now()}`,
      ...profile,
      baselineIncome: profile.baselineIncome || null,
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
  async addReply(postId: string, parentId: string | null, content: string): Promise<CommunityReply> {
    const reply: CommunityReply = {
      id: `reply_${Date.now()}_${Math.random()}`,
      postId,
      parentId,
      content,
      score: 0,
      voted: null,
      replies: [],
      createdAt: new Date(),
    };

    const post = this.communityPosts.find(p => p.id === postId);
    if (!post) throw new Error("Post not found");

    // Helper to find the parent reply recursively
    const findAndAttach = (replies: CommunityReply[]): boolean => {
      for (const r of replies) {
        if (r.id === parentId) {
          r.replies = r.replies || [];
          r.replies.push(reply);
          return true;
        }
        if (r.replies && findAndAttach(r.replies)) return true;
      }
      return false;
    };

    if (parentId) {
      if (!post.replies) post.replies = [];
      findAndAttach(post.replies);
    } else {
      post.replies = post.replies || [];
      post.replies.push(reply);
    }

    post.commentsCount = String((parseInt(post.commentsCount || "0") || 0) + 1);
    await this.saveCommunityPosts();

    return reply;
  }

  async updateVote(itemId: string, direction: "up" | "down"): Promise<void> {
    const updateScore = (replies: CommunityReply[]): boolean => {
      for (const r of replies) {
        if (r.id === itemId) {
          if (r.voted === direction) {
            // toggle off
            r.voted = null;
            r.score += direction === "up" ? -1 : 1;
          } else {
            // switch or add new vote
            if (r.voted === "up") r.score -= 1;
            if (r.voted === "down") r.score += 1;
            r.voted = direction;
            r.score += direction === "up" ? 1 : -1;
          }
          return true;
        }
        if (r.replies && updateScore(r.replies)) return true;
      }
      return false;
    };

    for (const post of this.communityPosts) {
      if (post.id === itemId) {
        if (post.voted === direction) {
          post.voted = null;
          post.score += direction === "up" ? -1 : 1;
        } else {
          if (post.voted === "up") post.score -= 1;
          if (post.voted === "down") post.score += 1;
          post.voted = direction;
          post.score += direction === "up" ? 1 : -1;
        }
        await this.saveCommunityPosts();
        return;
      }
      if (post.replies && updateScore(post.replies)) {
        await this.saveCommunityPosts();
        return;
      }
    }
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

  async resetDemoData(): Promise<void> {
    await this.clearAllData();
    await generateDemoData(this);
  }
}

// Demo data generation helper functions
function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomAmount(min: number, max: number): string {
  return (Math.random() * (max - min) + min).toFixed(2);
}

function getRandomDate(daysAgo: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(getRandomInt(8, 20), getRandomInt(0, 59), 0, 0);
  return date;
}

const MERCHANTS_BY_CATEGORY = {
  Food: [
    "Whole Foods", "Trader Joe's", "Safeway", "Starbucks", "Chipotle",
    "Panera Bread", "McDonald's", "Subway", "Local Cafe", "Pizza Hut",
    "Domino's", "Five Guys", "Taco Bell", "Wendy's", "In-N-Out"
  ],
  Transport: [
    "Uber", "Lyft", "Shell Gas", "Chevron", "BP Gas Station",
    "Metro Transit", "City Parking", "Toll Road", "Car Wash", "AAA"
  ],
  Bills: [
    "PG&E Electric", "Comcast Internet", "AT&T Mobile", "Netflix",
    "Spotify", "Rent Payment", "Water District", "Waste Management",
    "Home Insurance", "Car Insurance"
  ],
  Entertainment: [
    "AMC Theaters", "Netflix", "Spotify Premium", "Steam Games",
    "PlayStation Store", "Apple Music", "YouTube Premium", "Hulu",
    "Disney+", "Concert Tickets", "Museum Entry", "Bowling Alley"
  ],
  Shopping: [
    "Amazon", "Target", "Walmart", "Best Buy", "IKEA", "Home Depot",
    "Macy's", "Nike Store", "Apple Store", "Costco", "CVS Pharmacy",
    "Walgreens", "REI", "Nordstrom"
  ],
  Healthcare: [
    "CVS Pharmacy", "Walgreens Pharmacy", "Dr. Smith Office",
    "Dental Clinic", "Vision Center", "Urgent Care", "Lab Tests",
    "Physical Therapy", "Mental Health Clinic", "Prescription Refill"
  ],
  Other: [
    "ATM Withdrawal", "Bank Fee", "Venmo Transfer", "PayPal Payment",
    "Gift Purchase", "Donation", "Subscription Service", "Online Purchase"
  ]
};

const AMOUNT_RANGES = {
  Food: { min: 10, max: 150 },
  Transport: { min: 5, max: 80 },
  Bills: { min: 50, max: 300 },
  Entertainment: { min: 15, max: 100 },
  Shopping: { min: 20, max: 200 },
  Healthcare: { min: 30, max: 500 },
  Other: { min: 10, max: 150 }
};

export async function generateDemoData(storage: FileStorage): Promise<void> {
  const userId = "user_demo";

  // Create demo profile
  await storage.createProfile({
    userId,
    username: "demo",
    baselineIncome: "4000",
    spendingPattern: "steady",
    dyslexiaFontOptIn: false,
  });

  // Create demo settings
  await storage.createSettings({
    userId,
    fontSize: "medium",
    fontStyle: "normal",
    density: "comfortable",
    theme: "light",
    motionPref: "default",
    notificationPrefs: {},
  });

  // Create emergency contacts
  const emergencyContacts = [
    {
      userId,
      name: "Sarah Johnson",
      relation: "Sister",
      phone: "+1-555-0101",
      email: "sarah.j@email.com",
      methodPreference: "phone",
    },
    {
      userId,
      name: "Michael Chen",
      relation: "Best Friend",
      phone: "+1-555-0102",
      email: "michael.chen@email.com",
      methodPreference: "phone",
    },
    {
      userId,
      name: "Dr. Emily Rodriguez",
      relation: "Therapist",
      phone: "+1-555-0103",
      email: "dr.rodriguez@clinic.com",
      methodPreference: "email",
    }
  ];

  for (const contact of emergencyContacts) {
    await storage.createEmergencyContact(contact);
  }

  // Create sample tasks
  const now = new Date();
  const tasks = [
    {
      userId,
      title: "Pay rent",
      description: "Monthly rent payment due",
      dueDate: new Date(now.getFullYear(), now.getMonth(), 1),
      status: "todo" as const,
    },
    {
      userId,
      title: "Review monthly budget",
      description: "Check spending patterns and adjust budget",
      dueDate: new Date(now.getFullYear(), now.getMonth(), 15),
      status: "todo" as const,
    },
    {
      userId,
      title: "Schedule dental checkup",
      description: "6-month cleaning appointment",
      status: "todo" as const,
    },
    {
      userId,
      title: "Update emergency fund",
      description: "Transfer $200 to savings",
      dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
      status: "todo" as const,
    }
  ];

  for (const task of tasks) {
    await storage.createTask(task);
  }

  // Generate 60 days of transactions (1-2 months)
  const categories = Object.keys(MERCHANTS_BY_CATEGORY) as Array<keyof typeof MERCHANTS_BY_CATEGORY>;
  const transactions: InsertTransaction[] = [];

  for (let daysAgo = 0; daysAgo < 60; daysAgo++) {
    const transactionsPerDay = getRandomInt(3, 8);
    
    for (let i = 0; i < transactionsPerDay; i++) {
      const category = categories[getRandomInt(0, categories.length - 1)];
      const merchants = MERCHANTS_BY_CATEGORY[category];
      const merchant = merchants[getRandomInt(0, merchants.length - 1)];
      const range = AMOUNT_RANGES[category];
      const amount = getRandomAmount(range.min, range.max);
      const date = getRandomDate(daysAgo);

      transactions.push({
        userId,
        date,
        amount,
        currency: "USD",
        merchant,
        category,
      });
    }
  }

  transactions.sort(() => Math.random() - 0.5);
  
  for (const transaction of transactions) {
    await storage.createTransaction(transaction);
  }

  console.log(`✓ Demo data generated: ${transactions.length} transactions, ${tasks.length} tasks, ${emergencyContacts.length} emergency contacts`);
}

export const storage = new FileStorage();
