import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PanicButtonProps {
  onClick: () => void;
}

export function PanicButton({ onClick }: PanicButtonProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      className="
        flex items-center gap-2 px-3 py-1.5 rounded-full 
        bg-red-500/10 text-red-600 dark:text-red-400 
        hover:bg-red-500/20 transition-all border border-red-400/30
        font-medium shadow-sm hover:shadow-md
      "
      data-testid="button-panic"
      aria-label="Activate Panic Mode"
    >
      <Heart className="h-4 w-4 fill-current animate-pulse-slow" />
      <span className="hidden sm:inline font-medium">Panic</span>
    </Button>
  );
}
