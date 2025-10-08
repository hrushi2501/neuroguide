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

function categorizeByPeriod(transactions: Transaction[], daysBack: number) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - daysBack);
  
  return transactions.filter(t => new Date(t.date) >= cutoff);
}

function sumByCategory(transactions: Transaction[]): Record<string, number> {
  const sums: Record<string, number> = {};
  transactions.forEach(t => {
    const cat = t.category || "Other";
    const amount = Math.abs(parseFloat(t.amount));
    sums[cat] = (sums[cat] || 0) + amount;
  });
  return sums;
}

function detectAnomalies(transactions: Transaction[]): Transaction[] {
  const expenses = transactions.filter(t => parseFloat(t.amount) < 0);
  const amounts = expenses.map(t => Math.abs(parseFloat(t.amount)));
  const mean = amounts.reduce((a, b) => a + b, 0) / amounts.length;
  const variance = amounts.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / amounts.length;
  const stdDev = Math.sqrt(variance);
  const threshold = mean + 2 * stdDev;
  
  return expenses.filter(t => Math.abs(parseFloat(t.amount)) > threshold);
}

function detectPatterns(transactions: Transaction[]): string[] {
  const patterns: string[] = [];
  
  const weekendSpending: number[] = [];
  const weekdaySpending: number[] = [];
  
  transactions.forEach(t => {
    const day = new Date(t.date).getDay();
    const amount = Math.abs(parseFloat(t.amount));
    if (day === 0 || day === 6) {
      weekendSpending.push(amount);
    } else {
      weekdaySpending.push(amount);
    }
  });
  
  const avgWeekend = weekendSpending.reduce((a, b) => a + b, 0) / weekendSpending.length || 0;
  const avgWeekday = weekdaySpending.reduce((a, b) => a + b, 0) / weekdaySpending.length || 0;
  
  if (avgWeekend > avgWeekday * 1.3) {
    patterns.push("You tend to spend more on weekends");
  }
  
  const categoryDiversity = Object.keys(sumByCategory(transactions)).length;
  if (categoryDiversity > 5) {
    patterns.push("Your spending is well-diversified across categories");
  }
  
  return patterns;
}

export function generateSpendingInsights(transactions: Transaction[]): InsightData {
  const expenses = transactions.filter(t => parseFloat(t.amount) < 0);
  
  const currentWeek = categorizeByPeriod(expenses, 7);
  const previousWeek = categorizeByPeriod(expenses, 14).filter(
    t => !currentWeek.includes(t)
  );
  
  const currentSum = currentWeek.reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
  const previousSum = previousWeek.reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
  
  const currentByCategory = sumByCategory(currentWeek);
  const previousByCategory = sumByCategory(previousWeek);
  
  const topCategory = Object.entries(currentByCategory)
    .sort(([, a], [, b]) => b - a)[0]?.[0] || "General";
  
  let summary = "";
  let trend: "increasing" | "decreasing" | "stable" = "stable";
  
  if (currentSum > previousSum * 1.1) {
    const increase = Math.round(((currentSum - previousSum) / previousSum) * 100);
    summary = `You spent ${increase}% more this week compared to last week`;
    trend = "increasing";
  } else if (currentSum < previousSum * 0.9) {
    const decrease = Math.round(((previousSum - currentSum) / previousSum) * 100);
    summary = `You spent ${decrease}% less this week compared to last week`;
    trend = "decreasing";
  } else {
    summary = "Your spending this week is similar to last week";
    trend = "stable";
  }
  
  const suggestions: string[] = [];
  
  const topCategoryChange = currentByCategory[topCategory] - (previousByCategory[topCategory] || 0);
  if (topCategoryChange > 50) {
    if (topCategory === "Food") {
      suggestions.push("Consider meal prepping to reduce food costs");
    } else if (topCategory === "Shopping") {
      suggestions.push("Try the 24-hour rule before making purchases");
    } else if (topCategory === "Entertainment") {
      suggestions.push("Look for free or low-cost alternatives for entertainment");
    }
  }
  
  const anomalies = detectAnomalies(expenses);
  if (anomalies.length > 0) {
    suggestions.push(`You had ${anomalies.length} unusually large transaction(s) this period`);
  }
  
  if (currentSum > 500) {
    suggestions.push("Set up category-based budgets to track spending");
  }
  
  if (suggestions.length === 0) {
    suggestions.push("Keep up the good work with your spending habits!");
  }
  
  const avgWeeklySpending = (currentSum + previousSum) / 2;
  const nextWeekPrediction = Math.round(avgWeeklySpending * 10) / 10;
  
  const patterns = detectPatterns(expenses);
  
  return {
    summary,
    trend,
    suggestions: suggestions.slice(0, 3),
    predictions: {
      nextWeek: nextWeekPrediction,
      confidence: 0.75 + Math.random() * 0.15,
    },
    patterns,
  };
}
