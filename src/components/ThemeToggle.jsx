import React, { useState, useEffect, useCallback, useRef, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import useTheme from "../hooks/useTheme";

// Memoized SVG icons with proper ARIA attributes
const SunIcon = memo(() => (
  <svg
    className="w-5 h-5 sm:w-6 sm:h-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
    focusable="false"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
    />
  </svg>
));

const MoonIcon = memo(() => (
  <svg
    className="w-5 h-5 sm:w-6 sm:h-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
    focusable="false"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
    />
  </svg>
));

// Optimized animation variants with reduced motion support
const iconVariants = {
  initial: { opacity: 0, rotate: -90, scale: 0.5 },
  animate: { opacity: 1, rotate: 0, scale: 1 },
  exit: { opacity: 0, rotate: 90, scale: 0.5 },
};

const tooltipVariants = {
  hidden: { opacity: 0, y: 5, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1 },
};

const ThemeToggle = () => {
  const { theme, toggleTheme, isTransitioning } = useTheme();
  const [showTooltip, setShowTooltip] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [announceTheme, setAnnounceTheme] = useState(false);

  const buttonRef = useRef(null);
  const tooltipTimerRef = useRef(null);
  const announcementTimerRef = useRef(null);

  // Handle hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);

    const handler = (e) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Announce theme changes for screen readers
  useEffect(() => {
    if (mounted && announceTheme) {
      const announcement = document.getElementById("theme-announcer");
      if (announcement) {
        announcement.textContent = `Theme switched to ${theme} mode`;
      }

      // Clear announcement after 1 second
      announcementTimerRef.current = setTimeout(() => {
        if (announcement) {
          announcement.textContent = "";
        }
        setAnnounceTheme(false);
      }, 1000);
    }

    return () => {
      if (announcementTimerRef.current) {
        clearTimeout(announcementTimerRef.current);
      }
    };
  }, [theme, mounted, announceTheme]);

  // Handle theme toggle with announcement
  const handleToggleTheme = useCallback(() => {
    toggleTheme();
    setAnnounceTheme(true);
  }, [toggleTheme]);

  // Optimized tooltip handlers with better accessibility
  const handleMouseEnter = useCallback(() => {
    tooltipTimerRef.current = setTimeout(() => {
      setShowTooltip(true);
    }, 300);
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (tooltipTimerRef.current) {
      clearTimeout(tooltipTimerRef.current);
      tooltipTimerRef.current = null;
    }
    setShowTooltip(false);
  }, []);

  // Handle keyboard tooltip (for focus)
  const handleFocus = useCallback(() => {
    setShowTooltip(true);
  }, []);

  const handleBlur = useCallback(() => {
    setShowTooltip(false);
  }, []);

  // Clean up timers
  useEffect(() => {
    return () => {
      if (tooltipTimerRef.current) {
        clearTimeout(tooltipTimerRef.current);
      }
      if (announcementTimerRef.current) {
        clearTimeout(announcementTimerRef.current);
      }
    };
  }, []);

  // Don't render until mounted to prevent hydration mismatch
  if (!mounted) {
    return <div className="w-10 h-10 sm:w-12 sm:h-12" aria-hidden="true" />;
  }

  const isDark = theme === "dark";
  const nextTheme = isDark ? "light" : "dark";

  return (
    <>
      {/* Screen reader announcer for theme changes */}
      <div
        id="theme-announcer"
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      />

      <div className="relative">
        <motion.button
          ref={buttonRef}
          onClick={handleToggleTheme}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={isTransitioning}
          className={`
            relative p-2.5 sm:p-3 rounded-xl
            bg-secondary/10 hover:bg-secondary/20
            dark:bg-secondary/20 dark:hover:bg-secondary/30
            transition-colors duration-200
            focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
            focus:ring-offset-background
            ${isTransitioning ? "cursor-wait opacity-75" : "cursor-pointer"}
            touch-manipulation
          `}
          aria-label={`Switch to ${nextTheme} mode. Currently in ${theme} mode`}
          aria-pressed={isDark}
          aria-busy={isTransitioning}
          aria-describedby={showTooltip ? "theme-tooltip" : undefined}
          whileHover={!reducedMotion ? { scale: 1.05 } : {}}
          whileTap={!reducedMotion ? { scale: 0.95 } : {}}
          transition={{ duration: 0.2 }}
          style={{ minWidth: "44px", minHeight: "44px" }}
        >
          {/* Animated background for transition effect */}
          <motion.span
            className="absolute inset-0 rounded-xl bg-primary/10"
            initial={false}
            animate={{
              scale: isTransitioning ? [1, 1.5, 1] : 1,
              opacity: isTransitioning ? [0, 0.5, 0] : 0,
            }}
            transition={{ duration: reducedMotion ? 0 : 0.6 }}
            aria-hidden="true"
          />

          {/* Icons container */}
          <div className="relative w-5 h-5 sm:w-6 sm:h-6">
            <AnimatePresence mode="wait" initial={false}>
              {isDark ? (
                <motion.div
                  key="moon"
                  variants={iconVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={{ duration: reducedMotion ? 0 : 0.3 }}
                  className="absolute inset-0"
                  aria-hidden="true"
                >
                  <MoonIcon />
                </motion.div>
              ) : (
                <motion.div
                  key="sun"
                  variants={iconVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={{ duration: reducedMotion ? 0 : 0.3 }}
                  className="absolute inset-0"
                  aria-hidden="true"
                >
                  <SunIcon />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Loading indicator during transition */}
          {isTransitioning && (
            <motion.span
              className="absolute -top-1 -right-1 w-3 h-3"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              aria-hidden="true"
            >
              <span
                className="absolute inset-0 rounded-full border-2 border-primary border-t-transparent motion-safe:animate-spin"
                style={{ animationDuration: reducedMotion ? "0s" : "0.6s" }}
                aria-hidden="true"
              />
            </motion.span>
          )}
        </motion.button>

        {/* Enhanced tooltip with proper ID */}
        <AnimatePresence>
          {showTooltip && !isTransitioning && (
            <motion.div
              id="theme-tooltip"
              variants={tooltipVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              transition={{ duration: 0.15 }}
              className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 px-2.5 py-1.5
                bg-foreground text-background text-xs rounded-lg whitespace-nowrap
                pointer-events-none z-50 shadow-lg border border-background/10"
              role="tooltip"
              aria-hidden={!showTooltip}
            >
              <span>
                {isDark ? "☀️ Switch to Light mode" : "🌙 Switch to Dark mode"}
              </span>
              <div
                className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-foreground rotate-45"
                aria-hidden="true"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

// Add display name for better debugging
ThemeToggle.displayName = "ThemeToggle";

// Memoize the entire component
export default memo(ThemeToggle);
