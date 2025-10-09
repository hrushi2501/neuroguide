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
      
      {/* Navigation Bar */}
      <nav className="border-b">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.path;
                return (
                  <Link key={item.path} href={item.path}>
                    <Button
                      variant={isActive ? "default" : "ghost"}
                      className="gap-2"
                      data-testid={`nav-${item.label.toLowerCase()}`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                  </Link>
                );
              })}
            </div>
            <div className="flex items-center gap-4">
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

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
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
