import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";

const RevealOnScroll = ({
  children,
  delay = 0,
  duration = 700,
  threshold = 0.1,
  rootMargin = "0px",
  animation = "fade-up", // fade-up, fade-down, fade-left, fade-right, zoom
  once = true,
  className = "",
  as: Component = "div",
  onReveal,
  ariaLabel,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [hasBeenVisible, setHasBeenVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [announceReveal, setAnnounceReveal] = useState(false);
  
  const ref = useRef(null);
  const timeoutRef = useRef(null);
  const observerRef = useRef(null);
  const announcementTimerRef = useRef(null);

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    
    const handler = (e) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Announce reveal for screen readers
  useEffect(() => {
    if (announceReveal) {
      announcementTimerRef.current = setTimeout(() => {
        setAnnounceReveal(false);
      }, 1000);
    }
    return () => {
      if (announcementTimerRef.current) {
        clearTimeout(announcementTimerRef.current);
      }
    };
  }, [announceReveal]);

  // Memoize animation classes for performance
  const animationClasses = useMemo(() => {
    if (reducedMotion) return "opacity-100";

    // Hidden state based on animation type
    const hiddenClasses = {
      "fade-up": "opacity-0 translate-y-8",
      "fade-down": "opacity-0 -translate-y-8",
      "fade-left": "opacity-0 translate-x-8",
      "fade-right": "opacity-0 -translate-x-8",
      "zoom": "opacity-0 scale-95",
    };

    return hiddenClasses[animation] || hiddenClasses["fade-up"];
  }, [animation, reducedMotion]);

  // Get current visibility class
  const getVisibilityClass = useCallback(() => {
    if (reducedMotion) return "opacity-100";

    // If already visible or has been visible with once=true
    if ((isVisible || (once && hasBeenVisible))) {
      return "opacity-100 translate-y-0 translate-x-0 scale-100";
    }

    return animationClasses;
  }, [animationClasses, isVisible, hasBeenVisible, once, reducedMotion]);

  // Handle intersection
  const handleIntersection = useCallback(([entry]) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (entry.isIntersecting) {
      timeoutRef.current = setTimeout(() => {
        setIsVisible(true);
        if (!hasBeenVisible) {
          setHasBeenVisible(true);
          setAnnounceReveal(true);
          onReveal?.();
        }
      }, delay);
    } else if (!once) {
      // Hide when out of view if once is false
      setIsVisible(false);
    }
  }, [delay, once, hasBeenVisible, onReveal]);

  // Set up intersection observer with proper cleanup
  useEffect(() => {
    if (reducedMotion) {
      setIsVisible(true);
      return;
    }

    // Use a more robust observer configuration
    observerRef.current = new IntersectionObserver(handleIntersection, {
      threshold,
      rootMargin,
    });

    const currentRef = ref.current;
    if (currentRef) {
      observerRef.current.observe(currentRef);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [handleIntersection, threshold, rootMargin, reducedMotion]);

  // Initial visibility check with proper cleanup
  useEffect(() => {
    if (ref.current && !reducedMotion) {
      const checkInitialVisibility = () => {
        const rect = ref.current.getBoundingClientRect();
        const isVisibleNow = rect.top < window.innerHeight && rect.bottom >= 0;
        if (isVisibleNow) {
          setIsVisible(true);
          setHasBeenVisible(true);
          setAnnounceReveal(true);
          onReveal?.();
        }
      };
      
      timeoutRef.current = setTimeout(checkInitialVisibility, 100);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [onReveal, reducedMotion]);

  // Generate transition class with proper duration
  const transitionClass = useMemo(() => {
    // Handle different duration values safely
    const durationMap = {
      0: 'duration-0',
      75: 'duration-75',
      100: 'duration-100',
      150: 'duration-150',
      200: 'duration-200',
      300: 'duration-300',
      500: 'duration-500',
      700: 'duration-700',
      1000: 'duration-1000',
    };
    
    // Check if duration is a valid key, otherwise return a default
    return durationMap[duration] || 'duration-700';
  }, [duration]);

  // Combine classes
  const combinedClassName = useMemo(() => {
    const baseClasses = reducedMotion 
      ? 'opacity-100'
      : `transition-all ${transitionClass} ${getVisibilityClass()}`;
    
    return `${baseClasses} ${className}`.trim();
  }, [transitionClass, getVisibilityClass, className, reducedMotion]);

  return (
    <>
      {/* Screen reader announcer for revealed content */}
      {announceReveal && (
        <div 
          className="sr-only" 
          role="status" 
          aria-live="polite" 
          aria-atomic="true"
        >
          {ariaLabel || 'Content revealed'}
        </div>
      )}

      <Component
        ref={ref}
        className={combinedClassName}
        data-revealed={isVisible}
        aria-hidden={!isVisible && !reducedMotion}
        {...(ariaLabel && { 'aria-label': ariaLabel })}
      >
        {children}
      </Component>
    </>
  );
};

// Add display name for debugging
RevealOnScroll.displayName = 'RevealOnScroll';

// REMOVED defaultProps - using JavaScript default parameters instead

export default React.memo(RevealOnScroll);