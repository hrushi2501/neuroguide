import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { localStorageManager } from "@/lib/localStorage";

interface CalmModeContextType {
  isCalmMode: boolean;
  toggleCalmMode: () => void;
  isTransitioning: boolean;
  negativeCount: number;
  incrementNegative: () => void;
  resetNegative: () => void;
  showPopup: boolean;
  dismissPopup: () => void;
  showPanicOverlay: boolean;
  triggerPanicOverlay: () => void;
  dismissPanicOverlay: () => void;
}

const CalmModeContext = createContext<CalmModeContextType | undefined>(
  undefined,
);

export function CalmModeProvider({ children }: { children: ReactNode }) {
  const [isCalmMode, setIsCalmMode] = useState(() =>
    localStorageManager.getCalmMode(),
  );
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [negativeCount, setNegativeCount] = useState(() =>
    localStorageManager.getNegativeStateCount(),
  );
  const [showPopup, setShowPopup] = useState(false);
  const [showPanicOverlay, setShowPanicOverlay] = useState(false);
  
  // Check user's motion preference
  const prefersReducedMotion = useReducedMotion();

  const toggleCalmMode = () => {
    if (prefersReducedMotion) {
      // Instant toggle for users who prefer reduced motion
      const newMode = !isCalmMode;
      setIsCalmMode(newMode);
      localStorageManager.setCalmMode(newMode);
    } else {
      // Beautiful animated toggle with translucent overlay
      setIsTransitioning(true);
      
      // Wait for overlay to reach peak opacity, then switch mode
      setTimeout(() => {
        const newMode = !isCalmMode;
        setIsCalmMode(newMode);
        localStorageManager.setCalmMode(newMode);
      }, 700);
      
      // End transition after overlay fades out
      setTimeout(() => setIsTransitioning(false), 1400);
    }
  };

  const incrementNegative = () => {
    const newCount = negativeCount + 1;
    setNegativeCount(newCount);
    localStorageManager.setNegativeStateCount(newCount);

    // First negative -> show popup
    if (newCount === 1) {
      setShowPopup(true);
    }

    // 3+ negatives -> trigger panic overlay
    if (newCount >= 3) {
      setShowPanicOverlay(true);
    }
  };

  const resetNegative = () => {
    setNegativeCount(0);
    localStorageManager.setNegativeStateCount(0);
  };

  const dismissPopup = () => {
    setShowPopup(false);
  };

  const triggerPanicOverlay = () => {
    setShowPanicOverlay(true);
  };

  const dismissPanicOverlay = () => {
    setShowPanicOverlay(false);
    resetNegative();
  };

  return (
    <CalmModeContext.Provider
      value={{
        isCalmMode,
        toggleCalmMode,
        isTransitioning,
        negativeCount,
        incrementNegative,
        resetNegative,
        showPopup,
        dismissPopup,
        showPanicOverlay,
        triggerPanicOverlay,
        dismissPanicOverlay,
      }}
    >
      <div className="h-full w-full relative">
        {prefersReducedMotion ? (
          // No animation wrapper for users who prefer reduced motion
          <div className="h-full w-full">{children}</div>
        ) : (
          // Smooth animated wrapper for users who allow motion
          <motion.div
            key={isCalmMode ? "calm" : "normal"}
            initial={{ opacity: 0.8, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            className="h-full w-full"
          >
            {children}
          </motion.div>
        )}

        {/* Beautiful translucent overlay during calm mode transitions */}
        <AnimatePresence>
          {isTransitioning && !prefersReducedMotion && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ 
                duration: 0.7,
                ease: [0.4, 0, 0.2, 1]
              }}
              className="fixed inset-0 z-[9999] pointer-events-none flex items-center justify-center"
              style={{
                background: isCalmMode 
                  ? 'radial-gradient(circle at center, rgba(168, 218, 220, 0.4) 0%, rgba(221, 214, 254, 0.35) 50%, rgba(209, 250, 229, 0.3) 100%)'
                  : 'radial-gradient(circle at center, rgba(185, 185, 185, 0.25) 0%, rgba(200, 200, 200, 0.2) 50%, rgba(180, 180, 180, 0.15) 100%)',
              }}
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.1, opacity: 0 }}
                transition={{ 
                  duration: 0.6,
                  ease: [0.4, 0, 0.2, 1],
                  delay: 0.1
                }}
                className="text-4xl font-light tracking-wide"
                style={{
                  color: isCalmMode ? 'rgba(94, 144, 147, 0.9)' : 'rgba(120, 120, 120, 0.8)',
                  textShadow: '0 2px 20px rgba(0, 0, 0, 0.1)',
                }}
              >
                {isCalmMode ? '🌊 Calm Mode' : '✨ Normal Mode'}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </CalmModeContext.Provider>
  );
}

export function useCalmMode() {
  const context = useContext(CalmModeContext);
  if (!context) {
    throw new Error("useCalmMode must be used within CalmModeProvider");
  }
  return context;
}
