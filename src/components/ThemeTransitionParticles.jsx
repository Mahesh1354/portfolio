import React, { useEffect, useRef, useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const ThemeTransitionParticles = ({ active, onComplete }) => {
  const containerRef = useRef(null);
  const particlesRef = useRef([]);
  const animationFrameRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    
    const handler = (e) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Create particles with improved performance and accessibility
  const createParticles = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    // Clear any existing particles
    particlesRef.current.forEach(p => p.remove());
    particlesRef.current = [];

    // Respect reduced motion preference
    if (reducedMotion) {
      // Skip animation but still call onComplete
      if (onComplete) onComplete();
      return;
    }

    // Create particles with canvas for better performance (optional)
    // Using DOM elements with reduced count for performance
    const particleCount = 15; // Further optimized count for performance
    const particles = [];

    // Get theme colors from CSS variables
    const computedStyle = getComputedStyle(document.documentElement);
    const primaryColor = computedStyle.getPropertyValue('--primary-500').trim();
    const secondaryColor = computedStyle.getPropertyValue('--secondary-500').trim();

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement("div");
      particle.className = "theme-particle";
      
      // Random starting position
      const x = Math.random() * window.innerWidth;
      const y = Math.random() * window.innerHeight;
      
      // Random direction with variation
      const angle = Math.random() * Math.PI * 2;
      const distance = 80 + Math.random() * 80; // Reduced distance for subtler effect
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance;
      
      // Random size
      const size = 2 + Math.random() * 3;
      
      // Random color between primary and secondary
      const color = i % 2 === 0 
        ? `hsl(${primaryColor})` 
        : `hsl(${secondaryColor || '217.2 91.2% 59.8%'})`;
      
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.backgroundColor = color;
      particle.style.borderRadius = '50%';
      particle.style.position = 'absolute';
      particle.style.willChange = 'transform, opacity';
      particle.style.pointerEvents = 'none';
      particle.style.setProperty('--dx', `${dx}px`);
      particle.style.setProperty('--dy', `${dy}px`);
      particle.style.animationDelay = `${Math.random() * 0.2}s`;
      particle.style.animationDuration = `${0.6 + Math.random() * 0.4}s`;
      
      // Add ARIA hidden since these are decorative
      particle.setAttribute('aria-hidden', 'true');
      
      container.appendChild(particle);
      particles.push(particle);
    }
    
    particlesRef.current = particles;
  }, [onComplete, reducedMotion]);

  // Clean up particles
  const cleanupParticles = useCallback(() => {
    particlesRef.current.forEach(p => {
      if (p && p.parentNode) {
        p.remove();
      }
    });
    particlesRef.current = [];
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }, []);

  // Handle active state changes
  useEffect(() => {
    if (!active) {
      cleanupParticles();
      return;
    }

    // If reduced motion, don't create particles, just call onComplete
    if (reducedMotion) {
      if (onComplete) onComplete();
      return;
    }

    createParticles();

    // Clean up particles after animation
    const timer = setTimeout(() => {
      cleanupParticles();
      if (onComplete) onComplete();
    }, 1200); // Slightly shorter duration

    return () => {
      clearTimeout(timer);
      cleanupParticles();
    };
  }, [active, createParticles, cleanupParticles, onComplete, reducedMotion]);

  // Add global styles for particle animations
  useEffect(() => {
    // Check if styles already exist
    if (document.getElementById('theme-particle-styles')) return;

    const styleSheet = document.createElement('style');
    styleSheet.id = 'theme-particle-styles';
    styleSheet.textContent = `
      @keyframes particleFloat {
        0% {
          transform: translate(0, 0) scale(1);
          opacity: 0.7;
        }
        50% {
          opacity: 1;
        }
        100% {
          transform: translate(var(--dx), var(--dy)) scale(0);
          opacity: 0;
        }
      }
      
      .theme-particle {
        position: absolute;
        border-radius: 50%;
        pointer-events: none;
        will-change: transform, opacity;
        animation: particleFloat ease-out forwards;
        box-shadow: 0 0 10px currentColor;
      }

      @media (prefers-reduced-motion: reduce) {
        .theme-particle {
          animation: none !important;
          display: none !important;
        }
      }
    `;
    document.head.appendChild(styleSheet);

    return () => {
      const existingStyle = document.getElementById('theme-particle-styles');
      if (existingStyle) {
        existingStyle.remove();
      }
    };
  }, []);

  // Animation variants for container
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.2 } },
    exit: { opacity: 0, transition: { duration: 0.2 } }
  };

  // Don't render anything if reduced motion is enabled
  if (reducedMotion) return null;

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          ref={containerRef}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 pointer-events-none z-[9998] overflow-hidden"
          aria-hidden="true"
        />
      )}
    </AnimatePresence>
  );
};

// Add display name for debugging
ThemeTransitionParticles.displayName = 'ThemeTransitionParticles';

export default React.memo(ThemeTransitionParticles);