import { createContext } from "react";

/**
 * Theme Context for managing application theme state
 * Provides theme values and methods with proper defaults for server-side rendering
 */
const ThemeContext = createContext({
  // Core theme state
  theme: "light", // Current theme: 'light' | 'dark'
  systemTheme: "light", // System preference: 'light' | 'dark'
  isDark: false,
  isLight: true,
  
  // Theme actions
  toggleTheme: () => {
    console.warn('ThemeProvider not found - using default toggleTheme');
  },
  setTheme: (theme) => {
    console.warn('ThemeProvider not found - using default setTheme', theme);
  },
  
  // Transition state (for smooth theme switching)
  isTransitioning: false,
  transitionProgress: 0,
  
  // Helper methods
  getMorphStyle: () => ({}),
  
  // Utility getters
  getThemeIcon: () => '🌓', // Default theme icon
  getThemeLabel: () => 'Switch theme', // Accessible label
});

// Add display name for better debugging
ThemeContext.displayName = 'ThemeContext';

export default ThemeContext;