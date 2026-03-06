import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import ThemeContext from "./ThemeContext";

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    try {
      // Check localStorage first
      const savedTheme = localStorage.getItem("theme");
      // Check system preference
      const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      
      // Validate saved theme
      if (savedTheme === "light" || savedTheme === "dark") {
        return savedTheme;
      }
      
      return systemPrefersDark ? "dark" : "light";
    } catch (error) {
      // Fallback if localStorage is unavailable
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
  });
  
  const [systemTheme, setSystemTheme] = useState(() => 
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
  );
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  
  const transitionTimerRef = useRef(null);

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    
    const handler = (e) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Watch for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    
    const handler = (e) => {
      setSystemTheme(e.matches ? "dark" : "light");
    };

    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Remove preload class after initial load
  useEffect(() => {
    // Small delay to ensure styles are applied
    const timer = setTimeout(() => {
      document.documentElement.classList.remove('preload');
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  // Apply theme to document with optimized transition
  useEffect(() => {
    const root = document.documentElement;
    
    // Apply theme class
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    
    // Save to localStorage with error handling
    try {
      localStorage.setItem("theme", theme);
    } catch (error) {
      console.warn('Failed to save theme preference:', error);
    }
    
    // Dispatch custom event for theme change
    window.dispatchEvent(new CustomEvent('themechange', { 
      detail: { theme } 
    }));
    
    // Announce theme change for screen readers
    const announcement = document.getElementById('theme-announcer');
    if (announcement) {
      announcement.textContent = `Theme changed to ${theme} mode`;
    }
  }, [theme]);

  // Optimized theme toggle with CSS-based transition
  const toggleTheme = useCallback(() => {
    // Don't start new transition if one is already in progress
    if (isTransitioning) return;

    // If user prefers reduced motion, just toggle immediately
    if (reducedMotion) {
      const newTheme = theme === "light" ? "dark" : "light";
      setTheme(newTheme);
      
      // Announce immediately for reduced motion
      const announcement = document.getElementById('theme-announcer');
      if (announcement) {
        announcement.textContent = `Theme switched to ${newTheme} mode`;
      }
      return;
    }

    setIsTransitioning(true);
    
    // Add transition class to root
    document.documentElement.classList.add('theme-transitioning');
    
    // Toggle theme after a microtask to ensure class is added
    setTimeout(() => {
      const newTheme = theme === "light" ? "dark" : "light";
      setTheme(newTheme);
      
      // Announce theme change
      const announcement = document.getElementById('theme-announcer');
      if (announcement) {
        announcement.textContent = `Theme switching to ${newTheme} mode`;
      }
      
      // Remove transition class after animation completes
      transitionTimerRef.current = setTimeout(() => {
        document.documentElement.classList.remove('theme-transitioning');
        setIsTransitioning(false);
        transitionTimerRef.current = null;
      }, 300); // Match this with CSS transition duration
    }, 20); // Small delay for smoother transition
  }, [isTransitioning, reducedMotion, theme]);

  // Set theme with announcement
  const setThemeWithAnnouncement = useCallback((newTheme) => {
    if (newTheme !== "light" && newTheme !== "dark") {
      console.warn(`Invalid theme: ${newTheme}. Must be 'light' or 'dark'`);
      return;
    }
    
    setTheme(newTheme);
    
    const announcement = document.getElementById('theme-announcer');
    if (announcement) {
      announcement.textContent = `Theme set to ${newTheme} mode`;
    }
  }, []);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // Memoized context value with optimized dependencies
  const value = useMemo(() => ({
    theme,
    setTheme: setThemeWithAnnouncement,
    toggleTheme,
    systemTheme,
    isTransitioning,
    isDark: theme === "dark",
    isLight: theme === "light",
    // Additional utilities for accessibility
    getThemeLabel: () => `Current theme: ${theme} mode`,
    getToggleLabel: () => `Switch to ${theme === "light" ? "dark" : "light"} mode`,
  }), [theme, systemTheme, isTransitioning, toggleTheme, setThemeWithAnnouncement]);

  return (
    <ThemeContext.Provider value={value}>
      {/* Screen reader announcer for theme changes */}
      <div 
        id="theme-announcer" 
        className="sr-only" 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
      />
      
      {children}
    </ThemeContext.Provider>
  );
};

// Add display name for debugging
ThemeProvider.displayName = 'ThemeProvider';