import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme-provider";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { theme, setTheme, fontSize, setFontSize, fontStyle, setFontStyle, motionReduced, setMotionReduced } = useTheme();

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="modal-settings">
        <DialogHeader>
          <DialogTitle>Accessibility Settings</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label>Theme</Label>
            <div className="flex gap-2">
              <Button
                variant={theme === "light" ? "default" : "outline"}
                onClick={() => setTheme("light")}
                className="flex-1"
                data-testid="button-theme-light"
              >
                Light
              </Button>
              <Button
                variant={theme === "dark" ? "default" : "outline"}
                onClick={() => setTheme("dark")}
                className="flex-1"
                data-testid="button-theme-dark"
              >
                Dark
              </Button>
              <Button
                variant={theme === "system" ? "default" : "outline"}
                onClick={() => setTheme("system")}
                className="flex-1"
                data-testid="button-theme-system"
              >
                System
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Font Size</Label>
            <div className="flex gap-2">
              {(["small", "medium", "large", "xl"] as const).map((size) => (
                <Button
                  key={size}
                  variant={fontSize === size ? "default" : "outline"}
                  onClick={() => setFontSize(size)}
                  className="flex-1 capitalize"
                  data-testid={`button-fontsize-${size}`}
                >
                  {size === "xl" ? "XL" : size.charAt(0).toUpperCase() + size.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Label>Font Style</Label>
            <div className="flex gap-2">
              <Button
                variant={fontStyle === "normal" ? "default" : "outline"}
                onClick={() => setFontStyle("normal")}
                className="flex-1"
                data-testid="button-fontstyle-normal"
              >
                Normal
              </Button>
              <Button
                variant={fontStyle === "larger" ? "default" : "outline"}
                onClick={() => setFontStyle("larger")}
                className="flex-1"
                data-testid="button-fontstyle-larger"
              >
                Larger
              </Button>
              <Button
                variant={fontStyle === "dyslexic" ? "default" : "outline"}
                onClick={() => setFontStyle("dyslexic")}
                className="flex-1"
                data-testid="button-fontstyle-dyslexic"
              >
                Dyslexic
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Motion</Label>
            <Button
              variant={motionReduced ? "default" : "outline"}
              onClick={() => setMotionReduced(!motionReduced)}
              className="w-full"
              data-testid="button-motion-toggle"
            >
              {motionReduced ? "Motion Reduced" : "Normal Motion"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
