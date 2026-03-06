import { useContext, useMemo, useCallback } from "react";
import ThemeContext from "../context/ThemeContext";

/**
 * Custom hook to access theme context with additional utilities
 * @returns {Object} Theme context with { theme, toggleTheme, isDark, isLight, ... }
 * @throws {Error} If used outside of ThemeProvider
 */
const useTheme = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }

  // Memoize derived values for performance
  const derivedValues = useMemo(() => ({
    ...context,
    // Theme-specific utilities
    colors: context.isDark ? {
      background: '#030712',
      text: '#f9fafb',
      primary: '#3b82f6',
      secondary: '#8b5cf6',
    } : {
      background: '#ffffff',
      text: '#111827',
      primary: '#3b82f6',
      secondary: '#8b5cf6',
    },
    // Helper methods
    getThemeValue: (light, dark) => context.isDark ? dark : light,
  }), [context]);

  // Separate toggle function with analytics (not memoized inside useMemo)
  const toggleAndTrack = useCallback(() => {
    try {
      // Analytics tracking
      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'theme_toggle', {
          event_category: 'engagement',
          event_label: context.theme,
        });
      }
      
      // Call the original toggle function
      context.toggleTheme();
      
      // Announce theme change for screen readers
      const announcement = document.getElementById('theme-announcer');
      if (announcement) {
        const newTheme = context.isDark ? 'light' : 'dark';
        announcement.textContent = `Theme switched to ${newTheme} mode`;
      }
    } catch (error) {
      console.error('Error toggling theme:', error);
      // Fallback: still try to toggle theme even if analytics fails
      context.toggleTheme();
    }
  }, [context]);

  // Combine with memoized values
  return useMemo(() => ({
    ...derivedValues,
    toggleAndTrack,
    // Accessibility helper
    getThemeAriaLabel: () => `Switch to ${context.isDark ? 'light' : 'dark'} mode`,
    // Current theme for screen readers
    themeStatus: context.isDark ? 'dark mode enabled' : 'light mode enabled',
  }), [derivedValues, toggleAndTrack, context.isDark]);
};

export default useTheme;