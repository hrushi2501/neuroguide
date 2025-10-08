import { Button } from "@/components/ui/button";
import { Minimize2, Grid, Eye } from "lucide-react";
import { useTheme } from "@/lib/theme-provider";

export function UIModeSelector() {
  const { uiMode, setUIMode } = useTheme();

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground mr-2">UI Mode:</span>
      <Button
        size="sm"
        variant={uiMode === "simplify" ? "default" : "outline"}
        onClick={() => setUIMode("simplify")}
        className="h-8 gap-2"
        data-testid="button-ui-simplify"
      >
        <Minimize2 className="h-3 w-3" />
        <span className="hidden sm:inline">Simplify</span>
      </Button>
      <Button
        size="sm"
        variant={uiMode === "default" ? "default" : "outline"}
        onClick={() => setUIMode("default")}
        className="h-8 gap-2"
        data-testid="button-ui-default"
      >
        <Grid className="h-3 w-3" />
        <span className="hidden sm:inline">Default</span>
      </Button>
      <Button
        size="sm"
        variant={uiMode === "visual" ? "default" : "outline"}
        onClick={() => setUIMode("visual")}
        className="h-8 gap-2"
        data-testid="button-ui-visual"
      >
        <Eye className="h-3 w-3" />
        <span className="hidden sm:inline">Visual</span>
      </Button>
    </div>
  );
}
