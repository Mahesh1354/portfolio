import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";

const LoadingScreen = ({ progress: initialProgress = 0, onComplete }) => {
  const [progress, setProgress] = useState(initialProgress);
  const [loadingTextIndex, setLoadingTextIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const [error, setError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  
  const timeoutRef = useRef(null);
  const intervalRef = useRef(null);
  const startTimeRef = useRef(Date.now());
  const announcementTimerRef = useRef(null);
  const mountedRef = useRef(true);

  // Check for reduced motion preference
  useEffect(() => {
    mountedRef.current = true;
    
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    
    const handler = (e) => {
      if (mountedRef.current) {
        setReducedMotion(e.matches);
      }
    };
    
    mediaQuery.addEventListener('change', handler);
    
    return () => {
      mountedRef.current = false;
      mediaQuery.removeEventListener('change', handler);
    };
  }, []);

  // Simplified loading texts with ARIA labels
  const loadingTexts = useMemo(() => [
    { text: "Initializing...", emoji: "🚀", ariaLabel: "Initializing portfolio" },
    { text: "Loading projects...", emoji: "💡", ariaLabel: "Loading projects" },
    { text: "Almost ready...", emoji: "✨", ariaLabel: "Almost ready" },
    { text: "Just a moment...", emoji: "⚡", ariaLabel: "Just a moment" },
  ], []);

  // Announce progress changes to screen readers
  useEffect(() => {
    if (progress > 0 && progress < 100 && progress % 25 === 0) {
      if (announcementTimerRef.current) {
        clearTimeout(announcementTimerRef.current);
      }
      
      announcementTimerRef.current = setTimeout(() => {
        if (!mountedRef.current) return;
        
        const announcement = document.getElementById('loading-announcer');
        if (announcement) {
          announcement.textContent = `Loading progress: ${Math.round(progress)} percent`;
        }
      }, 500);
    }
    
    return () => {
      if (announcementTimerRef.current) {
        clearTimeout(announcementTimerRef.current);
      }
    };
  }, [progress]);

  // Simple progress update (no smooth animation)
  useEffect(() => {
    if (mountedRef.current) {
      setProgress(Math.min(initialProgress, 100));
    }
  }, [initialProgress]);

  // Combined effect for stuck detection and text rotation
  useEffect(() => {
    if (!mountedRef.current || progress >= 100 || fadeOut) return;

    // Text rotation interval
    intervalRef.current = setInterval(() => {
      if (mountedRef.current && !fadeOut && progress < 100) {
        setLoadingTextIndex((prev) => (prev + 1) % loadingTexts.length);
      }
    }, reducedMotion ? 3000 : 2000);

    // Stuck detection
    const checkStuck = () => {
      if (!mountedRef.current) return;
      
      const elapsedTime = (Date.now() - startTimeRef.current) / 1000;
      
      if (progress < 100 && elapsedTime > 8) {
        setError(true);
        
        const announcement = document.getElementById('loading-announcer');
        if (announcement) {
          announcement.textContent = 'Loading taking longer than expected';
        }
        
        if (elapsedTime > 10 && onComplete) {
          onComplete({ force: true });
        }
      }
    };

    timeoutRef.current = setTimeout(checkStuck, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [progress, fadeOut, loadingTexts.length, reducedMotion, onComplete]);

  // Handle completion
  useEffect(() => {
    if (progress >= 100 && mountedRef.current) {
      setFadeOut(true);
      
      // Clear interval immediately
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      
      const announcement = document.getElementById('loading-announcer');
      if (announcement) {
        announcement.textContent = 'Loading complete. Welcome to the portfolio.';
      }
      
      if (onComplete) {
        onComplete({ success: true });
      }

      const timer = setTimeout(() => {
        if (mountedRef.current) {
          setIsVisible(false);
        }
      }, reducedMotion ? 0 : 500);

      return () => clearTimeout(timer);
    }
  }, [progress, onComplete, reducedMotion]);

  // Handle keyboard navigation during loading - improved to allow skip button
  const handleKeyDown = useCallback((e) => {
    // Only block Tab if focus is not on skip button
    if (e.key === 'Tab') {
      const skipButton = document.querySelector('[aria-label="Skip loading animation and continue to site"]');
      if (skipButton && document.activeElement === skipButton) {
        // Allow Tab to move away from skip button
        return;
      }
      // Otherwise, keep focus within loading screen
      e.preventDefault();
    }
    
    // Block Escape
    if (e.key === 'Escape') {
      e.preventDefault();
    }
  }, []);

  useEffect(() => {
    if (isVisible) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isVisible, handleKeyDown]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (announcementTimerRef.current) {
        clearTimeout(announcementTimerRef.current);
      }
    };
  }, []);

  if (!isVisible) return null;

  return (
    <>
      {/* Screen reader announcer for loading status */}
      <div 
        id="loading-announcer" 
        className="sr-only" 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
      />

      {/* Skip loading button for accessibility */}
      <button
        onClick={() => {
          if (onComplete && mountedRef.current) onComplete({ skip: true });
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 
          bg-primary text-white px-4 py-2 rounded-lg z-[10000] focus:outline-none 
          focus:ring-2 focus:ring-primary focus:ring-offset-2"
        aria-label="Skip loading animation and continue to site"
      >
        Skip loading
      </button>

      <div
        className={`fixed inset-0 z-[9999] flex items-center justify-center bg-background
          ${fadeOut && !reducedMotion ? "opacity-0 transition-opacity duration-500" : ""}
          ${reducedMotion ? "opacity-100" : ""}`}
        role="region"
        aria-label="Loading screen"
        aria-live="polite"
      >
        <div className="max-w-md w-full px-6 text-center">
          {/* Logo */}
          <div className="relative mx-auto mb-8 w-24 h-24">
            {/* Simple spinner */}
            <div className="absolute inset-0 rounded-full border-2 border-primary/20" aria-hidden="true"></div>
            <div 
              className={`absolute inset-0 rounded-full border-2 border-primary border-t-transparent 
                ${reducedMotion ? 'opacity-0' : 'motion-safe:animate-spin'}`}
              aria-hidden="true"
            ></div>

            {/* Logo center */}
            <div className="absolute inset-2 rounded-full bg-primary flex items-center justify-center">
              <span className="text-2xl font-bold text-white" aria-hidden="true">MS</span>
            </div>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold mb-2">
            Mahesh Swami
          </h1>

          {/* Loading text */}
          <div className="h-8 mb-6">
            <p className="text-foreground/70 flex items-center justify-center gap-2">
              <span aria-hidden="true">{loadingTexts[loadingTextIndex].emoji}</span>
              <span aria-live="polite">{loadingTexts[loadingTextIndex].text}</span>
            </p>
          </div>

          {/* Progress bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-foreground/60">Loading</span>
              <span className="text-primary" aria-label={`${Math.round(progress)} percent complete`}>
                {Math.round(progress)}%
              </span>
            </div>

            <div
              className="w-full h-2 bg-secondary/30 rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin="0"
              aria-valuemax="100"
              aria-label="Loading progress"
            >
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div 
              className="mt-4 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg"
              role="alert"
              aria-live="assertive"
            >
              <p className="text-xs text-yellow-500">
                ⏳ Taking longer than expected...
              </p>
            </div>
          )}

          {/* Tech stack */}
          <div 
            className="flex items-center justify-center gap-3 mt-8 text-xs text-foreground/50"
            aria-label="Built with React, Tailwind CSS, and Vite"
          >
            <span aria-hidden="true">⚛️ React</span>
            <span aria-hidden="true">•</span>
            <span aria-hidden="true">🎨 Tailwind</span>
            <span aria-hidden="true">•</span>
            <span aria-hidden="true">⚡ Vite</span>
          </div>

          {/* Hidden instructions for screen readers */}
          <div className="sr-only">
            Use the skip loading button to bypass this screen.
          </div>
        </div>
      </div>
    </>
  );
};

// Add display name for debugging
LoadingScreen.displayName = 'LoadingScreen';

export default React.memo(LoadingScreen);