import { Moon, Sun, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme-provider";
import { useState } from "react";
import { SettingsModal } from "@/components/SettingsModal";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";

export function Header() {
  const { theme, setTheme } = useTheme();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { logout, user } = useAuth();
  const [, setLocation] = useLocation();

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  return (
    <>
      {/* HEADER CONTAINER */}
      <header className="h-16 border-b bg-gradient-to-r from-background via-muted/20 to-background px-6 flex items-center justify-between backdrop-blur-sm supports-[backdrop-filter]:bg-background/80">
        {/* LEFT: BRAND */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground font-bold shadow-sm">
            FG
          </div>
          <div className="leading-tight">
            <h1
              className="text-lg sm:text-xl font-semibold tracking-tight text-foreground"
              data-testid="text-app-title"
            >
              FinGuide
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Manage money with calm clarity
            </p>
          </div>
        </div>

        {/* RIGHT: ACTIONS */}
        <div className="flex items-center gap-2">
          {user && (
            <span
              className="text-sm text-muted-foreground hidden sm:inline-block"
              data-testid="text-username"
            >
              {user.username}
            </span>
          )}

          {/* THEME TOGGLE */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="hover:bg-primary/10 rounded-full transition-colors"
            data-testid="button-theme-toggle"
          >
            {theme === "light" ? (
              <Moon className="h-5 w-5 text-primary" />
            ) : (
              <Sun className="h-5 w-5 text-yellow-400" />
            )}
          </Button>

          {/* SETTINGS */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open settings"
            className="hover:bg-primary/10 rounded-full transition-colors"
            data-testid="button-settings"
          >
            <Settings className="h-5 w-5 text-muted-foreground" />
          </Button>

          {/* LOGOUT */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            aria-label="Logout"
            className="hover:bg-destructive/10 rounded-full transition-colors"
            data-testid="button-logout"
          >
            <LogOut className="h-5 w-5 text-muted-foreground" />
          </Button>
        </div>
      </header>

      {/* SETTINGS MODAL */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </>
  );
}
