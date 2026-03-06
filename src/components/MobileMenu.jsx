import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

const MobileMenu = ({
  navItems,
  activeSection,
  scrollToSection,
  onResumeClick,
  isResumeLoading,
  isOpen: controlledIsOpen,
  onClose,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  
  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const firstMenuItemRef = useRef(null);
  const lastMenuItemRef = useRef(null);
  const closeButtonRef = useRef(null);

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    
    const handler = (e) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Use controlled state if provided
  const open = controlledIsOpen !== undefined ? controlledIsOpen : isOpen;

  const handleClose = useCallback(() => {
    if (controlledIsOpen === undefined) {
      setIsOpen(false);
    }
    if (onClose) onClose(true);
    
    // Return focus to menu button with proper timing
    const focusTimer = setTimeout(() => {
      menuButtonRef.current?.focus();
    }, reducedMotion ? 0 : 300);
    
    return () => clearTimeout(focusTimer);
  }, [controlledIsOpen, onClose, reducedMotion]);

  const handleOpen = useCallback(() => {
    if (controlledIsOpen === undefined) {
      setIsOpen(true);
    }
    if (onClose) onClose(false);
  }, [controlledIsOpen, onClose]);

  const toggleMenu = useCallback(() => {
    if (open) {
      handleClose();
    } else {
      handleOpen();
    }
  }, [open, handleOpen, handleClose]);

  const handleNavClick = useCallback((sectionId) => {
    scrollToSection(sectionId);
    handleClose();
  }, [scrollToSection, handleClose]);

  const handleResumeClickWrapper = useCallback((e) => {
    onResumeClick(e);
    handleClose();
  }, [onResumeClick, handleClose]);

  // Handle escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape" && open) {
        e.preventDefault(); // Prevent default escape behavior
        handleClose();
      }
    };

    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [open, handleClose]);

  // Focus trap when menu is open
  useEffect(() => {
    if (open) {
      // Focus the first focusable element (close button)
      closeButtonRef.current?.focus();
    }
  }, [open]);

  // Keyboard navigation within menu
  const handleMenuKeyDown = useCallback((e) => {
    if (!open) return;
    
    // Trap focus within menu
    if (e.key === 'Tab') {
      const focusableElements = menuRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      ) || [];
      
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      
      if (e.shiftKey) {
        // Shift+Tab: If on first element, move to last
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        }
      } else {
        // Tab: If on last element, move to first
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    }
    
    // Arrow key navigation within menu items
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      
      const menuItems = menuRef.current?.querySelectorAll('nav button') || [];
      const currentIndex = Array.from(menuItems).indexOf(document.activeElement);
      
      if (currentIndex !== -1) {
        let nextIndex;
        if (e.key === 'ArrowDown') {
          nextIndex = (currentIndex + 1) % menuItems.length;
        } else {
          nextIndex = (currentIndex - 1 + menuItems.length) % menuItems.length;
        }
        menuItems[nextIndex]?.focus();
      }
    }
  }, [open]);

  useEffect(() => {
    document.addEventListener('keydown', handleMenuKeyDown);
    return () => document.removeEventListener('keydown', handleMenuKeyDown);
  }, [handleMenuKeyDown]);

  // Lock body scroll when menu is open with proper cleanup
  useEffect(() => {
    if (open) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      document.body.style.paddingRight = `${scrollbarWidth}px`; // Prevent layout shift
      
      return () => {
        document.body.style.overflow = "";
        document.body.style.paddingRight = "";
      };
    }
  }, [open]);

  // Animation variants with reduced motion support
  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: reducedMotion ? 0 : 0.2 } },
    exit: { opacity: 0, transition: { duration: reducedMotion ? 0 : 0.15 } }
  };

  const menuVariants = {
    hidden: { x: "100%" },
    visible: { 
      x: 0,
      transition: { 
        type: reducedMotion ? "tween" : "spring",
        damping: reducedMotion ? 0 : 25,
        stiffness: reducedMotion ? 0 : 300,
        duration: reducedMotion ? 0 : 0.25
      }
    },
    exit: { 
      x: "100%",
      transition: { 
        type: "tween", 
        duration: reducedMotion ? 0 : 0.2 
      }
    }
  };

  // Quick links with proper external link attributes
  const quickLinks = useMemo(() => [
    { 
      label: "Resume", 
      icon: "📄", 
      href: "/Mahesh_Swami_Resume.pdf",
      description: "Download my resume (PDF)"
    },
    { 
      label: "GitHub", 
      icon: "💻", 
      href: "https://github.com/Mahesh1354",
      description: "Visit my GitHub profile (opens in new tab)"
    },
    { 
      label: "LinkedIn", 
      icon: "🔗", 
      href: "https://linkedin.com/in/mahesh-swami-3b4950268",
      description: "Connect with me on LinkedIn (opens in new tab)"
    },
  ], []);

  return (
    <>
      {/* Screen reader announcement for menu state */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {open ? "Mobile navigation menu opened" : "Mobile navigation menu closed"}
      </div>

      {/* Menu Button - Fixed visibility with explicit dimensions */}
      <button
        ref={menuButtonRef}
        onClick={toggleMenu}
        className="md:hidden relative w-11 h-11 rounded-lg bg-secondary/20 hover:bg-secondary/40 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 z-50 border border-border/50 flex items-center justify-center touch-manipulation"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-haspopup="dialog"
        style={{ minWidth: '44px', minHeight: '44px' }} // Ensure touch target size
      >
        {open ? (
          // Close (X) icon
          <svg 
            className="w-5 h-5 text-foreground" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor" 
            strokeWidth={2}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          // Hamburger icon
          <svg 
            className="w-5 h-5 text-foreground" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor" 
            strokeWidth={2}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* Overlay */}
            <motion.div
              key="overlay"
              variants={overlayVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
              onClick={handleClose}
              aria-hidden="true"
            />

            {/* Menu Panel */}
            <motion.div
              key="menu"
              id="mobile-menu"
              ref={menuRef}
              variants={menuVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed top-0 right-0 h-full w-80 max-w-[90vw] bg-background border-l border-border shadow-2xl z-50 md:hidden overflow-y-auto"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation menu"
              aria-describedby="menu-description"
            >
              <div className="p-6">
                {/* Hidden description for screen readers */}
                <div id="menu-description" className="sr-only">
                  Use Tab to navigate menu items. Press Escape to close.
                </div>

                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-lg">
                      <span className="text-white font-bold text-lg" aria-hidden="true">MS</span>
                    </div>
                    <div>
                      <div className="font-bold text-foreground">Mahesh Swami</div>
                      <div className="text-xs text-foreground/60">Full Stack Developer</div>
                    </div>
                  </div>
                  <button
                    ref={closeButtonRef}
                    onClick={handleClose}
                    className="p-3 hover:bg-secondary/80 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-primary touch-manipulation"
                    aria-label="Close menu"
                    style={{ minWidth: '44px', minHeight: '44px' }}
                  >
                    <svg className="w-5 h-5 text-foreground/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Navigation */}
                <nav className="space-y-2 mb-8" aria-label="Mobile navigation sections">
                  {navItems.map((item, index) => (
                    <button
                      key={item.id}
                      ref={index === 0 ? firstMenuItemRef : index === navItems.length - 1 ? lastMenuItemRef : null}
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full px-4 py-4 rounded-xl flex items-center gap-3 transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 touch-manipulation
                        ${activeSection === item.id
                          ? "bg-primary text-white shadow-md"
                          : "text-foreground/70 hover:bg-secondary/50 hover:text-foreground"
                        }`}
                      aria-current={activeSection === item.id ? "page" : undefined}
                      aria-label={`Navigate to ${item.label} section`}
                      style={{ minHeight: '44px' }}
                    >
                      <span className="text-xl" aria-hidden="true">{item.icon}</span>
                      <span className="font-medium">{item.label}</span>
                    </button>
                  ))}
                </nav>

                {/* Quick Links */}
                <div className="border-t border-border pt-6 mb-6">
                  <h4 id="quick-links-heading" className="text-xs font-semibold text-foreground/50 uppercase tracking-wider mb-3 px-4">
                    Quick Links
                  </h4>
                  <div className="space-y-2" role="list" aria-labelledby="quick-links-heading">
                    {quickLinks.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 px-4 py-3 rounded-lg text-foreground/70 hover:bg-secondary/50 hover:text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 touch-manipulation"
                        onClick={handleClose}
                        aria-label={link.description}
                        style={{ minHeight: '44px' }}
                        role="listitem"
                      >
                        <span className="text-lg" aria-hidden="true">{link.icon}</span>
                        <span className="text-sm">{link.label}</span>
                        <span className="sr-only">(opens in new tab)</span>
                      </a>
                    ))}
                  </div>
                </div>

                {/* Resume Button */}
                <button
                  onClick={handleResumeClickWrapper}
                  disabled={isResumeLoading}
                  className={`w-full py-4 rounded-xl font-medium flex items-center justify-center gap-2 transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 touch-manipulation
                    ${isResumeLoading
                      ? "bg-primary/50 cursor-wait"
                      : "bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-xl"
                    }`}
                  aria-label="Download resume"
                  aria-busy={isResumeLoading}
                  style={{ minHeight: '44px' }}
                >
                  {isResumeLoading ? (
                    <>
                      <svg 
                        className="w-4 h-4 motion-safe:animate-spin" 
                        viewBox="0 0 24 24" 
                        fill="none" 
                        aria-hidden="true"
                      >
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      <span>Loading...</span>
                    </>
                  ) : (
                    <>
                      <span className="text-lg" aria-hidden="true">📄</span>
                      <span>Download Resume</span>
                    </>
                  )}
                </button>

                {/* Footer */}
                <div className="mt-6 text-center text-[10px] text-foreground/30">
                  © {new Date().getFullYear()} Mahesh Swami
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default React.memo(MobileMenu);