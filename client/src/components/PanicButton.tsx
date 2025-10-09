import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PanicButtonProps {
  onClick: () => void;
}

export function PanicButton({ onClick }: PanicButtonProps) {
  return (
    <Button
      size="icon"
      variant="outline"
      className="fixed bottom-6 left-6 rounded-full shadow-lg bg-purple-500/10 border-purple-400/30 text-purple-600 dark:text-purple-400 z-50"
      onClick={onClick}
      data-testid="button-panic"
      aria-label="Panic button - Get immediate help"
    >
      <Heart className="h-6 w-6 fill-current" />
    </Button>
  );
}
