import type {
  Profile,
  Transaction,
  Task,
  Settings,
  EmergencyContact,
  Category,
} from "@shared/schema";
import { localStorageManager } from "./localStorage";

const CATEGORIES = [
  { name: "Food", color: "#FF6B6B" },
  { name: "Transport", color: "#4ECDC4" },
  { name: "Bills", color: "#FFE66D" },
  { name: "Entertainment", color: "#95E1D3" },
  { name: "Shopping", color: "#FF9999" },
  { name: "Healthcare", color: "#A8E6CF" },
  { name: "Other", color: "#B4A7D6" },
];

const MERCHANTS: Record<string, string[]> = {
  Food: [
    "Whole Foods",
    "Trader Joe's",
    "Starbucks",
    "Chipotle",
    "Pizza Hut",
    "McDonald's",
    "Subway",
    "Panera Bread",
  ],
  Transport: [
    "Uber",
    "Lyft",
    "Shell Gas",
    "Chevron",
    "Metro Card",
    "Parking Meter",
  ],
  Bills: [
    "Electric Company",
    "Internet Provider",
    "Water Utility",
    "Phone Bill",
    "Rent Payment",
  ],
  Entertainment: [
    "Netflix",
    "Spotify",
    "Movie Theater",
    "Concert Tickets",
    "Amazon Prime",
    "Gaming Store",
  ],
  Shopping: [
    "Amazon",
    "Target",
    "Walmart",
    "Best Buy",
    "IKEA",
    "Home Depot",
    "Clothing Store",
  ],
  Healthcare: [
    "CVS Pharmacy",
    "Doctor's Office",
    "Dentist",
    "Health Insurance",
    "Gym Membership",
  ],
  Other: [
    "Online Course",
    "Book Store",
    "Coffee Shop",
    "Pet Store",
    "Donation",
  ],
};

const AMOUNTS: Record<string, [number, number]> = {
  Food: [10, 150],
  Transport: [5, 80],
  Bills: [50, 300],
  Entertainment: [15, 100],
  Shopping: [20, 200],
  Healthcare: [30, 500],
  Other: [10, 150],
};

function randomAmount(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function randomDate(daysAgo: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(
    Math.floor(Math.random() * 24),
    Math.floor(Math.random() * 60),
    0,
    0,
  );
  return date;
}

function randomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

export function generateDemoData(): void {
  const userId = "user_demo";

  const profile: Profile = {
    id: `profile_${Date.now()}`,
    userId,
    username: "demo",
    baselineIncome: "4000",
    spendingPattern: "steady",
    surveyResult: null,
    dyslexiaFontOptIn: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const settings: Settings = {
    id: `settings_${Date.now()}`,
    userId,
    fontSize: "medium",
    fontStyle: "normal",
    density: "comfortable",
    theme: "light",
    motionPref: "default",
    notificationPrefs: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const categories: Category[] = CATEGORIES.map((cat, idx) => ({
    id: `cat_${Date.now()}_${idx}`,
    name: cat.name,
    color: cat.color,
    parentCategory: null,
  }));

  const transactions: Transaction[] = [];
  const daysToGenerate = 60;

  for (let day = 0; day < daysToGenerate; day++) {
    const transactionsPerDay = Math.floor(Math.random() * 6) + 3;

    for (let i = 0; i < transactionsPerDay; i++) {
      const category = randomElement(CATEGORIES);
      const merchant = randomElement(MERCHANTS[category.name]);
      const [min, max] = AMOUNTS[category.name];
      const amount = -randomAmount(min, max);

      transactions.push({
        id: `tx_${Date.now()}_${day}_${i}_${Math.random()}`,
        userId,
        amount: amount.toString(),
        currency: "USD",
        category: category.name,
        merchant: merchant,
        date: randomDate(day),
        tags: null,
        note: null,
        createdAt: new Date(),
      });
    }
  }

  const incomeTransactions = 2;
  for (let i = 0; i < incomeTransactions; i++) {
    transactions.push({
      id: `tx_income_${Date.now()}_${i}_${Math.random()}`,
      userId,
      amount: "4000",
      currency: "USD",
      category: "Income",
      merchant: "Monthly Salary",
      date: randomDate(i * 30),
      tags: null,
      note: null,
      createdAt: new Date(),
    });
  }

  transactions.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  const tasks: Task[] = [
    {
      id: `task_${Date.now()}_1`,
      userId,
      title: "Pay rent",
      description: "Monthly rent payment due",
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      status: "todo",
      recurrenceRule: null,
      reminderChannels: null,
      isRecurring: null,
      daysOfWeek: null,
      createdAt: new Date(),
    },
    {
      id: `task_${Date.now()}_2`,
      userId,
      title: "Review budget",
      description: "Check spending patterns and adjust budget",
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      status: "todo",
      recurrenceRule: null,
      reminderChannels: null,
      isRecurring: null,
      daysOfWeek: null,
      createdAt: new Date(),
    },
    {
      id: `task_${Date.now()}_3`,
      userId,
      title: "Schedule dental appointment",
      description: "Annual checkup",
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      status: "todo",
      recurrenceRule: null,
      reminderChannels: null,
      isRecurring: null,
      daysOfWeek: null,
      createdAt: new Date(),
    },
    {
      id: `task_${Date.now()}_4`,
      userId,
      title: "Update emergency fund",
      description: "Add this month's contribution",
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: "done",
      recurrenceRule: null,
      reminderChannels: null,
      isRecurring: null,
      daysOfWeek: null,
      createdAt: new Date(),
    },
  ];

  const emergencyContacts: EmergencyContact[] = [
    {
      id: `contact_${Date.now()}_1`,
      userId,
      name: "Sarah Johnson",
      relation: "Sister",
      phone: "+1-555-0123",
      email: "sarah.j@email.com",
      methodPreference: "phone",
      createdAt: new Date(),
    },
    {
      id: `contact_${Date.now()}_2`,
      userId,
      name: "Michael Chen",
      relation: "Best Friend",
      phone: "+1-555-0456",
      email: "mike.chen@email.com",
      methodPreference: "phone",
      createdAt: new Date(),
    },
    {
      id: `contact_${Date.now()}_3`,
      userId,
      name: "Dr. Emily Rodriguez",
      relation: "Therapist",
      phone: "+1-555-0789",
      email: "dr.rodriguez@therapy.com",
      methodPreference: "email",
      createdAt: new Date(),
    },
  ];

  localStorageManager.setCurrentUserId(userId);
  localStorageManager.setProfile(profile);
  localStorageManager.setSettings(settings);
  localStorageManager.setCategories(categories);
  localStorageManager.setTransactions(transactions);
  localStorageManager.setTasks(tasks);
  localStorageManager.setEmergencyContacts(emergencyContacts);
  localStorageManager.setCommunityPosts([]);
}

export function initializeDemoData(): void {
  if (!localStorageManager.isInitialized()) {
    generateDemoData();
  }
}

export function resetDemoData(): void {
  localStorageManager.clearAllData();
  generateDemoData();
}
