import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/lib/theme-provider";
import { useState } from "react";
import { Palette } from "lucide-react";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { theme, setTheme, fontSize, setFontSize } = useTheme();

  // accent color management (local + persist to localStorage)
  const [accent, setAccent] = useState(
    typeof window !== "undefined"
      ? localStorage.getItem("accentColor") || "violet"
      : "violet",
  );

  const accentColors = [
    { name: "Violet", value: "violet" },
    { name: "Blue", value: "blue" },
    { name: "Green", value: "green" },
    { name: "Rose", value: "rose" },
    { name: "Amber", value: "amber" },
  ];

  const handleAccentChange = (value: string) => {
    setAccent(value);
    if (typeof window !== "undefined") {
      localStorage.setItem("accentColor", value);
      document.documentElement.style.setProperty(
        "--accent-color",
        `var(--${value}-500)`,
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-2xl border shadow-lg bg-background/95 backdrop-blur">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-foreground">
            Preferences & Accessibility
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* 🎨 Theme Selection */}
          <section className="space-y-3">
            <Label>Theme</Label>
            <div className="flex gap-2">
              {(["light", "dark", "system"] as const).map((mode) => (
                <Button
                  key={mode}
                  variant={theme === mode ? "default" : "outline"}
                  onClick={() => setTheme(mode)}
                  className="flex-1 capitalize"
                >
                  {mode}
                </Button>
              ))}
            </div>
          </section>

          {/* 🔤 Font Size */}
          <section className="space-y-3">
            <Label>Font Size</Label>
            <div className="grid grid-cols-4 gap-2">
              {(["small", "medium", "large", "xl"] as const).map((size) => (
                <Button
                  key={size}
                  variant={fontSize === size ? "default" : "outline"}
                  onClick={() => setFontSize(size)}
                  className="capitalize"
                >
                  {size === "xl" ? "XL" : size}
                </Button>
              ))}
            </div>
          </section>

          {/* 🦋 Accent Color */}
          <section className="space-y-3">
            <Label>Accent Color</Label>
            <div className="flex gap-2 flex-wrap">
              {accentColors.map((color) => (
                <button
                  key={color.value}
                  onClick={() => handleAccentChange(color.value)}
                  className={`w-8 h-8 rounded-full border-2 ${
                    accent === color.value
                      ? "border-primary"
                      : "border-transparent"
                  } bg-${color.value}-500`}
                  aria-label={`Select ${color.name} accent`}
                />
              ))}
            </div>
          </section>

          {/* ♿ High Contrast */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="contrast">High Contrast</Label>
              <Switch
                id="contrast"
                checked={document.documentElement.classList.contains(
                  "high-contrast",
                )}
                onCheckedChange={(checked) => {
                  document.documentElement.classList.toggle(
                    "high-contrast",
                    checked,
                  );
                  localStorage.setItem(
                    "highContrast",
                    checked ? "true" : "false",
                  );
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Enhances visibility with stronger contrasts and outlines.
            </p>
          </section>

          {/* 🪄 Reset Button */}
          <div className="pt-4 flex justify-end">
            <Button
              variant="outline"
              onClick={() => {
                setTheme("system");
                setFontSize("medium");
                setAccent("violet");
                localStorage.removeItem("accentColor");
                localStorage.removeItem("highContrast");
              }}
            >
              Reset to Default
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
