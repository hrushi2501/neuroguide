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
}

// In-memory storage implementation
export class MemoryStorage implements IStorage {
  private profiles: Map<string, Profile> = new Map();
  private settings: Map<string, Settings> = new Map();
  private transactions: Transaction[] = [];
  private tasks: Task[] = [];
  private emergencyContacts: EmergencyContact[] = [];
  private panicEvents: PanicEvent[] = [];
  private communityPosts: CommunityPost[] = [];
  private categories: Category[] = [];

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
    return newProfile;
  }

  async updateProfile(userId: string, updates: Partial<InsertProfile>): Promise<Profile | undefined> {
    const existing = this.profiles.get(userId);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    this.profiles.set(userId, updated);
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
    return newSettings;
  }

  async updateSettings(userId: string, updates: Partial<InsertSettings>): Promise<Settings | undefined> {
    const existing = this.settings.get(userId);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    this.settings.set(userId, updated);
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
    return newTask;
  }

  async updateTask(id: string, userId: string, updates: Partial<InsertTask>): Promise<Task | undefined> {
    const index = this.tasks.findIndex(t => t.id === id && t.userId === userId);
    if (index === -1) return undefined;
    this.tasks[index] = { ...this.tasks[index], ...updates };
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
    return newCategory;
  }
}

export const storage = new MemoryStorage();
