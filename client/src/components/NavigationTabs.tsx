import {
  Home,
  DollarSign,
  CheckSquare,
  Bot,
  Layout,
  TrendingUp,
  Heart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CalmModeToggle } from "@/components/CalmModeToggle";
import { useCalmMode } from "@/contexts/CalmModeContext";

interface Tab {
  id: string;
  label: string;
  icon: React.ReactNode;
  hideInCalmMode?: boolean;
}

const tabs: Tab[] = [
  { id: "home", label: "Home", icon: <Home className="h-4 w-4" /> },
  {
    id: "finances",
    label: "Finances",
    icon: <DollarSign className="h-4 w-4" />,
  },
  {
    id: "tasks",
    label: "Tasks",
    icon: <CheckSquare className="h-4 w-4" />,
    hideInCalmMode: true,
  },
  {
    id: "ai-assistant",
    label: "AI Assistant",
    icon: <Bot className="h-4 w-4" />,
    hideInCalmMode: true,
  },
  {
    id: "cognitive",
    label: "Cognitive Mode",
    icon: <Layout className="h-4 w-4" />,
    hideInCalmMode: true,
  },
  {
    id: "insights",
    label: "Insights",
    icon: <TrendingUp className="h-4 w-4" />,
  },
];

interface NavigationTabsProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
  onPanicClick: () => void;
}

export function NavigationTabs({
  activeTab,
  onTabChange,
  onPanicClick,
}: NavigationTabsProps) {
  const { isCalmMode } = useCalmMode();

  const visibleTabs = isCalmMode
    ? tabs.filter((tab) => !tab.hideInCalmMode)
    : tabs;

  return (
    <nav className="h-14 border-b bg-card px-4 flex items-center justify-between gap-4">
      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto">
        {visibleTabs.map((tab) => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? "default" : "ghost"}
            className={`flex items-center gap-2 min-w-fit ${
              isCalmMode ? "transition-none" : "transition-all"
            }`}
            onClick={() => onTabChange(tab.id)}
            data-testid={`button-tab-${tab.id}`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </Button>
        ))}
      </div>

      {/* Right Side: Calm Toggle + Panic Button */}
      <div className="flex items-center gap-3">
        <CalmModeToggle />

        <Button
          onClick={onPanicClick}
          variant="outline"
          size="sm"
          className={`flex items-center gap-2 rounded-full border-purple-500/40 
            bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 
            ${isCalmMode ? "transition-none" : "transition-all"}`}
          data-testid="button-panic-navbar"
        >
          <Heart className="h-4 w-4" />
          <span className="hidden sm:inline font-medium">Panic</span>
        </Button>
      </div>
    </nav>
  );
}
