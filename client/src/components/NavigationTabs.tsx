import { Home, DollarSign, CheckSquare, Bot, Layout, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Tab {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const tabs: Tab[] = [
  { id: "home", label: "Home", icon: <Home className="h-4 w-4" /> },
  { id: "finances", label: "Finances", icon: <DollarSign className="h-4 w-4" /> },
  { id: "tasks", label: "Tasks", icon: <CheckSquare className="h-4 w-4" /> },
  { id: "ai-assistant", label: "AI Assistant", icon: <Bot className="h-4 w-4" /> },
  { id: "cognitive", label: "Cognitive Mode", icon: <Layout className="h-4 w-4" /> },
  { id: "insights", label: "Insights", icon: <TrendingUp className="h-4 w-4" /> },
];

interface NavigationTabsProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export function NavigationTabs({ activeTab, onTabChange }: NavigationTabsProps) {
  return (
    <nav className="h-14 border-b bg-card px-6 flex items-center justify-center gap-2 overflow-x-auto">
      {tabs.map((tab) => (
        <Button
          key={tab.id}
          variant={activeTab === tab.id ? "default" : "ghost"}
          className="flex items-center gap-2 min-w-fit"
          onClick={() => onTabChange(tab.id)}
          data-testid={`button-tab-${tab.id}`}
        >
          {tab.icon}
          <span className="hidden sm:inline">{tab.label}</span>
        </Button>
      ))}
    </nav>
  );
}
