import type {
  Profile,
  Transaction,
  Task,
  Settings,
  EmergencyContact,
  CommunityPost,
  CommunityReply,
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

function addReplyRecursively(
  replies: CommunityReply[],
  parentId: string,
  newReply: CommunityReply,
): boolean {
  for (const reply of replies) {
    if (reply.id === parentId) {
      if (!reply.replies) {
        reply.replies = [];
      }
      reply.replies.unshift(newReply);
      return true;
    }
    if (reply.replies?.length > 0) {
      if (addReplyRecursively(reply.replies, parentId, newReply)) {
        return true;
      }
    }
  }
  return false;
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
      const i = localStorage.getItem(key);
      return i ? JSON.parse(i) : defaultValue;
    } catch {
      return defaultValue;
    }
  }
  private setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error("Error saving to localStorage:", e);
    }
  }

  getCommunityPosts(): CommunityPost[] {
    const postsFromStorage = this.getItem<any[]>(
      STORAGE_KEYS.COMMUNITY_POSTS,
      [],
    );
    const hydrateData = (items: any[]): any[] => {
      return items.map((item) => ({
        ...item,
        createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
        voted: item.voted || null,
        replies: item.replies ? hydrateData(item.replies) : [],
      }));
    };
    return hydrateData(postsFromStorage).sort(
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
      content: censorContent(post.content),
      imageUrl: post.imageUrl || null,
      userId: null,
      score: 0,
      commentsCount: 0,
      moderatedFlag: false,
      createdAt: new Date(),
      replies: [],
      voted: null,
    };
    posts.unshift(newPost);
    this.setCommunityPosts(posts);
    return newPost;
  }

  addReply(
    parentId: string,
    postId: string,
    replyContent: string,
  ): CommunityPost[] {
    const posts = this.getCommunityPosts();
    const newReply: CommunityReply = {
      id: `reply_${Date.now()}`,
      postId,
      parentId,
      userId: null,
      content: censorContent(replyContent),
      createdAt: new Date(),
      score: 0,
      replies: [],
      voted: null,
    };
    for (const post of posts) {
      if (post.id === parentId) {
        if (!post.replies) {
          post.replies = [];
        }
        post.replies.unshift(newReply);
        post.commentsCount++;
        break;
      }
      if (addReplyRecursively(post.replies, parentId, newReply)) {
        post.commentsCount++;
        break;
      }
    }
    this.setCommunityPosts(posts);
    return posts;
  }

  vote(itemId: string, direction: "up" | "down"): CommunityPost[] {
    const posts = this.getCommunityPosts();
    let itemFound = false;
    const findAndVote = (items: any[]) => {
      for (const item of items) {
        if (item.id === itemId) {
          let scoreChange = 0;
          const currentVote = item.voted;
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
          item.score += scoreChange;
          itemFound = true;
          return;
        }
        if (item.replies) {
          findAndVote(item.replies);
          if (itemFound) return;
        }
      }
    };
    findAndVote(posts);
    this.setCommunityPosts(posts);
    return posts;
  }

  // --- Other Methods (Unchanged) ---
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
    const p = this.getItem<Profile | null>(STORAGE_KEYS.PROFILE, null);
    if (!p) return null;
    return {
      ...p,
      createdAt: p.createdAt ? new Date(p.createdAt) : new Date(),
      updatedAt: p.updatedAt ? new Date(p.updatedAt) : new Date(),
    };
  }
  setProfile(profile: Profile): void {
    this.setItem(STORAGE_KEYS.PROFILE, profile);
  }
  updateProfile(updates: Partial<InsertProfile>): Profile | null {
    const e = this.getProfile();
    if (!e) return null;
    const u = { ...e, ...updates, updatedAt: new Date() };
    this.setProfile(u);
    return u;
  }
  getSettings(): Settings | null {
    const s = this.getItem<Settings | null>(STORAGE_KEYS.SETTINGS, null);
    if (!s) return null;
    return {
      ...s,
      createdAt: s.createdAt ? new Date(s.createdAt) : new Date(),
      updatedAt: s.updatedAt ? new Date(s.updatedAt) : new Date(),
    };
  }
  setSettings(settings: Settings): void {
    this.setItem(STORAGE_KEYS.SETTINGS, settings);
  }
  updateSettings(updates: Partial<InsertSettings>): Settings | null {
    const e = this.getSettings();
    if (!e) return null;
    const u = { ...e, ...updates, updatedAt: new Date() };
    this.setSettings(u);
    return u;
  }
  getTransactions(): Transaction[] {
    const t = this.getItem<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
    return t
      .map((i) => ({
        ...i,
        date: new Date(i.date),
        createdAt: i.createdAt ? new Date(i.createdAt) : new Date(),
      }))
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }
  setTransactions(transactions: Transaction[]): void {
    this.setItem(STORAGE_KEYS.TRANSACTIONS, transactions);
  }
  addTransaction(transaction: InsertTransaction): Transaction {
    const txs = this.getTransactions();
    const n = {
      id: `tx_${Date.now()}`,
      ...transaction,
      currency: transaction.currency || "USD",
      category: transaction.category || null,
      tags: transaction.tags || null,
      note: transaction.note || null,
      createdAt: new Date(),
    };
    txs.push(n);
    this.setTransactions(txs);
    return n;
  }
  getTasks(): Task[] {
    const t = this.getItem<Task[]>(STORAGE_KEYS.TASKS, []);
    return t.map((i) => ({
      ...i,
      createdAt: i.createdAt ? new Date(i.createdAt) : null,
      dueDate: i.dueDate ? new Date(i.dueDate) : null,
    }));
  }
  setTasks(tasks: Task[]): void {
    this.setItem(STORAGE_KEYS.TASKS, tasks);
  }
  addTask(task: InsertTask): Task {
    const t = this.getTasks();
    const n: Task = {
      id: `task_${Date.now()}`,
      ...task,
      description: task.description || null,
      dueDate: task.dueDate || null,
      status: task.status || "todo",
      recurrenceRule: task.recurrenceRule || null,
      reminderChannels: task.reminderChannels || null,
      isRecurring: task.isRecurring ?? null,
      daysOfWeek: task.daysOfWeek ?? null,
      createdAt: new Date(),
    };
    t.push(n);
    this.setTasks(t);
    return n;
  }
  updateTask(id: string, updates: Partial<InsertTask>): Task | null {
    const t = this.getTasks();
    const i = t.findIndex((x) => x.id === id);
    if (i === -1) return null;
    t[i] = { ...t[i], ...updates };
    this.setTasks(t);
    return t[i];
  }
  getEmergencyContacts(): EmergencyContact[] {
    const c = this.getItem<EmergencyContact[]>(
      STORAGE_KEYS.EMERGENCY_CONTACTS,
      [],
    );
    return c.map((i) => ({
      ...i,
      createdAt: i.createdAt ? new Date(i.createdAt) : null,
    }));
  }
  setEmergencyContacts(contacts: EmergencyContact[]): void {
    this.setItem(STORAGE_KEYS.EMERGENCY_CONTACTS, contacts);
  }
  addEmergencyContact(contact: InsertEmergencyContact): EmergencyContact {
    const c = this.getEmergencyContacts();
    const n: EmergencyContact = {
      id: `contact_${Date.now()}`,
      ...contact,
      email: contact.email || null,
      methodPreference: contact.methodPreference || null,
      createdAt: new Date(),
    };
    c.push(n);
    this.setEmergencyContacts(c);
    return n;
  }
  getCategories(): Category[] {
    return this.getItem<Category[]>(STORAGE_KEYS.CATEGORIES, []);
  }
  setCategories(categories: Category[]): void {
    this.setItem(STORAGE_KEYS.CATEGORIES, categories);
  }
  addCategory(category: InsertCategory): Category {
    const c = this.getCategories();
    const e = c.find((x) => x.name === category.name);
    if (e) return e;
    const n = {
      id: `cat_${Date.now()}`,
      ...category,
      parentCategory: category.parentCategory || null,
    };
    c.push(n);
    this.setCategories(c);
    return n;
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
