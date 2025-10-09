import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/lib/theme-provider";
import { useState, useEffect } from "react";

const getAdaptiveSettings = () => {
  if (typeof window === "undefined") {
    return { profile: "normal", fontStyle: "normal" };
  }
  const settingsJson = localStorage.getItem("adaptiveSettings");
  return settingsJson
    ? JSON.parse(settingsJson)
    : { profile: "normal", fontStyle: "normal" };
};

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { theme, setTheme, fontSize, setFontSize } = useTheme();
  const [dyslexicFont, setDyslexicFont] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [adaptiveProfile, setAdaptiveProfile] = useState("normal");

  useEffect(() => {
    if (open) {
      const surveySettings = getAdaptiveSettings();
      setAdaptiveProfile(surveySettings.profile);
      const savedDyslexic = localStorage.getItem("dyslexicFont") === "true";
      const savedContrast = localStorage.getItem("highContrast") === "true";
      setDyslexicFont(savedDyslexic || surveySettings.fontStyle === "dyslexic");
      setHighContrast(savedContrast);
    }
  }, [open]);

  useEffect(() => {
    document.documentElement.classList.toggle("font-dyslexic", dyslexicFont);
    localStorage.setItem("dyslexicFont", dyslexicFont ? "true" : "false");
  }, [dyslexicFont]);

  useEffect(() => {
    document.documentElement.classList.toggle("high-contrast", highContrast);
    localStorage.setItem("highContrast", highContrast ? "true" : "false");
  }, [highContrast]);

  const handleReset = () => {
    const surveyDefaults = getAdaptiveSettings();
    setDyslexicFont(surveyDefaults.fontStyle === "dyslexic");
    setHighContrast(false);
    setTheme("system");
    setFontSize("medium");
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Preferences
          </DialogTitle>
          <DialogDescription>
            Your UI profile is set to{" "}
            <span className="font-bold capitalize">{adaptiveProfile}</span>. You
            can manually override settings below.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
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

          <section className="space-y-4 border-t pt-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="dyslexic-font" className="flex flex-col gap-1">
                <span>Dyslexia-Friendly Font</span>
                <span className="text-xs text-muted-foreground">
                  Applies a font that improves readability.
                </span>
              </Label>
              <Switch
                id="dyslexic-font"
                checked={dyslexicFont}
                onCheckedChange={setDyslexicFont}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="high-contrast" className="flex flex-col gap-1">
                <span>High Contrast Mode</span>
                <span className="text-xs text-muted-foreground">
                  Enhances visibility with stronger colors.
                </span>
              </Label>
              <Switch
                id="high-contrast"
                checked={highContrast}
                onCheckedChange={setHighContrast}
              />
            </div>
          </section>

          <div className="pt-4 flex justify-end">
            <Button variant="outline" onClick={handleReset}>
              Reset to Survey Defaults
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
