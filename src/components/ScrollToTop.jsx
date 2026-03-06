import React, { useState, useEffect, useCallback, useRef } from "react";

const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const buttonRef = useRef(null);
  const [announcement, setAnnouncement] = useState('');

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);

    const handler = (e) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Simple scroll handler with RAF throttling
  useEffect(() => {
    let ticking = false;
    
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const shouldShow = window.pageYOffset > 300;
          setIsVisible(shouldShow);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    
    // Initial check
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Simple scroll to top with announcement
  const scrollToTop = useCallback(() => {
    // Announce for screen readers before scrolling
    setAnnouncement('Scrolling to top of page');
    
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "auto" : "smooth",
    });

    // Return focus to the button after scroll (useful if page is long)
    setTimeout(() => {
      if (buttonRef.current) {
        buttonRef.current.focus();
      }
    }, reducedMotion ? 100 : 500);
  }, [reducedMotion]);

  // Clear announcement after it's spoken
  useEffect(() => {
    if (announcement) {
      const timer = setTimeout(() => setAnnouncement(''), 1000);
      return () => clearTimeout(timer);
    }
  }, [announcement]);

  // Handle keyboard navigation when button appears
  useEffect(() => {
    if (isVisible && buttonRef.current) {
      // Make sure button is in tab order when visible
      buttonRef.current.setAttribute('tabindex', '0');
    } else if (buttonRef.current) {
      buttonRef.current.setAttribute('tabindex', '-1');
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <>
      {/* Screen reader announcer */}
      <div 
        className="sr-only" 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
      >
        {announcement}
      </div>

      <button
        ref={buttonRef}
        onClick={scrollToTop}
        className="fixed bottom-6 right-6 z-50 p-3 rounded-full 
          bg-primary text-white shadow-lg 
          hover:bg-primary/90 hover:shadow-xl 
          focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
          transition-all duration-200 hover:scale-110 active:scale-95
          w-12 h-12 flex items-center justify-center
          motion-safe:transition-all"
        aria-label="Scroll to top of page"
        title="Scroll to top"
        tabIndex={0}
      >
        <svg
          className="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.5}
            d="M5 10l7-7m0 0l7 7m-7-7v18"
          />
        </svg>
        
        {/* Hidden text for screen readers to explain the arrow direction */}
        <span className="sr-only">Up arrow</span>
      </button>

      {/* Optional: Add a tooltip for mouse users (progressive enhancement) */}
      <div 
        className="fixed bottom-20 right-8 z-40 bg-foreground text-background text-xs 
          px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity
          pointer-events-none hidden sm:block"
        aria-hidden="true"
      >
        Back to top
      </div>
    </>
  );
};

// Add display name for debugging
ScrollToTop.displayName = 'ScrollToTop';

export default ScrollToTop;