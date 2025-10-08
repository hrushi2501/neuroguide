import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, TrendingUp, TrendingDown, Minus, Lightbulb, Brain, Target } from "lucide-react";
import { localStorageManager } from "@/lib/localStorage";
import { generateSpendingInsights, type InsightData } from "@/lib/mlInsights";
import type { Transaction } from "@shared/schema";

export function AIInsightBox() {
  const [showLoader, setShowLoader] = useState(true);
  const [insights, setInsights] = useState<InsightData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    const transactionData = localStorageManager.getTransactions();
    setTransactions(transactionData);
    
    const insightData = generateSpendingInsights(transactionData);
    setInsights(insightData);
    
    const timer = setTimeout(() => setShowLoader(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const getTrendIcon = () => {
    if (!insights) return null;
    
    switch (insights.trend) {
      case "increasing":
        return <TrendingUp className="h-6 w-6 text-destructive" data-testid="icon-trend-up" />;
      case "decreasing":
        return <TrendingDown className="h-6 w-6 text-chart-2" data-testid="icon-trend-down" />;
      default:
        return <Minus className="h-6 w-6 text-muted-foreground" data-testid="icon-trend-stable" />;
    }
  };

  const getTrendColor = () => {
    if (!insights) return "bg-muted";
    
    switch (insights.trend) {
      case "increasing":
        return "bg-destructive/10 text-destructive border-destructive/20";
      case "decreasing":
        return "bg-chart-2/10 text-chart-2 border-chart-2/20";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <Card className="hover-elevate" data-testid="card-ai-insights">
      <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          AI Spending Insights
        </CardTitle>
        {insights && (
          <Badge variant="outline" className={getTrendColor()}>
            {getTrendIcon()}
            <span className="ml-1 capitalize">{insights.trend}</span>
          </Badge>
        )}
      </CardHeader>
      <CardContent>
        {showLoader ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-3" data-testid="loading-insights">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Syncing AI insights...</p>
          </div>
        ) : insights ? (
          <div className="space-y-4">
            {/* Main Insight */}
            <div className="flex items-start gap-3">
              <Target className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
              <p className="text-lg font-semibold leading-relaxed" data-testid="text-insight-summary">
                {insights.summary}
              </p>
            </div>

            {/* Predictions */}
            {insights.predictions.nextWeek > 0 && (
              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-sm text-muted-foreground mb-1">Next Week Prediction</p>
                <p className="text-2xl font-bold" data-testid="text-prediction-amount">
                  ${insights.predictions.nextWeek.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {(insights.predictions.confidence * 100).toFixed(0)}% confidence
                </p>
              </div>
            )}

            {/* Smart Suggestions */}
            {insights.suggestions.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-chart-3" />
                  <p className="text-sm font-medium">Smart Suggestions</p>
                </div>
                <ul className="space-y-2">
                  {insights.suggestions.map((suggestion, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm" data-testid={`text-suggestion-${idx}`}>
                      <span className="text-primary mt-0.5">•</span>
                      <span className="text-muted-foreground">{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Patterns */}
            {insights.patterns.length > 0 && (
              <div className="pt-2 border-t space-y-2">
                <p className="text-sm font-medium">Spending Patterns</p>
                <div className="flex flex-wrap gap-2">
                  {insights.patterns.map((pattern, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs" data-testid={`badge-pattern-${idx}`}>
                      {pattern}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">
            No insights available yet
          </p>
        )}
      </CardContent>
    </Card>
  );
}
