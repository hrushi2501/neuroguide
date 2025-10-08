import type { Transaction } from "@shared/schema";

export interface InsightData {
  summary: string;
  trend: "increasing" | "decreasing" | "stable";
  suggestions: string[];
  predictions: {
    nextWeek: number;
    confidence: number;
  };
  patterns: string[];
}

// Helper to get week number
function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

// Helper to check if date is weekend
function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

// Compare spending periods
export function comparePeriods(currentWeek: Transaction[], previousWeek: Transaction[]): {
  percentageChange: number;
  categoryChanges: Record<string, number>;
} {
  const currentTotal = currentWeek.reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const previousTotal = previousWeek.reduce((sum, t) => sum + parseFloat(t.amount), 0);
  
  const percentageChange = previousTotal > 0 
    ? ((currentTotal - previousTotal) / previousTotal) * 100 
    : 0;

  // Calculate per-category changes
  const categoryChanges: Record<string, number> = {};
  
  const currentByCategory = currentWeek.reduce((acc, t) => {
    const cat = t.category || "Other";
    acc[cat] = (acc[cat] || 0) + parseFloat(t.amount);
    return acc;
  }, {} as Record<string, number>);

  const previousByCategory = previousWeek.reduce((acc, t) => {
    const cat = t.category || "Other";
    acc[cat] = (acc[cat] || 0) + parseFloat(t.amount);
    return acc;
  }, {} as Record<string, number>);

  const allCategories = new Set([
    ...Object.keys(currentByCategory),
    ...Object.keys(previousByCategory)
  ]);

  allCategories.forEach(cat => {
    const current = currentByCategory[cat] || 0;
    const previous = previousByCategory[cat] || 0;
    if (previous > 0) {
      categoryChanges[cat] = ((current - previous) / previous) * 100;
    } else if (current > 0) {
      categoryChanges[cat] = 100; // New spending category
    }
  });

  return { percentageChange, categoryChanges };
}

// Predict next week's spending
export function predictNextWeek(transactions: Transaction[]): { nextWeek: number; confidence: number } {
  if (transactions.length === 0) {
    return { nextWeek: 0, confidence: 0 };
  }

  // Get last 4 weeks of data
  const now = new Date();
  const fourWeeksAgo = new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000);
  
  const recentTransactions = transactions.filter(t => 
    new Date(t.date) >= fourWeeksAgo
  );

  if (recentTransactions.length === 0) {
    return { nextWeek: 0, confidence: 0 };
  }

  // Calculate weekly averages
  const weeklyTotals: Record<number, number> = {};
  recentTransactions.forEach(t => {
    const week = getWeekNumber(new Date(t.date));
    weeklyTotals[week] = (weeklyTotals[week] || 0) + parseFloat(t.amount);
  });

  const weeks = Object.values(weeklyTotals);
  const avgWeekly = weeks.reduce((sum, val) => sum + val, 0) / weeks.length;
  
  // Calculate variance for confidence
  const variance = weeks.reduce((sum, val) => sum + Math.pow(val - avgWeekly, 2), 0) / weeks.length;
  const stdDev = Math.sqrt(variance);
  const coefficientOfVariation = avgWeekly > 0 ? stdDev / avgWeekly : 1;
  
  // Confidence: higher when spending is consistent
  const confidence = Math.max(0.5, Math.min(0.95, 1 - coefficientOfVariation));

  return {
    nextWeek: Math.round(avgWeekly * 100) / 100,
    confidence: Math.round(confidence * 100) / 100
  };
}

// Detect spending anomalies
export function detectAnomalies(transactions: Transaction[]): Transaction[] {
  if (transactions.length < 5) return [];

  const amounts = transactions.map(t => parseFloat(t.amount));
  const avg = amounts.reduce((sum, val) => sum + val, 0) / amounts.length;
  const variance = amounts.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / amounts.length;
  const stdDev = Math.sqrt(variance);

  // Anomaly: more than 2 standard deviations above mean
  const threshold = avg + (2 * stdDev);
  
  return transactions.filter(t => parseFloat(t.amount) > threshold);
}

// Main insights generator
export function generateSpendingInsights(transactions: Transaction[]): InsightData {
  if (transactions.length === 0) {
    return {
      summary: "No spending data available yet",
      trend: "stable",
      suggestions: ["Add some transactions to get personalized insights"],
      predictions: { nextWeek: 0, confidence: 0 },
      patterns: []
    };
  }

  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  const currentWeek = transactions.filter(t => new Date(t.date) >= oneWeekAgo);
  const previousWeek = transactions.filter(t => {
    const date = new Date(t.date);
    return date >= twoWeeksAgo && date < oneWeekAgo;
  });

  const { percentageChange, categoryChanges } = comparePeriods(currentWeek, previousWeek);
  const predictions = predictNextWeek(transactions);
  const anomalies = detectAnomalies(transactions);

  // Determine trend
  let trend: "increasing" | "decreasing" | "stable" = "stable";
  if (percentageChange > 10) trend = "increasing";
  else if (percentageChange < -10) trend = "decreasing";

  // Generate summary
  let summary = "";
  const currentTotal = currentWeek.reduce((sum, t) => sum + parseFloat(t.amount), 0);
  
  if (Math.abs(percentageChange) < 5) {
    summary = `Your spending is stable at $${currentTotal.toFixed(2)} this week`;
  } else {
    const direction = percentageChange > 0 ? "more" : "less";
    const topCategory = Object.entries(categoryChanges)
      .sort(([, a], [, b]) => Math.abs(b) - Math.abs(a))[0];
    
    if (topCategory && Math.abs(topCategory[1]) > 20) {
      summary = `You spent ${Math.abs(Math.round(percentageChange))}% ${direction} on ${topCategory[0]} this week`;
    } else {
      summary = `You spent ${Math.abs(Math.round(percentageChange))}% ${direction} this week ($${currentTotal.toFixed(2)})`;
    }
  }

  // Generate suggestions
  const suggestions: string[] = [];
  
  // Category-based suggestions
  const categoryTotals = currentWeek.reduce((acc, t) => {
    const cat = t.category || "Other";
    acc[cat] = (acc[cat] || 0) + parseFloat(t.amount);
    return acc;
  }, {} as Record<string, number>);

  const sortedCategories = Object.entries(categoryTotals)
    .sort(([, a], [, b]) => b - a);

  if (sortedCategories[0]) {
    const [topCat, amount] = sortedCategories[0];
    const percentage = (amount / currentTotal) * 100;
    
    if (topCat === "Food" || topCat === "Dining") {
      if (percentage > 30) {
        suggestions.push("Try meal prepping to reduce food costs");
      } else {
        suggestions.push("Great job managing food expenses!");
      }
    } else if (topCat === "Shopping") {
      suggestions.push("Consider a 24-hour rule before non-essential purchases");
    } else if (topCat === "Entertainment") {
      suggestions.push("Look for free local events or streaming alternatives");
    } else if (topCat === "Transportation") {
      suggestions.push("Explore carpooling or public transit options");
    }
  }

  // Trend-based suggestions
  if (trend === "increasing") {
    suggestions.push("Set a weekly budget alert to stay on track");
  } else if (trend === "decreasing") {
    suggestions.push("You're doing great! Keep up the mindful spending");
  }

  // Anomaly-based suggestions
  if (anomalies.length > 0) {
    suggestions.push(`Watch out for unusual high-spend days (${anomalies.length} detected)`);
  }

  // Ensure we have at least 2 suggestions
  if (suggestions.length < 2) {
    suggestions.push("Track every transaction for better insights");
  }

  // Detect patterns
  const patterns: string[] = [];
  
  // Weekend spending pattern
  const weekendSpending = transactions
    .filter(t => isWeekend(new Date(t.date)))
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  
  const weekdaySpending = transactions
    .filter(t => !isWeekend(new Date(t.date)))
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const totalTransactions = transactions.length;
  const weekendTransactions = transactions.filter(t => isWeekend(new Date(t.date))).length;
  const weekdayTransactions = totalTransactions - weekendTransactions;

  if (weekendTransactions > 0 && weekdayTransactions > 0) {
    const avgWeekend = weekendSpending / weekendTransactions;
    const avgWeekday = weekdaySpending / weekdayTransactions;
    
    if (avgWeekend > avgWeekday * 1.3) {
      patterns.push("You tend to spend more on weekends");
    } else if (avgWeekday > avgWeekend * 1.3) {
      patterns.push("Your weekday spending is higher than weekends");
    }
  }

  // Morning vs evening pattern
  const morningSpending = transactions.filter(t => {
    const hour = new Date(t.date).getHours();
    return hour >= 6 && hour < 12;
  }).length;

  const eveningSpending = transactions.filter(t => {
    const hour = new Date(t.date).getHours();
    return hour >= 18 && hour < 24;
  }).length;

  if (morningSpending > totalTransactions * 0.4) {
    patterns.push("Most purchases happen in the morning");
  } else if (eveningSpending > totalTransactions * 0.4) {
    patterns.push("Evening is your primary spending time");
  }

  // Category consistency
  const uniqueCategories = new Set(transactions.map(t => t.category || "Other"));
  if (uniqueCategories.size <= 3 && transactions.length > 10) {
    patterns.push("Your spending is very focused on a few categories");
  } else if (uniqueCategories.size > 6) {
    patterns.push("You have diverse spending across many categories");
  }

  return {
    summary,
    trend,
    suggestions: suggestions.slice(0, 3), // Max 3 suggestions
    predictions,
    patterns
  };
}
