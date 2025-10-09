import { ReactNode, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Home, DollarSign, BarChart3, CheckSquare, Users, Settings as SettingsIcon, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "./Header";
import { PanicButton } from "./PanicButton";
import { PanicOverlay } from "./PanicOverlay";
import { ChatbotWidget } from "./ChatbotWidget";
import { CalmModePopup } from "./CalmModePopup";
import { CalmModeToggle } from "./CalmModeToggle";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { useCalmMode } from "@/contexts/CalmModeContext";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [location] = useLocation();
  const { user } = useAuth();
  const [panicOverlayOpen, setPanicOverlayOpen] = useState(false);
  const [stressDetected, setStressDetected] = useState(false);
  const { showPanicOverlay, dismissPanicOverlay, isCalmMode, toggleCalmMode } = useCalmMode();

  const { data: emergencyContacts = [] } = useQuery<any[]>({
    queryKey: ["/api/emergency-contacts", user?.id],
    enabled: !!user?.id,
  });

  useEffect(() => {
    if (showPanicOverlay && !isCalmMode) {
      toggleCalmMode();
    }
  }, [showPanicOverlay, isCalmMode, toggleCalmMode]);

  const isOverlayOpen = panicOverlayOpen || showPanicOverlay;

  const handleCloseOverlay = () => {
    setPanicOverlayOpen(false);
    if (showPanicOverlay) {
      dismissPanicOverlay();
    }
  };

  const navItems = [
    { path: "/home", label: "Home", icon: Home },
    { path: "/finances", label: "Finances", icon: DollarSign },
    { path: "/insights", label: "Insights", icon: BarChart3 },
    { path: "/tasks", label: "Tasks", icon: CheckSquare },
    { path: "/community", label: "Community", icon: Users },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Navigation Bar - Responsive */}
      <nav className="border-b overflow-x-auto">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between gap-2">
            {/* Mobile: Icon-only nav, Desktop: Full nav */}
            <div className="flex gap-1 sm:gap-2 flex-1 min-w-0">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.path;
                return (
                  <Link key={item.path} href={item.path}>
                    <Button
                      variant={isActive ? "default" : "ghost"}
                      className="gap-2 whitespace-nowrap"
                      size="sm"
                      data-testid={`nav-${item.label.toLowerCase()}`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="hidden md:inline">{item.label}</span>
                    </Button>
                  </Link>
                );
              })}
            </div>
            {/* Right side controls */}
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <CalmModeToggle />
              <Button
                size="sm"
                variant="outline"
                className="gap-2 border-purple-400/30 text-purple-600 dark:text-purple-400"
                onClick={() => setPanicOverlayOpen(true)}
                data-testid="button-panic"
                aria-label="Panic button - Get immediate help"
              >
                <Heart className="h-4 w-4 fill-current" />
                <span className="hidden sm:inline">Help</span>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content - Responsive padding */}
      <main className="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>

      {/* Fixed Components */}
      <PanicOverlay 
        open={isOverlayOpen} 
        onClose={handleCloseOverlay}
      />
      <CalmModePopup />
      <ChatbotWidget />
    </div>
  );
}
