import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { categorizeTransaction, initializeCategories } from "./lib/categorizer";
import { insertTransactionSchema, insertTaskSchema, insertPanicEventSchema, insertProfileSchema, insertEmergencyContactSchema, insertSettingsSchema, signupSchema, loginSchema } from "@shared/schema";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateSpendingInsights } from "./ml-insights";
import { hashPassword, verifyPassword, generateUserId } from "./lib/auth";

// Initialize Gemini AI
const genAI = process.env.GEMINI_API_KEY 
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Initialize categories on startup
  try {
    const existingCategories = await storage.getCategories();
    if (existingCategories.length === 0) {
      const defaultCategories = initializeCategories();
      for (const category of defaultCategories) {
        await storage.createCategory(category);
      }
    }
  } catch (error) {
    console.error("Error initializing categories:", error);
  }

  // Authentication routes
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const validated = signupSchema.parse(req.body);
      
      // Check if email already exists
      const existingEmail = await storage.getProfileByEmail(validated.email);
      if (existingEmail) {
        return res.status(400).json({ error: "Email already registered" });
      }

      // Check if username already exists
      const existingUsername = await storage.getProfileByUsername(validated.username);
      if (existingUsername) {
        return res.status(400).json({ error: "Username already taken" });
      }

      // Hash password
      const passwordHash = await hashPassword(validated.password);
      const userId = generateUserId();

      // Create profile with hashed password
      const profile = await storage.createProfile({
        userId,
        username: validated.username,
        email: validated.email,
        passwordHash,
        baselineIncome: validated.baselineIncome,
        currentBalance: validated.currentBalance,
        spendingPattern: validated.spendingPattern,
        surveyResult: validated.surveyResult,
        dyslexiaFontOptIn: validated.dyslexiaFontOptIn,
      });

      // Create default settings
      await storage.createSettings({
        userId,
        fontSize: "medium",
        fontStyle: "normal",
        density: "comfortable",
        theme: "light",
        motionPref: "default",
        notificationPrefs: {},
      });

      // Return profile without password hash
      const { passwordHash: _, ...profileWithoutPassword } = profile;
      res.status(201).json({ user: profileWithoutPassword });
    } catch (error: any) {
      console.error("Error during signup:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Signup failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const validated = loginSchema.parse(req.body);

      // Try to find user by email or username
      let profile = await storage.getProfileByEmail(validated.emailOrUsername);
      
      // If not found by email, try username
      if (!profile) {
        profile = await storage.getProfileByUsername(validated.emailOrUsername);
      }

      if (!profile) {
        return res.status(401).json({ error: "Invalid email/username or password" });
      }

      // Verify password
      const isValid = await verifyPassword(validated.password, profile.passwordHash);
      if (!isValid) {
        return res.status(401).json({ error: "Invalid email/username or password" });
      }

      // Return profile without password hash
      const { passwordHash: _, ...profileWithoutPassword } = profile;
      res.json({ user: profileWithoutPassword });
    } catch (error: any) {
      console.error("Error during login:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Profile routes
  app.get("/api/profile", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      const profile = await storage.getProfile(userId);
      res.json(profile || null);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  app.get("/api/profile/by-username", async (req, res) => {
    try {
      const username = req.query.username as string;
      if (!username) {
        return res.status(400).json({ error: "username is required" });
      }
      
      const profile = await storage.getProfileByUsername(username);
      if (!profile) {
        return res.status(404).json({ error: "User not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error fetching profile by username:", error);
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  // Note: Profile creation is now handled through /api/auth/signup
  // This endpoint is kept for backward compatibility but not recommended
  app.post("/api/profile", async (req, res) => {
    res.status(400).json({ 
      error: "Please use /api/auth/signup to create a new account" 
    });
  });

  app.patch("/api/profile", async (req, res) => {
    try {
      const { userId, baselineIncome } = req.body;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      // Get existing profile
      const existingProfile = await storage.getProfile(userId);
      if (!existingProfile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      
      // Update profile with new income
      const updates: any = {};
      if (baselineIncome !== undefined) {
        updates.baselineIncome = baselineIncome;
      }
      
      const updatedProfile = await storage.updateProfile(userId, updates);
      if (!updatedProfile) {
        return res.status(404).json({ error: "Failed to update profile" });
      }
      const { passwordHash: _, ...profileWithoutPassword } = updatedProfile;
      res.json(profileWithoutPassword);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  // Settings routes
  app.get("/api/settings", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      const settings = await storage.getSettings(userId);
      res.json(settings || null);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.patch("/api/settings", async (req, res) => {
    try {
      const { userId, ...updates } = req.body;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      const settings = await storage.updateSettings(userId, updates);
      res.json(settings);
    } catch (error) {
      console.error("Error updating settings:", error);
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  // Transaction routes
  app.get("/api/transactions", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      const limit = parseInt(req.query.limit as string) || 50;
      
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      const transactions = await storage.getTransactions(userId, limit);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  app.post("/api/transactions", async (req, res) => {
    try {
      const validated = insertTransactionSchema.parse(req.body);
      
      // Auto-categorize if no category provided
      if (!validated.category) {
        const { category } = categorizeTransaction(validated.merchant, validated.note || undefined);
        validated.category = category;
      }
      
      const transaction = await storage.createTransaction(validated);
      res.json(transaction);
    } catch (error) {
      console.error("Error creating transaction:", error);
      res.status(500).json({ error: "Failed to create transaction" });
    }
  });

  // Task routes
  app.get("/api/tasks", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      const tasks = await storage.getTasks(userId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const validated = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(validated);
      res.json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(500).json({ error: "Failed to create task" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { userId, ...updates } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      const task = await storage.updateTask(id, userId, updates);
      res.json(task);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({ error: "Failed to update task" });
    }
  });

  // Emergency contacts routes
  app.get("/api/emergency-contacts", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      const contacts = await storage.getEmergencyContacts(userId);
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching emergency contacts:", error);
      res.status(500).json({ error: "Failed to fetch emergency contacts" });
    }
  });

  app.post("/api/emergency-contacts", async (req, res) => {
    try {
      const validated = insertEmergencyContactSchema.parse(req.body);
      const contact = await storage.createEmergencyContact(validated);
      res.json(contact);
    } catch (error) {
      console.error("Error creating emergency contact:", error);
      res.status(500).json({ error: "Failed to create emergency contact" });
    }
  });

  // Panic button route
  app.post("/api/panic", async (req, res) => {
    try {
      const validated = insertPanicEventSchema.parse(req.body);
      const event = await storage.createPanicEvent(validated);
      
      // Return emergency contacts
      const contacts = await storage.getEmergencyContacts(validated.userId);
      
      res.json({ event, contacts });
    } catch (error) {
      console.error("Error logging panic event:", error);
      res.status(500).json({ error: "Failed to log panic event" });
    }
  });

  // AI Chat route
  app.post("/api/chat", async (req, res) => {
    try {
      const { userId, message, conversationHistory } = req.body;
      
      if (!userId || !message) {
        return res.status(400).json({ error: "userId and message are required" });
      }

      if (!genAI) {
        return res.json({
          response: "I'm currently unavailable. The AI assistant requires a Gemini API key to be configured.",
          fallback: true
        });
      }

      // Build safe context - only include aggregated, non-sensitive data
      const recentTransactions = await storage.getTransactions(userId, 5);
      const profile = await storage.getProfile(userId);
      
      // Redact sensitive data - only use categories and general patterns
      const categorySpending = recentTransactions.reduce((acc, t) => {
        const cat = t.category || "Other";
        acc[cat] = (acc[cat] || 0) + parseFloat(t.amount);
        return acc;
      }, {} as Record<string, number>);

      const contextPrompt = `You are a helpful, calm financial assistant for FinGuide, a neurodivergent-friendly finance app.

User Context (anonymized):
- Income pattern: ${profile?.spendingPattern || "variable"}
- Recent spending by category: ${JSON.stringify(categorySpending)}
- Total recent transactions: ${recentTransactions.length}

Important Guidelines:
- Be supportive, clear, and concise
- Avoid financial advice that requires regulation
- Focus on explaining patterns and offering organizational tips
- Use simple language
- Be empathetic and non-judgmental

User question: ${message}`;

      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      const result = await model.generateContent(contextPrompt);
      const response = result.response;
      const text = response.text();

      // Simple stress detection - check for anxiety keywords
      const stressKeywords = ["anxious", "worried", "stressed", "overwhelmed", "panic", "scared", "help"];
      const messageContainsStress = stressKeywords.some(keyword => 
        message.toLowerCase().includes(keyword)
      );

      res.json({ 
        response: text,
        stressDetected: messageContainsStress,
        fallback: false
      });
    } catch (error) {
      console.error("Error in AI chat:", error);
      res.json({
        response: "I'm having trouble processing that right now. How about we focus on your recent spending patterns? Would you like to see a breakdown of your transactions?",
        fallback: true,
        stressDetected: false
      });
    }
  });

  // Community routes
  app.get("/api/community", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const posts = await storage.getCommunityPosts(limit);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching community posts:", error);
      res.status(500).json({ error: "Failed to fetch community posts" });
    }
  });

  // ML Insights route
  app.get("/api/insights/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      // Get user's transactions for analysis
      const transactions = await storage.getTransactions(userId, 100);
      
      // Generate insights using ML service
      const insights = generateSpendingInsights(transactions);
      
      res.json(insights);
    } catch (error) {
      console.error("Error generating insights:", error);
      res.status(500).json({ error: "Failed to generate insights" });
    }
  });

  // n8n Webhook Integration for Bill Export and Reminders
  app.post("/api/n8n/export-bills", async (req, res) => {
    try {
      const { userId, n8nWebhookUrl } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      if (!n8nWebhookUrl) {
        return res.status(400).json({ error: "n8nWebhookUrl is required" });
      }

      // Get user profile
      const profile = await storage.getProfile(userId);
      if (!profile) {
        return res.status(404).json({ error: "User not found" });
      }

      // Get transactions (filter for bills category)
      const transactions = await storage.getTransactions(userId, 100);
      const billTransactions = transactions.filter(t => 
        t.category?.toLowerCase() === 'bills' || 
        t.merchant?.toLowerCase().includes('bill') ||
        t.merchant?.toLowerCase().includes('rent') ||
        t.merchant?.toLowerCase().includes('insurance')
      );

      // Get tasks (filter for bill-related tasks)
      const tasks = await storage.getTasks(userId);
      const billTasks = tasks.filter(t => 
        t.title.toLowerCase().includes('bill') || 
        t.title.toLowerCase().includes('pay') ||
        t.title.toLowerCase().includes('rent')
      );

      // Prepare data for n8n/Google Sheets
      const billData = {
        user: {
          email: profile.email,
          username: profile.username,
          userId: profile.userId
        },
        bills: billTasks.map(task => ({
          name: task.title,
          description: task.description,
          dueDate: task.dueDate,
          status: task.status,
          createdAt: task.createdAt
        })),
        transactions: billTransactions.map(tx => ({
          merchant: tx.merchant,
          amount: tx.amount,
          date: tx.date,
          category: tx.category,
          note: tx.note
        })),
        exportedAt: new Date().toISOString()
      };

      // Send to n8n webhook
      const response = await fetch(n8nWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(billData)
      });

      if (!response.ok) {
        throw new Error(`n8n webhook failed: ${response.statusText}`);
      }

      res.json({ 
        message: "Bills exported successfully to n8n",
        billCount: billTasks.length,
        transactionCount: billTransactions.length
      });
    } catch (error: any) {
      console.error("Error exporting bills to n8n:", error);
      res.status(500).json({ error: "Failed to export bills", details: error.message });
    }
  });

  // n8n Webhook to receive bill reminders configuration
  app.post("/api/n8n/configure-reminders", async (req, res) => {
    try {
      const { userId, webhookUrl, reminderTimes } = req.body;
      
      if (!userId || !webhookUrl) {
        return res.status(400).json({ error: "userId and webhookUrl are required" });
      }

      // Store the webhook URL in user settings
      const settings = await storage.getSettings(userId);
      if (!settings) {
        return res.status(404).json({ error: "User settings not found" });
      }

      const updatedSettings = await storage.updateSettings(userId, {
        notificationPrefs: {
          ...(typeof settings.notificationPrefs === 'object' && settings.notificationPrefs !== null ? settings.notificationPrefs : {}),
          n8nWebhookUrl: webhookUrl,
          reminderTimes: reminderTimes || [24, 12] // Default: 24hr and 12hr before due
        }
      });

      res.json({ 
        message: "n8n reminder configuration saved successfully",
        settings: updatedSettings
      });
    } catch (error: any) {
      console.error("Error configuring n8n reminders:", error);
      res.status(500).json({ error: "Failed to configure reminders" });
    }
  });

  // Data management routes
  app.delete("/api/data/clear", async (req, res) => {
    try {
      await storage.clearAllData();
      res.json({ message: "All data cleared successfully" });
    } catch (error) {
      console.error("Error clearing data:", error);
      res.status(500).json({ error: "Failed to clear data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
