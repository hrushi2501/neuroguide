// Rule-based transaction categorization system
// In production, this would be enhanced with ML models

interface CategoryRule {
  keywords: string[];
  category: string;
}

const categoryRules: CategoryRule[] = [
  {
    keywords: ["walmart", "target", "whole foods", "safeway", "kroger", "trader joe", "grocery", "supermarket", "market"],
    category: "Food"
  },
  {
    keywords: ["uber", "lyft", "taxi", "gas", "shell", "exxon", "chevron", "bp", "parking", "metro", "transit"],
    category: "Transport"
  },
  {
    keywords: ["netflix", "spotify", "hulu", "disney", "hbo", "prime video", "cinema", "movie", "theater", "concert"],
    category: "Entertainment"
  },
  {
    keywords: ["electric", "water", "internet", "phone", "att", "verizon", "t-mobile", "utility", "rent", "mortgage"],
    category: "Bills"
  },
  {
    keywords: ["amazon", "ebay", "mall", "clothing", "shoes", "nike", "adidas", "zara", "h&m", "store"],
    category: "Shopping"
  },
  {
    keywords: ["doctor", "hospital", "pharmacy", "cvs", "walgreens", "medical", "dental", "health"],
    category: "Healthcare"
  },
  {
    keywords: ["gym", "fitness", "yoga", "sports", "recreation"],
    category: "Fitness"
  },
];

export function categorizeTransaction(merchant: string, note?: string): { category: string; confidence: number } {
  const searchText = `${merchant} ${note || ""}`.toLowerCase();
  
  for (const rule of categoryRules) {
    for (const keyword of rule.keywords) {
      if (searchText.includes(keyword)) {
        return { category: rule.category, confidence: 0.85 };
      }
    }
  }
  
  return { category: "Other", confidence: 0.5 };
}

export function initializeCategories() {
  return [
    { name: "Food", parentCategory: null },
    { name: "Transport", parentCategory: null },
    { name: "Entertainment", parentCategory: null },
    { name: "Bills", parentCategory: null },
    { name: "Shopping", parentCategory: null },
    { name: "Healthcare", parentCategory: null },
    { name: "Fitness", parentCategory: null },
    { name: "Other", parentCategory: null },
  ];
}
