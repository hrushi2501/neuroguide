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

const STORAGE_KEYS = {
  PROFILE: 'finguide_profile',
  SETTINGS: 'finguide_settings',
  TRANSACTIONS: 'finguide_transactions',
  TASKS: 'finguide_tasks',
  EMERGENCY_CONTACTS: 'finguide_emergency_contacts',
  COMMUNITY_POSTS: 'finguide_community_posts',
  CATEGORIES: 'finguide_categories',
  CURRENT_USER: 'finguide_current_user',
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
      console.error('Error saving to localStorage:', error);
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
    return this.getItem<Profile | null>(STORAGE_KEYS.PROFILE, null);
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
    return this.getItem<Settings | null>(STORAGE_KEYS.SETTINGS, null);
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
    return this.getItem<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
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
    return this.getItem<Task[]>(STORAGE_KEYS.TASKS, []);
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
      createdAt: new Date(),
    };
    tasks.push(newTask);
    this.setTasks(tasks);
    return newTask;
  }

  updateTask(id: string, updates: Partial<InsertTask>): Task | null {
    const tasks = this.getTasks();
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return null;
    tasks[index] = { ...tasks[index], ...updates };
    this.setTasks(tasks);
    return tasks[index];
  }

  getEmergencyContacts(): EmergencyContact[] {
    return this.getItem<EmergencyContact[]>(STORAGE_KEYS.EMERGENCY_CONTACTS, []);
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
    return this.getItem<CommunityPost[]>(STORAGE_KEYS.COMMUNITY_POSTS, []);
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
    };
    posts.unshift(newPost);
    this.setCommunityPosts(posts);
    return newPost;
  }

  getCategories(): Category[] {
    return this.getItem<Category[]>(STORAGE_KEYS.CATEGORIES, []);
  }

  setCategories(categories: Category[]): void {
    this.setItem(STORAGE_KEYS.CATEGORIES, categories);
  }

  addCategory(category: InsertCategory): Category {
    const categories = this.getCategories();
    const existing = categories.find(c => c.name === category.name);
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
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }

  isInitialized(): boolean {
    return this.getProfile() !== null;
  }
}

export const localStorageManager = new LocalStorageManager();
