import React, { createContext, useState, useContext, useEffect, useCallback, useMemo, useRef, useReducer } from "react";

// Create context with meaningful display name
const LoadingContext = createContext(null);
LoadingContext.displayName = 'LoadingContext';

// Custom hook with improved error message
export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error(
      "useLoading must be used within a LoadingProvider. " +
      "Wrap your component tree with <LoadingProvider> to use loading features."
    );
  }
  return context;
};

// Reducer for complex state management
const initialState = {
  isLoading: true,
  loadingProgress: 0,
  loadedAssets: new Set(),
  error: null,
  reducedMotion: false,
};

function loadingReducer(state, action) {
  switch (action.type) {
    case 'SET_PROGRESS':
      return { ...state, loadingProgress: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'ADD_ASSET':
      return { 
        ...state, 
        loadedAssets: new Set([...state.loadedAssets, action.payload]) 
      };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_REDUCED_MOTION':
      return { ...state, reducedMotion: action.payload };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export const LoadingProvider = ({ 
  children,
  assets = [], // Array of asset URLs to load
  minLoadTime = 500, // Minimum loading time in ms
  timeout = 10000, // Maximum time to wait for assets (10 seconds)
  onComplete = null,
  fallback = null, // Optional fallback UI during loading
}) => {
  const [state, dispatch] = useReducer(loadingReducer, {
    ...initialState,
    reducedMotion: typeof window !== 'undefined' 
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches 
      : false
  });
  
  const startTime = useMemo(() => Date.now(), []);
  const mountedRef = useRef(true);
  const timeoutRef = useRef(null);
  const abortControllerRef = useRef(null);
  const imageRefs = useRef([]);

  // Check for reduced motion preference
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    
    const handler = (e) => {
      if (mountedRef.current) {
        dispatch({ type: 'SET_REDUCED_MOTION', payload: e.matches });
      }
    };
    
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    
    // Create abort controller for any future fetch operations
    abortControllerRef.current = new AbortController();
    
    return () => {
      mountedRef.current = false;
      
      // Clean up all timeouts
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      // Abort any ongoing operations
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      
      // Clean up image loaders
      imageRefs.current.forEach(img => {
        if (img) {
          img.onload = null;
          img.onerror = null;
        }
      });
      imageRefs.current = [];
    };
  }, []);

  // Announce progress to screen readers
  const announceProgress = useCallback((progress) => {
    const announcement = document.getElementById('loading-announcer');
    if (announcement && mountedRef.current) {
      announcement.textContent = `Loading progress: ${progress}%`;
    }
  }, []);

  // Load assets with improved error handling
  useEffect(() => {
    if (!mountedRef.current || typeof window === 'undefined') return;

    // Overall timeout to prevent infinite loading
    const overallTimeout = setTimeout(() => {
      if (mountedRef.current) {
        dispatch({ type: 'SET_ERROR', payload: 'Loading timed out' });
        dispatch({ type: 'SET_LOADING', payload: false });
        announceProgress(100);
        if (onComplete) onComplete?.({ timeout: true });
      }
    }, timeout);

    if (!assets.length) {
      // No assets to load, just show minimum load time
      timeoutRef.current = setTimeout(() => {
        if (mountedRef.current) {
          dispatch({ type: 'SET_LOADING', payload: false });
          announceProgress(100);
          if (onComplete) onComplete?.();
          clearTimeout(overallTimeout);
        }
      }, state.reducedMotion ? 0 : minLoadTime);
      
      return () => {
        clearTimeout(overallTimeout);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }

    let loaded = 0;
    const total = assets.length;
    const errors = [];

    const checkProgress = (src, hasError = false) => {
      if (!mountedRef.current) return;
      
      if (hasError) {
        errors.push(src);
        console.warn(`Failed to load asset: ${src}`);
      }
      
      loaded++;
      const progress = Math.round((loaded / total) * 100);
      dispatch({ type: 'SET_PROGRESS', payload: progress });
      announceProgress(progress);
      
      if (loaded === total) {
        clearTimeout(overallTimeout);
        
        if (errors.length > 0) {
          dispatch({ type: 'SET_ERROR', payload: `Failed to load ${errors.length} asset(s)` });
        }
        
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, minLoadTime - elapsed);
        
        timeoutRef.current = setTimeout(() => {
          if (mountedRef.current) {
            dispatch({ type: 'SET_LOADING', payload: false });
            announceProgress(100);
            if (onComplete) onComplete?.();
          }
        }, state.reducedMotion ? 0 : remaining);
      }
    };

    // Clear previous image refs
    imageRefs.current = [];

    assets.forEach(src => {
      // Handle different asset types
      if (src.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) {
        const img = new Image();
        imageRefs.current.push(img);
        
        img.onload = () => {
          dispatch({ type: 'ADD_ASSET', payload: src });
          checkProgress(src);
        };
        img.onerror = () => {
          dispatch({ type: 'ADD_ASSET', payload: src });
          checkProgress(src, true);
        };
        img.src = src;
      } else if (src.match(/\.(css)$/i)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = src;
        link.onload = () => {
          dispatch({ type: 'ADD_ASSET', payload: src });
          checkProgress(src);
        };
        link.onerror = () => {
          dispatch({ type: 'ADD_ASSET', payload: src });
          checkProgress(src, true);
        };
        document.head.appendChild(link);
      } else if (src.match(/\.(js)$/i)) {
        // Handle JavaScript files if needed
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => {
          dispatch({ type: 'ADD_ASSET', payload: src });
          checkProgress(src);
        };
        script.onerror = () => {
          dispatch({ type: 'ADD_ASSET', payload: src });
          checkProgress(src, true);
        };
        document.body.appendChild(script);
      } else {
        // Unknown asset type, just count it
        console.warn(`Unknown asset type for: ${src}`);
        dispatch({ type: 'ADD_ASSET', payload: src });
        checkProgress(src, true);
      }
    });

    return () => {
      clearTimeout(overallTimeout);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      // Clean up image loaders to prevent memory leaks
      imageRefs.current.forEach(img => {
        if (img) {
          img.onload = null;
          img.onerror = null;
        }
      });
    };
  }, [assets, minLoadTime, startTime, onComplete, announceProgress, state.reducedMotion, timeout]);

  // Memoized context value
  const isAssetLoaded = useCallback((src) => state.loadedAssets.has(src), [state.loadedAssets]);
  
  const value = useMemo(() => ({
    isLoading: state.isLoading,
    loadingProgress: state.loadingProgress,
    isAssetLoaded,
    error: state.error,
    reducedMotion: state.reducedMotion,
    isComplete: !state.isLoading && state.loadedAssets.size === assets.length,
  }), [state, isAssetLoaded, assets.length]);

  return (
    <LoadingContext.Provider value={value}>
      {/* Screen reader announcer for loading status */}
      <div 
        id="loading-announcer" 
        className="sr-only" 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
      />
      
      {/* Render children normally - loading screen is separate */}
      {children}
      
      {/* Optional error display (can be customized) */}
      {state.error && !state.isLoading && process.env.NODE_ENV === 'development' && (
        <div 
          className="fixed bottom-4 left-4 bg-red-500 text-white px-3 py-1 rounded text-xs z-50"
          role="alert"
        >
          {state.error}
        </div>
      )}
      
      {/* Optional fallback during loading */}
      {state.isLoading && fallback}
    </LoadingContext.Provider>
  );
};

// Add display name for debugging
LoadingProvider.displayName = 'LoadingProvider';

// REMOVED defaultProps - using JavaScript default parameters in function signature