import React, { useCallback, useMemo, useState, useEffect, useRef } from "react";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [announcement, setAnnouncement] = useState('');
  const announcementTimerRef = useRef(null);

  // Announcements for screen readers
  useEffect(() => {
    if (announcement) {
      announcementTimerRef.current = setTimeout(() => {
        setAnnouncement('');
      }, 1000);
    }
    return () => {
      if (announcementTimerRef.current) {
        clearTimeout(announcementTimerRef.current);
      }
    };
  }, [announcement]);

  // Memoize scroll function with reduced motion support
  const scrollToSection = useCallback((sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const offset = 80;
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      
      window.scrollTo({
        top: element.offsetTop - offset,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
      
      // Announce for screen readers
      setAnnouncement(`Scrolling to ${sectionId} section`);
    }
  }, []);

  const scrollToTop = useCallback(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    window.scrollTo({ 
      top: 0, 
      behavior: prefersReducedMotion ? 'auto' : 'smooth' 
    });
    
    setAnnouncement('Scrolling to top of page');
  }, []);

  // Copy email with accessible notification
  const copyEmailToClipboard = useCallback(async () => {
    const email = "ms2440218@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
      
      // Create accessible toast notification
      const toast = document.createElement('div');
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.className = 'fixed bottom-4 right-4 bg-primary text-white px-4 py-2 rounded-lg shadow-lg z-50';
      toast.textContent = 'Email copied to clipboard!';
      document.body.appendChild(toast);
      
      setAnnouncement('Email copied to clipboard');
      
      setTimeout(() => toast.remove(), 3000);
    } catch (err) {
      console.error("Failed to copy email: ", err);
      setAnnouncement('Failed to copy email');
    }
  }, []);

  // Simplified quick links with ARIA labels
  const quickLinks = useMemo(() => [
    { label: "Home", id: "home", icon: "🏠", ariaLabel: "Navigate to Home section" },
    { label: "About", id: "about", icon: "👤", ariaLabel: "Navigate to About section" },
    { label: "Projects", id: "projects", icon: "💼", ariaLabel: "Navigate to Projects section" },
    { label: "Contact", id: "contact", icon: "📧", ariaLabel: "Navigate to Contact section" },
  ], []);

  // Simplified social links with proper external link attributes
  const socialLinks = useMemo(() => [
    { 
      name: "GitHub", 
      url: "https://github.com/Mahesh1354", 
      icon: "🐙",
      ariaLabel: "Visit my GitHub profile (opens in new tab)"
    },
    { 
      name: "LinkedIn", 
      url: "https://linkedin.com/in/mahesh-swami-3b4950268", 
      icon: "🔗",
      ariaLabel: "Connect with me on LinkedIn (opens in new tab)"
    },
    { 
      name: "Twitter", 
      url: "https://x.com/MaheshS90384331", 
      icon: "🐦",
      ariaLabel: "Follow me on Twitter (opens in new tab)"
    },
  ], []);

  // Simplified tech stack with ARIA labels
  const techStack = useMemo(() => [
    { name: "React", icon: "⚛️", ariaLabel: "Built with React" },
    { name: "Vite", icon: "⚡", ariaLabel: "Built with Vite" },
    { name: "Tailwind", icon: "🎨", ariaLabel: "Styled with Tailwind CSS" },
    { name: "JavaScript", icon: "📜", ariaLabel: "Powered by JavaScript" },
  ], []);

  // Handle contact button click
  const handleContactClick = useCallback(() => {
    scrollToSection("contact");
    setAnnouncement("Navigating to contact section");
  }, [scrollToSection]);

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

      <footer 
        className="bg-card border-t border-border"
        role="contentinfo"
        aria-label="Site footer"
      >
        <div className="container-custom">
          <div className="py-12">
            {/* Main Footer Content */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
              {/* Brand */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center" aria-hidden="true">
                    <span className="text-white font-bold">MS</span>
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Mahesh Swami</h2>
                    <p className="text-sm text-foreground/70">Full Stack Developer</p>
                  </div>
                </div>
                <p className="text-sm text-foreground/70 leading-relaxed">
                  Passionate about building web applications. Seeking internship opportunities.
                </p>
              </div>

              {/* Quick Links */}
              <div>
                <h3 className="font-semibold mb-4">Quick Links</h3>
                <ul className="space-y-2" aria-label="Quick navigation links">
                  {quickLinks.map((link) => (
                    <li key={link.id}>
                      <button
                        onClick={() => scrollToSection(link.id)}
                        className="text-foreground/70 hover:text-primary transition-colors text-sm flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg px-2 py-1"
                        aria-label={link.ariaLabel}
                      >
                        <span aria-hidden="true">{link.icon}</span>
                        {link.label}
                      </button>
                    </li>
                  ))}
                  <li>
                    <a
                      href="/Mahesh_Swami_Resume.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground/70 hover:text-primary transition-colors text-sm flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg px-2 py-1"
                      aria-label="Download my resume (PDF document)"
                    >
                      <span aria-hidden="true">📄</span> 
                      Resume
                      <span className="sr-only">(opens in new tab)</span>
                    </a>
                  </li>
                </ul>
              </div>

              {/* Built With */}
              <div>
                <h3 className="font-semibold mb-4">Built With</h3>
                <ul className="flex flex-wrap gap-2" aria-label="Technologies used">
                  {techStack.map((tech) => (
                    <li key={tech.name}>
                      <span
                        className="px-2 py-1 bg-secondary/30 rounded-md text-xs flex items-center gap-1"
                        aria-label={tech.ariaLabel}
                      >
                        <span aria-hidden="true">{tech.icon}</span>
                        {tech.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Connect */}
              <div>
                <h3 className="font-semibold mb-4">Connect</h3>
                <ul className="flex gap-2 mb-4" aria-label="Social media links">
                  {socialLinks.map((social) => (
                    <li key={social.name}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-11 h-11 bg-secondary/30 rounded-lg flex items-center justify-center hover:bg-primary hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                        aria-label={social.ariaLabel}
                        style={{ minWidth: '44px', minHeight: '44px' }}
                      >
                        <span aria-hidden="true">{social.icon}</span>
                      </a>
                    </li>
                  ))}
                </ul>
                
                {/* Email */}
                <button
                  onClick={copyEmailToClipboard}
                  className="text-left text-sm text-foreground/70 hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg px-2 py-1"
                  aria-label="Copy email address to clipboard"
                >
                  ms2440218@gmail.com
                </button>
              </div>
            </div>

            {/* Bottom Bar */}
            <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-sm text-foreground/70">
                © {currentYear} Mahesh Swami. All rights reserved.
              </p>
              
              <div className="flex items-center gap-4">
                <span className="text-xs text-foreground/50" aria-label="Last updated March 2026">
                  Last updated: March 2026
                </span>
                
                <button
                  onClick={handleContactClick}
                  className="text-sm text-primary hover:text-primary/80 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg px-2 py-1"
                  aria-label="Navigate to contact section"
                >
                  Let's work together
                </button>

                <button
                  onClick={scrollToTop}
                  className="text-sm text-foreground/70 hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg px-2 py-1"
                  aria-label="Back to top of page"
                >
                  ↑ Top
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

// Add display name for debugging
Footer.displayName = 'Footer';

export default React.memo(Footer);