import { Moon, Sun, Settings, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme-provider";
import { useState } from "react";
import { SettingsModal } from "@/components/SettingsModal";

export function Header() {
  const { theme, setTheme } = useTheme();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return (
    <>
      <header className="h-16 border-b bg-background px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-semibold text-lg">
            FG
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight" data-testid="text-app-title">
              FinGuide
            </h1>
            <p className="text-xs text-muted-foreground">Designed for every mind to manage money with clarity</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            data-testid="button-theme-toggle"
            aria-label="Toggle theme"
          >
            {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSettingsOpen(true)}
            data-testid="button-settings"
            aria-label="Open settings"
          >
            <Settings className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" data-testid="button-profile" aria-label="Profile">
            <User className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
