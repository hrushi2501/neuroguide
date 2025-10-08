import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PanicButtonProps {
  onClick: () => void;
}

export function PanicButton({ onClick }: PanicButtonProps) {
  return (
    <Button
      size="icon"
      className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg bg-destructive/20 hover:bg-destructive/30 border-2 border-destructive text-destructive z-50"
      onClick={onClick}
      data-testid="button-panic"
      aria-label="Panic button - Get immediate help"
    >
      <Heart className="h-6 w-6 fill-current" />
    </Button>
  );
}
