import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PanicButtonProps {
  onClick: () => void;
}

export function PanicButton({ onClick }: PanicButtonProps) {
  return (
    <Button
      size="icon"
      className="fixed bottom-6 left-6 w-14 h-14 rounded-full shadow-lg bg-gradient-to-br from-purple-500/20 to-blue-500/20 hover:from-purple-500/30 hover:to-blue-500/30 border-2 border-purple-400/50 text-purple-600 dark:text-purple-400 z-50 transition-all"
      onClick={onClick}
      data-testid="button-panic"
      aria-label="Panic button - Get immediate help"
    >
      <Heart className="h-6 w-6 fill-current" />
    </Button>
  );
}
