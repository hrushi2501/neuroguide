import { Wind, Sparkles } from 'lucide-react';
import { useCalmMode } from '@/contexts/CalmModeContext';
import { Button } from '@/components/ui/button';

export function CalmModeToggle() {
  const { isCalmMode, toggleCalmMode } = useCalmMode();

  return (
    <Button
      onClick={toggleCalmMode}
      variant={isCalmMode ? "default" : "outline"}
      size="sm"
      className="gap-2"
      aria-label="Toggle Calm Mode"
      data-testid="calm-mode-toggle"
    >
      {isCalmMode ? (
        <>
          <Wind className="h-4 w-4" />
          <span className="hidden sm:inline">Calm Mode</span>
        </>
      ) : (
        <>
          <Sparkles className="h-4 w-4" />
          <span className="hidden sm:inline">Normal Mode</span>
        </>
      )}
    </Button>
  );
}