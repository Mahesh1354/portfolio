import React, { useEffect, Suspense, lazy, useState, useCallback, useMemo, useRef } from "react";
import { useLoading } from "./context/LoadingContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LoadingScreen from "./components/LoadingScreen";
import ErrorBoundary from "./components/ErrorBoundary";
import ScrollToTop from "./components/ScrollToTop";
import "./App.css";

// Lazy load sections with preload
const Home = lazy(() => import("./components/sections/Home"));
const About = lazy(() => import("./components/sections/About"));
const Projects = lazy(() => import("./components/sections/Projects"));
const Contact = lazy(() => import("./components/sections/Contact"));

// Preload critical sections
const preloadSections = () => {
  const homeImport = import("./components/sections/Home");
  const aboutImport = import("./components/sections/About");
  // Preload on idle time
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
      homeImport;
      aboutImport;
    });
  }
};

// Call preload after initial render
setTimeout(preloadSections, 1000);

// Loading fallback component with reduced motion support
const SectionLoading = () => (
  <div 
    className="min-h-[60vh] flex items-center justify-center"
    role="status"
    aria-label="Loading section content"
  >
    <div className="text-center">
      <div 
        className="w-12 h-12 border-3 border-primary border-t-transparent rounded-full motion-safe:animate-spin mx-auto mb-3"
        aria-hidden="true"
      ></div>
      <p className="text-foreground/60 text-sm">Loading section...</p>
    </div>
  </div>
);

// Error fallback component with better semantics
const SectionError = ({ message, onRetry }) => (
  <div 
    className="min-h-[60vh] flex items-center justify-center p-6"
    role="alert"
    aria-labelledby="error-title"
  >
    <div className="text-center max-w-md">
      <div 
        className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-3"
        aria-hidden="true"
      >
        <span className="text-red-500 text-xl" aria-hidden="true">!</span>
      </div>
      <h3 id="error-title" className="text-lg font-semibold mb-2">
        Failed to load section
      </h3>
      <p className="text-foreground/60 text-sm mb-4">{message}</p>
      <button
        onClick={onRetry || (() => window.location.reload())}
        className="px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary/90 focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-colors"
        aria-label="Retry loading section"
      >
        Try Again
      </button>
    </div>
  </div>
);

// Optimized throttle function with cleanup
const throttle = (func, limit) => {
  let inThrottle;
  let lastFunc;
  let lastRan;
  
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      lastRan = Date.now();
      inThrottle = true;
      
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    } else {
      clearTimeout(lastFunc);
      lastFunc = setTimeout(() => {
        if (Date.now() - lastRan >= limit) {
          func.apply(this, args);
          lastRan = Date.now();
        }
      }, Math.max(limit - (Date.now() - lastRan), 0));
    }
  };
};

function App() {
  const { isLoading, loadingProgress } = useLoading();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const animationFrameRef = useRef(null);

  // Memoized scroll handler with requestAnimationFrame for performance
  const handleScroll = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    animationFrameRef.current = requestAnimationFrame(() => {
      const scrollY = window.scrollY;
      const winHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = winHeight > 0 ? (scrollY / winHeight) * 100 : 0;
      
      setScrollProgress(progress);
      setIsScrolled(scrollY > 50);
      animationFrameRef.current = null;
    });
  }, []);

  // Throttled scroll handler
  const throttledScroll = useMemo(
    () => throttle(handleScroll, 16),
    [handleScroll]
  );

  // Scroll effect with cleanup
  useEffect(() => {
    window.addEventListener("scroll", throttledScroll, { passive: true });
    throttledScroll(); // Initial call

    return () => {
      window.removeEventListener("scroll", throttledScroll);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [throttledScroll]);

  // Section IDs for navigation
  const sectionIds = useMemo(() => ["home", "about", "projects", "contact"], []);

  if (isLoading) {
    return <LoadingScreen progress={loadingProgress} />;
  }

  return (
    <ErrorBoundary>
      {/* Skip to content link - improved keyboard navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 
          bg-primary text-white px-4 py-2 rounded-lg z-50 focus:outline-none 
          focus:ring-2 focus:ring-primary focus:ring-offset-2"
        data-skip-link
      >
        Skip to main content
      </a>

      {/* Reading progress bar - with proper ARIA */}
      <div 
        className="fixed top-0 left-0 h-1 bg-gradient-to-r from-primary to-secondary z-50 motion-safe:transition-all motion-safe:duration-150"
        style={{ width: `${scrollProgress}%` }}
        role="progressbar"
        aria-valuenow={Math.round(scrollProgress)}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-label="Page scroll progress"
        tabIndex="-1"
      />

      <div className="min-h-screen bg-background text-foreground">
        <Navbar isScrolled={isScrolled} sectionIds={sectionIds} />
        
        <main id="main-content" className="relative focus:outline-none" tabIndex="-1">
          {/* Background decorations - optimized with will-change */}
          <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
            <div 
              className="absolute top-20 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl will-change-transform"
              aria-hidden="true"
            />
            <div 
              className="absolute bottom-20 right-0 w-96 h-96 bg-secondary/5 rounded-full blur-3xl will-change-transform"
              aria-hidden="true"
            />
          </div>

          {/* Sections with error boundaries and consistent spacing */}
          <ErrorBoundary 
            fallback={<SectionError 
              message="Failed to load home section" 
              onRetry={() => window.location.reload()}
            />}
          >
            <Suspense fallback={<SectionLoading />}>
              <section 
                id="home" 
                className="min-h-screen flex items-center scroll-mt-16"
                aria-label="Home section"
              >
                <Home />
              </section>
            </Suspense>
          </ErrorBoundary>

          <ErrorBoundary 
            fallback={<SectionError 
              message="Failed to load about section"
              onRetry={() => window.location.reload()}
            />}
          >
            <Suspense fallback={<SectionLoading />}>
              <section 
                id="about" 
                className="py-16 md:py-20 lg:py-24 scroll-mt-16"
                aria-label="About section"
              >
                <About />
              </section>
            </Suspense>
          </ErrorBoundary>

          <ErrorBoundary 
            fallback={<SectionError 
              message="Failed to load projects section"
              onRetry={() => window.location.reload()}
            />}
          >
            <Suspense fallback={<SectionLoading />}>
              <section 
                id="projects" 
                className="py-16 md:py-20 lg:py-24 scroll-mt-16"
                aria-label="Projects section"
              >
                <Projects />
              </section>
            </Suspense>
          </ErrorBoundary>

          <ErrorBoundary 
            fallback={<SectionError 
              message="Failed to load contact section"
              onRetry={() => window.location.reload()}
            />}
          >
            <Suspense fallback={<SectionLoading />}>
              <section 
                id="contact" 
                className="py-16 md:py-20 lg:py-24 scroll-mt-16"
                aria-label="Contact section"
              >
                <Contact />
              </section>
            </Suspense>
          </ErrorBoundary>
        </main>
        
        <Footer />
        <ScrollToTop />
      </div>
    </ErrorBoundary>
  );
}

export default App;