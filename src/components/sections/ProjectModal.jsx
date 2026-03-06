import React, { useEffect, useCallback, useRef, useState } from "react";
import ReactDOM from "react-dom";
import { motion, AnimatePresence } from "framer-motion";

const ProjectModal = ({ project, isOpen, onClose }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [showLightbox, setShowLightbox] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);
  const announcementTimerRef = useRef(null);

  // Store the previously focused element
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
    }
  }, [isOpen]);

  // Handle escape key with proper event handling
  const handleEscKey = useCallback(
    (e) => {
      if (e.key === "Escape") {
        e.preventDefault(); // Prevent default escape behavior
        if (showLightbox) {
          setShowLightbox(false);
          setAnnouncement('Lightbox closed');
        } else {
          onClose();
          setAnnouncement('Modal closed');
        }
      }
    },
    [onClose, showLightbox]
  );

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

  // Focus trap management with improved accessibility
  useEffect(() => {
    if (!isOpen) return;

    const focusableElements = modalRef.current?.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstFocusable = focusableElements?.[0];
    const lastFocusable = focusableElements?.[focusableElements.length - 1];

    const handleFocusTrap = (e) => {
      if (e.key === "Tab") {
        if (e.shiftKey) {
          if (document.activeElement === firstFocusable) {
            e.preventDefault();
            lastFocusable?.focus();
          }
        } else {
          if (document.activeElement === lastFocusable) {
            e.preventDefault();
            firstFocusable?.focus();
          }
        }
      }
    };

    // Focus first element with a small delay for animation
    const focusTimer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 150);

    document.addEventListener("keydown", handleEscKey);
    document.addEventListener("keydown", handleFocusTrap);
    
    // Lock body scroll and prevent background interactions
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${window.innerWidth - document.documentElement.clientWidth}px`;

    // Announce modal opening
    setAnnouncement(`Modal opened for project: ${project.title}`);

    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleEscKey);
      document.removeEventListener("keydown", handleFocusTrap);
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      
      // Restore focus with a small delay
      setTimeout(() => {
        if (previousFocusRef.current) {
          previousFocusRef.current.focus();
        }
      }, 50);
    };
  }, [isOpen, handleEscKey, project?.title]);

  // Share project with improved error handling
  const handleShare = useCallback(async () => {
    const shareData = {
      title: project.title,
      text: project.description,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        setAnnouncement('Project shared successfully');
      } else {
        await navigator.clipboard.writeText(window.location.href);
        // Use a more accessible alert alternative
        const alertDiv = document.createElement('div');
        alertDiv.setAttribute('role', 'alert');
        alertDiv.className = 'fixed top-4 right-4 bg-primary text-white px-4 py-2 rounded-lg shadow-lg z-[300]';
        alertDiv.textContent = 'Link copied to clipboard! 📋';
        document.body.appendChild(alertDiv);
        setTimeout(() => alertDiv.remove(), 3000);
        setAnnouncement('Link copied to clipboard');
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Error sharing:", error);
        setAnnouncement('Failed to share project');
      }
    }
  }, [project]);

  // Simplified animation variants with reduced motion support
  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.2 } },
    exit: { opacity: 0, transition: { duration: 0.15 } }
  };

  const modalVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", damping: 25, stiffness: 300 }
    },
    exit: { 
      opacity: 0, 
      y: 30,
      transition: { duration: 0.15 }
    }
  };

  if (!isOpen || !project) return null;

  return ReactDOM.createPortal(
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

      <AnimatePresence mode="wait">
        {isOpen && (
          <motion.div
            key="modal-backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50"
            onClick={onClose}
            role="presentation"
          >
            <motion.div
              ref={modalRef}
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden bg-background rounded-xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-title"
              aria-describedby="modal-description"
            >
              {/* Header with actions */}
              <div className="sticky top-0 z-10 flex justify-end gap-2 p-4 bg-background/80 backdrop-blur-sm border-b border-border">
                <button
                  onClick={handleShare}
                  className="p-2 rounded-lg hover:bg-secondary/80 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  aria-label="Share project"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                </button>
                <button
                  ref={closeButtonRef}
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-secondary/80 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  aria-label="Close modal"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Content */}
              <div className="overflow-y-auto max-h-[calc(90vh-4rem)] p-6">
                {/* Title and badges */}
                <div className="mb-6">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <h2 id="modal-title" className="text-2xl md:text-3xl font-bold">
                      {project.title}
                    </h2>
                    {project.featured && (
                      <span className="px-2 py-1 bg-primary text-white text-xs rounded-full whitespace-nowrap">
                        Featured
                      </span>
                    )}
                  </div>
                  
                  {/* Metadata - with proper labeling */}
                  <div className="flex flex-wrap gap-3 mt-2 text-sm text-foreground/60">
                    <span className="flex items-center gap-1">
                      <span className="text-base" aria-hidden="true">📅</span> 
                      <span>{project.year}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="text-base" aria-hidden="true">👤</span> 
                      <span>{project.role}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="text-base" aria-hidden="true">⏱️</span> 
                      <span>{project.duration}</span>
                    </span>
                    {project.team && (
                      <span className="flex items-center gap-1">
                        <span className="text-base" aria-hidden="true">👥</span> 
                        <span>{project.team}</span>
                      </span>
                    )}
                    <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">
                      {project.category === "fullstack" ? "Full Stack" : 
                       project.category === "frontend" ? "Frontend" : "Backend"}
                    </span>
                  </div>
                </div>

                {/* Image with improved accessibility */}
                <div className="mb-6">
                  <button
                    onClick={() => {
                      setShowLightbox(true);
                      setAnnouncement('Lightbox opened');
                    }}
                    className="relative w-full rounded-lg overflow-hidden bg-secondary/30 group focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    aria-label={`View full size image of ${project.title}`}
                  >
                    {!imageLoaded && !imageError && (
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 motion-safe:animate-pulse" aria-hidden="true" />
                    )}
                    
                    <img
                      src={project.image}
                      alt=""
                      className={`w-full h-auto transition-opacity duration-300 ${
                        imageLoaded ? "opacity-100" : "opacity-0"
                      }`}
                      onLoad={() => {
                        setImageLoaded(true);
                        setAnnouncement('Project image loaded');
                      }}
                      onError={() => {
                        setImageError(true);
                        setAnnouncement('Failed to load project image');
                      }}
                    />
                    
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white text-sm">Click to enlarge</span>
                    </div>
                  </button>
                </div>

                {/* Description */}
                <div className="mb-6" id="modal-description">
                  <h3 className="text-lg font-semibold mb-2">Overview</h3>
                  <p className="text-foreground/80 leading-relaxed">
                    {project.longDescription || project.description}
                  </p>
                </div>

                {/* Technologies */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-2">Technologies</h3>
                  <div className="flex flex-wrap gap-2" aria-label={`Technologies used: ${project.technologies.join(', ')}`}>
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 bg-secondary/30 text-foreground/80 rounded-lg text-sm"
                        aria-hidden="true"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Metrics - with proper labeling */}
                {project.metrics && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Project Metrics</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="bg-secondary/20 rounded-lg p-3 text-center">
                        <div className="text-xl mb-1" aria-hidden="true">⭐</div>
                        <div className="font-semibold">{project.metrics.stars}</div>
                        <div className="text-xs text-foreground/60">Stars</div>
                      </div>
                      <div className="bg-secondary/20 rounded-lg p-3 text-center">
                        <div className="text-xl mb-1" aria-hidden="true">⑂</div>
                        <div className="font-semibold">{project.metrics.forks}</div>
                        <div className="text-xs text-foreground/60">Forks</div>
                      </div>
                      <div className="bg-secondary/20 rounded-lg p-3 text-center">
                        <div className="text-xl mb-1" aria-hidden="true">👥</div>
                        <div className="font-semibold">{project.metrics.contributors}</div>
                        <div className="text-xs text-foreground/60">Contributors</div>
                      </div>
                      <div className="bg-secondary/20 rounded-lg p-3 text-center">
                        <div className="text-xl mb-1" aria-hidden="true">📝</div>
                        <div className="font-semibold">{project.metrics.commits}</div>
                        <div className="text-xs text-foreground/60">Commits</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Challenges & Learnings */}
                <div className="grid sm:grid-cols-2 gap-6 mb-6">
                  {project.challenges && project.challenges.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold mb-2">Challenges</h3>
                      <ul className="space-y-2" aria-label="Project challenges">
                        {project.challenges.map((challenge, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm text-foreground/80">
                            <span className="text-primary mt-1" aria-hidden="true">•</span>
                            <span>{challenge}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {project.learnings && project.learnings.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold mb-2">Learnings</h3>
                      <ul className="space-y-2" aria-label="Key learnings">
                        {project.learnings.map((learning, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm text-foreground/80">
                            <span className="text-primary mt-1" aria-hidden="true">•</span>
                            <span>{learning}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    aria-label={`View live demo of ${project.title} (opens in new tab)`}
                  >
                    Live Demo
                  </a>
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-secondary/30 hover:bg-secondary/50 text-foreground rounded-lg transition-colors text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    aria-label={`View source code for ${project.title} on GitHub (opens in new tab)`}
                  >
                    Source Code
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Lightbox with improved accessibility */}
        <AnimatePresence>
          {showLightbox && (
            <motion.div
              key="lightbox"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center p-4"
              onClick={() => {
                setShowLightbox(false);
                setAnnouncement('Lightbox closed');
              }}
              role="dialog"
              aria-modal="true"
              aria-label={`Full size image of ${project.title}`}
            >
              <button
                className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-white"
                onClick={() => {
                  setShowLightbox(false);
                  setAnnouncement('Lightbox closed');
                }}
                aria-label="Close lightbox"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <img
                src={project.image}
                alt={`${project.title} project screenshot`}
                className="max-w-full max-h-[90vh] object-contain"
                onClick={(e) => e.stopPropagation()}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </AnimatePresence>
    </>,
    document.body
  );
};

// Add display name for debugging
ProjectModal.displayName = 'ProjectModal';

export default React.memo(ProjectModal);