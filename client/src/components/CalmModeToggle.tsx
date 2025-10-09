import { Moon, Sun } from 'lucide-react';
import { useCalmMode } from '@/contexts/CalmModeContext';

export function CalmModeToggle() {
  const { isCalmMode, toggleCalmMode } = useCalmMode();

  return (
    <button
      onClick={toggleCalmMode}
      className={`
        relative inline-flex h-9 w-16 items-center rounded-full
        transition-colors duration-300 focus:outline-none focus:ring-2 
        focus:ring-primary focus:ring-offset-2
        ${isCalmMode ? 'bg-blue-500' : 'bg-gray-300'}
      `}
      aria-label="Toggle Calm Mode"
      data-testid="calm-mode-toggle"
    >
      <span
        className={`
          inline-block h-7 w-7 transform rounded-full bg-white 
          transition-transform duration-300 flex items-center justify-center
          ${isCalmMode ? 'translate-x-8' : 'translate-x-1'}
        `}
      >
        {isCalmMode ? (
          <Moon className="h-4 w-4 text-blue-600" />
        ) : (
          <Sun className="h-4 w-4 text-yellow-500" />
        )}
      </span>
    </button>
  );
}