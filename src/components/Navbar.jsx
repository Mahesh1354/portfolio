import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";
import useTheme from "../hooks/useTheme";
import ThemeToggle from "./ThemeToggle";
import MobileMenu from "./MobileMenu";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [isResumeLoading, setIsResumeLoading] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const { theme } = useTheme(); // Keep this for potential future use

  const tooltipTimeoutRef = useRef(null);
  const observerRef = useRef(null);
  const navRef = useRef(null);
  const scrollTimeoutRef = useRef(null);
  const focusTimeoutRef = useRef(null);

  // Memoized nav items with proper aria labels
  const navItems = useMemo(
    () => [
      {
        id: "home",
        label: "Home",
        icon: "🏠",
        shortcut: "H",
        key: "1",
        ariaLabel: "Navigate to Home section",
      },
      {
        id: "about",
        label: "About",
        icon: "👤",
        shortcut: "A",
        key: "2",
        ariaLabel: "Navigate to About section",
      },
      {
        id: "projects",
        label: "Projects",
        icon: "💼",
        shortcut: "P",
        key: "3",
        ariaLabel: "Navigate to Projects section",
      },
      {
        id: "contact",
        label: "Contact",
        icon: "📧",
        shortcut: "C",
        key: "4",
        ariaLabel: "Navigate to Contact section",
      },
    ],
    [],
  );

  // Optimized intersection observer with better rootMargin
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        requestAnimationFrame(() => {
          // Get all visible sections sorted by visibility
          const visibleEntries = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

          if (visibleEntries.length > 0) {
            setActiveSection(visibleEntries[0].target.id);
          }
        });
      },
      {
        root: null,
        rootMargin: "-100px 0px -200px 0px", // Less aggressive for better detection
        threshold: [0.1, 0.25, 0.5], // Lower thresholds for earlier detection
      },
    );

    const sections = navItems.map((item) => item.id);
    sections.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observerRef.current.observe(element);
    });

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [navItems]);

  // Scroll-based fallback for active section detection
  useEffect(() => {
    const handleScrollHighlight = () => {
      const sections = ["home", "about", "projects", "contact"];
      const scrollPosition = window.scrollY + 150; // Offset for navbar

      for (const sectionId of sections) {
        const section = document.getElementById(sectionId);
        if (section) {
          const sectionTop = section.offsetTop;
          const sectionBottom = sectionTop + section.offsetHeight;

          if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    // Initial check after a small delay to ensure DOM is ready
    const timer = setTimeout(handleScrollHighlight, 100);

    window.addEventListener("scroll", handleScrollHighlight, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", handleScrollHighlight);
    };
  }, []);

  // Optimized scroll handler with passive event and throttle
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 20);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial check

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Keyboard shortcuts with improved accessibility
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if typing in input
      if (e.target.matches("input, textarea, [contenteditable]")) return;

      // Cmd+K or Ctrl+K to open resume
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        handleResumeClick(e);
        return;
      }

      // Number keys for navigation (1-4) - with screen reader announcement
      if (/^[1-4]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        const index = parseInt(e.key) - 1;
        scrollToSection(navItems[index].id);

        // Announce navigation for screen readers
        const announcement = document.getElementById("nav-announcer");
        if (announcement) {
          announcement.textContent = `Navigating to ${navItems[index].label} section`;
        }
        return;
      }

      // Alt+key for navigation
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const altKeyToId = {
          h: "home",
          a: "about",
          p: "projects",
          c: "contact",
        };
        if (altKeyToId[e.key]) {
          e.preventDefault();
          scrollToSection(altKeyToId[e.key]);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navItems]);

  // Tooltip handlers with improved accessibility
  const handleTooltipMouseEnter = useCallback(() => {
    tooltipTimeoutRef.current = setTimeout(() => {
      setShowTooltip(true);
    }, 300);
  }, []);

  const handleTooltipMouseLeave = useCallback(() => {
    if (tooltipTimeoutRef.current) {
      clearTimeout(tooltipTimeoutRef.current);
      tooltipTimeoutRef.current = null;
    }
    setShowTooltip(false);
  }, []);

  // Handle smooth scroll to section with improved focus management
  const scrollToSection = useCallback((sectionId) => {
    const element = document.getElementById(sectionId);
    if (!element) return;

    // Clear any pending timeouts
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    if (focusTimeoutRef.current) {
      clearTimeout(focusTimeoutRef.current);
    }

    // Get navbar height dynamically for better responsive offset
    const navbarHeight = navRef.current?.offsetHeight || 80;
    const offset = navbarHeight + 16; // Add extra padding

    const elementPosition = element.offsetTop - offset;

    // Update active section immediately
    setActiveSection(sectionId);

    // Smooth scroll with fallback for prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    window.scrollTo({
      top: elementPosition,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });

    // Update URL hash without scrolling
    history.pushState(null, null, `#${sectionId}`);

    // Focus management after scroll with better timing
    scrollTimeoutRef.current = setTimeout(
      () => {
        element.setAttribute("tabindex", "-1");
        element.focus({ preventScroll: true });

        // Announce for screen readers
        const announcement = document.getElementById("nav-announcer");
        if (announcement) {
          announcement.textContent = `Now viewing ${sectionId} section`;
        }

        focusTimeoutRef.current = setTimeout(() => {
          element.removeAttribute("tabindex");
          focusTimeoutRef.current = null;
        }, 1000);

        scrollTimeoutRef.current = null;
      },
      prefersReducedMotion ? 100 : 500,
    ); // Shorter delay for reduced motion

    // Close mobile menu if open
    if (window.innerWidth < 768) {
      window.dispatchEvent(new CustomEvent("closeMobileMenu"));
    }
  }, []);

  // Handle resume download with improved error handling
  const handleResumeClick = useCallback(async (e) => {
    e?.preventDefault();
    setIsResumeLoading(true);

    // Announce for screen readers
    const announcement = document.getElementById("nav-announcer");
    if (announcement) {
      announcement.textContent = "Loading resume";
    }

    try {
      // Check if file exists (optional, can be removed for production)
      const response = await fetch("/Mahesh_Swami_Resume.pdf", {
        method: "HEAD",
        cache: "force-cache",
      });

      if (!response.ok) throw new Error("Resume not found");

      // Open in new tab with proper security attributes
      window.open("/Mahesh_Swami_Resume.pdf", "_blank", "noopener,noreferrer");

      if (announcement) {
        announcement.textContent = "Resume opened successfully";
      }
    } catch (error) {
      console.error("Failed to open resume:", error);

      // Announce error for screen readers
      if (announcement) {
        announcement.textContent = "Failed to load resume. Please try again.";
      }

      // Fallback with better UX
      const shouldDownload = window.confirm(
        "Resume file couldn't be opened. Would you like to download it instead?",
      );

      if (shouldDownload) {
        // Create and trigger download
        const link = document.createElement("a");
        link.href = "/Mahesh_Swami_Resume.pdf";
        link.download = "Mahesh_Swami_Resume.pdf";
        link.click();
      }
    } finally {
      setIsResumeLoading(false);
    }
  }, []);

  // Prefetch resume with proper attributes
  const prefetchResume = useCallback(() => {
    if (!document.querySelector('link[rel="prefetch"][href*="Resume"]')) {
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.href = "/Mahesh_Swami_Resume.pdf";
      link.as = "document";
      link.crossOrigin = "anonymous";
      document.head.appendChild(link);
    }
  }, []);

  // Cleanup all timeouts on unmount
  useEffect(() => {
    return () => {
      if (tooltipTimeoutRef.current) {
        clearTimeout(tooltipTimeoutRef.current);
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      if (focusTimeoutRef.current) {
        clearTimeout(focusTimeoutRef.current);
      }
    };
  }, []);

  // Memoized navbar classes with better responsive design
  const navbarClasses = useMemo(() => {
    const baseClasses =
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300";
    return isScrolled
      ? `${baseClasses} bg-background/95 backdrop-blur-md border-b border-border/40 shadow-sm supports-[backdrop-filter]:bg-background/80`
      : `${baseClasses} bg-transparent`;
  }, [isScrolled]);

  return (
    <>
      {/* Screen reader announcements - moved to top for better accessibility */}
      <div
        id="nav-announcer"
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      />

      {/* Skip to main content link - improved visibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-20 focus:left-4 
          bg-primary text-white px-4 py-2 rounded-lg z-[60] focus:outline-none 
          focus:ring-2 focus:ring-primary focus:ring-offset-2"
      >
        Skip to main content
      </a>

      <nav
        ref={navRef}
        className={navbarClasses}
        aria-label="Main navigation"
        role="navigation"
      >
        <div className="container-custom">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo - improved accessibility */}
            {/* Logo - improved accessibility with better contrast */}
            <div className="flex items-center">
              <button
                onClick={() => scrollToSection("home")}
                className="flex items-center space-x-3 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background rounded-lg p-1 group"
                aria-label="Go to home section"
              >
                {/* Fixed logo container with better light mode contrast */}
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600 to-primary-500 dark:from-primary-500 dark:to-primary-400 flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
                  <span
                    className="text-white font-bold text-lg"
                    aria-hidden="true"
                  >
                    MS
                  </span>
                </div>

                <div className="hidden sm:block">
                  <span className="text-xl font-bold text-foreground block leading-tight">
                    Mahesh Swami
                  </span>
                  <span className="text-xs text-foreground/60">
                    Full Stack Developer
                  </span>
                </div>
              </button>
            </div>

            {/* Desktop Navigation - improved semantics */}
            <div className="hidden md:flex items-center space-x-1" role="list">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`
                    relative px-4 py-2 rounded-lg text-sm font-medium
                    transition-colors duration-200 focus:outline-none
                    focus:ring-2 focus:ring-primary focus:ring-offset-2
                    focus:ring-offset-background group
                    ${
                      activeSection === item.id
                        ? "text-primary"
                        : "text-foreground/70 hover:text-foreground"
                    }
                  `}
                  aria-current={activeSection === item.id ? "page" : undefined}
                  aria-label={item.ariaLabel}
                  role="listitem"
                >
                  <span className="flex items-center gap-2">
                    <span className="text-base" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                    <span className="sr-only">(Press {item.shortcut} key)</span>
                  </span>

                  {/* Active indicator */}
                  {activeSection === item.id && (
                    <span
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-primary rounded-full"
                      aria-hidden="true"
                    />
                  )}
                </button>
              ))}

              {/* Divider */}
              <span className="w-px h-6 bg-border mx-2" aria-hidden="true" />

              {/* Resume Button - improved accessibility */}
              <div className="relative" role="listitem">
                <button
                  onClick={handleResumeClick}
                  onMouseEnter={prefetchResume}
                  onFocus={handleTooltipMouseEnter}
                  onBlur={handleTooltipMouseLeave}
                  onMouseLeave={handleTooltipMouseLeave}
                  disabled={isResumeLoading}
                  className={`
                    px-4 py-2 rounded-lg text-sm font-semibold
                    transition-all duration-200 focus:outline-none
                    focus:ring-2 focus:ring-primary focus:ring-offset-2
                    focus:ring-offset-background disabled:opacity-50
                    group
                    ${
                      isResumeLoading
                        ? "bg-primary/50 cursor-wait"
                        : "bg-primary hover:bg-primary/90 text-white"
                    }
                  `}
                  aria-label="Download resume (Command+K)"
                  aria-busy={isResumeLoading}
                  aria-describedby="resume-shortcut"
                >
                  {isResumeLoading ? (
                    <span className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4 motion-safe:animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      <span>Loading...</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      <span>Resume</span>
                      <span
                        id="resume-shortcut"
                        className="text-xs opacity-60 hidden lg:inline"
                        aria-hidden="true"
                      >
                        ⌘K
                      </span>
                    </span>
                  )}
                </button>

                {/* Tooltip - improved accessibility */}
                <div
                  className={`
                    absolute -bottom-12 left-1/2 -translate-x-1/2 px-3 py-2
                    bg-foreground text-background text-xs rounded-lg
                    whitespace-nowrap shadow-lg transition-all duration-200
                    ${showTooltip ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1 pointer-events-none"}
                  `}
                  role="tooltip"
                  id="resume-tooltip"
                  aria-hidden={!showTooltip}
                >
                  <span>Download PDF • ⌘K</span>
                  <div
                    className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-foreground rotate-45"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Theme Toggle */}
              <div className="ml-2" role="listitem">
                <ThemeToggle />
              </div>
            </div>

            {/* Mobile Menu - improved semantics */}
            <div className="flex items-center md:hidden gap-2">
              <button
                onClick={handleResumeClick}
                disabled={isResumeLoading}
                className="p-2 rounded-lg bg-primary text-white focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                aria-label="Download resume"
                aria-busy={isResumeLoading}
              >
                {isResumeLoading ? (
                  <svg
                    className="w-5 h-5 motion-safe:animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                )}
              </button>

              <ThemeToggle />

              <MobileMenu
                navItems={navItems}
                activeSection={activeSection}
                scrollToSection={scrollToSection}
                onResumeClick={handleResumeClick}
                isResumeLoading={isResumeLoading}
              />
            </div>
          </div>
        </div>
      </nav>

      {/* Spacer - with dynamic height based on navbar */}
      <div className="h-16 lg:h-20" aria-hidden="true" />
    </>
  );
};

export default React.memo(Navbar);
