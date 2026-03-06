import React, { useState, useEffect, useMemo, useCallback, useRef, lazy, Suspense } from "react";
import RevealOnScroll from "../RevealOnScroll";
import ErrorBoundary from "../ErrorBoundary"; // Add this import

// Lazy load non-critical components
const SkillsSection = lazy(() => import("./SkillsSection"));

// Memoized SVG icons to prevent re-renders
const GitHubIcon = React.memo(() => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
));

const LinkedInIcon = React.memo(() => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
  </svg>
));

const LeetCodeIcon = React.memo(() => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.926-.753-2.009-1.148-3.087-1.148-.944 0-1.89.326-2.67.971l-.838.823-.77-.77.909-.894.053-.052c.696-.675 1.513-1.139 2.386-1.359a6.222 6.222 0 0 1 3.008.022c.892.2 1.732.582 2.476 1.117l.025.018 4.786 3.886c1.337 1.085 2.086 2.646 2.086 4.348 0 1.636-.792 3.17-2.076 4.267l-4.785 3.886c-1.336 1.085-2.935 1.667-4.621 1.667-1.692 0-3.292-.582-4.63-1.667l-.092-.085-4.277-4.193a3.818 3.818 0 0 1-.829-1.174 3.94 3.94 0 0 1-.243-2.512c.043-.229.105-.452.187-.673.081-.221.18-.433.292-.637.113-.204.242-.399.386-.583.144-.184.302-.359.471-.524l4.278-4.193.138-.134L12.527.435a1.376 1.376 0 0 0 .956-.435z" />
  </svg>
));

const EmailIcon = React.memo(() => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
  </svg>
));

const Home = () => {
  const [imageError, setImageError] = useState(false);
  const [typedText, setTypedText] = useState("");
  const [showSkills, setShowSkills] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const skillsRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const typingIntervalRef = useRef(null);
  const observerRef = useRef(null);
  const [announceTyping, setAnnounceTyping] = useState(false);
  const mountedRef = useRef(true);
  
  const fullText = "Full Stack Developer";

  // Optimized typing effect with screen reader support and cleanup
  useEffect(() => {
    mountedRef.current = true;
    let i = 0;
    
    const type = () => {
      if (!mountedRef.current) return;
      
      if (i < fullText.length) {
        setTypedText(fullText.substring(0, i + 1));
        i++;
        typingTimeoutRef.current = setTimeout(type, 80);
      } else {
        setAnnounceTyping(true);
        typingTimeoutRef.current = setTimeout(() => {
          if (mountedRef.current) {
            setAnnounceTyping(false);
          }
        }, 1000);
      }
    };
    
    typingTimeoutRef.current = setTimeout(type, 300);

    return () => {
      mountedRef.current = false;
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
      }
    };
  }, []);

  // Preload profile image
  useEffect(() => {
    const img = new Image();
    img.src = "/images/profile.jpg";
  }, []);

  // Intersection Observer for skills section - optimized
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShowSkills(true);
            observerRef.current?.disconnect();
          }
        });
      },
      { 
        threshold: 0.1,
        rootMargin: "100px"
      }
    );

    if (skillsRef.current) {
      observerRef.current.observe(skillsRef.current);
    }

    return () => observerRef.current?.disconnect();
  }, []);

  // Memoized skills data with ARIA labels
  const skills = useMemo(() => ({
    Frontend: [
      { name: "React", level: 85, icon: "⚛️", ariaLabel: "React proficiency 85 percent" },
      { name: "JavaScript", level: 88, icon: "⚡", ariaLabel: "JavaScript proficiency 88 percent" },
      { name: "TypeScript", level: 75, icon: "📘", ariaLabel: "TypeScript proficiency 75 percent" },
      { name: "Tailwind", level: 90, icon: "🎯", ariaLabel: "Tailwind CSS proficiency 90 percent" },
    ],
    Backend: [
      { name: "Java", level: 85, icon: "☕", ariaLabel: "Java proficiency 85 percent" },
      { name: "Spring Boot", level: 80, icon: "🍃", ariaLabel: "Spring Boot proficiency 80 percent" },
      { name: "Node.js", level: 70, icon: "🟢", ariaLabel: "Node.js proficiency 70 percent" },
      { name: "Python", level: 65, icon: "🐍", ariaLabel: "Python proficiency 65 percent" },
    ],
    Database: [
      { name: "MySQL", level: 80, icon: "🗃️", ariaLabel: "MySQL proficiency 80 percent" },
      { name: "MongoDB", level: 70, icon: "🍃", ariaLabel: "MongoDB proficiency 70 percent" },
    ],
    "DevOps & Tools": [
      { name: "Git", level: 88, icon: "📦", ariaLabel: "Git proficiency 88 percent" },
      { name: "Docker", level: 60, icon: "🐳", ariaLabel: "Docker proficiency 60 percent" },
      { name: "AWS", level: 55, icon: "☁️", ariaLabel: "AWS proficiency 55 percent" },
    ],
  }), []);

  // Simplified social links with better accessibility and memoized icons
  const socialLinks = useMemo(() => [
    {
      name: "GitHub",
      url: "https://github.com/Mahesh1354",
      ariaLabel: "Visit my GitHub profile (opens in new tab)",
      icon: <GitHubIcon />,
    },
    {
      name: "LinkedIn",
      url: "https://linkedin.com/in/mahesh-swami-3b4950268",
      ariaLabel: "Connect with me on LinkedIn (opens in new tab)",
      icon: <LinkedInIcon />,
    },
    {
      name: "LeetCode",
      url: "https://leetcode.com/mahesh1354",
      ariaLabel: "Check my LeetCode profile (opens in new tab)",
      icon: <LeetCodeIcon />,
    },
    {
      name: "Email",
      url: "mailto:ms2440218@gmail.com",
      ariaLabel: "Send me an email",
      icon: <EmailIcon />,
    },
  ], []);

  // Simplified highlights with semantic meaning
  const highlights = useMemo(() => [
    { emoji: "🎓", text: "CS Graduate 2025", ariaLabel: "Computer Science Graduate, Class of 2025" },
    { emoji: "💻", text: "8+ Projects", ariaLabel: "Completed over 8 projects" },
    { emoji: "🚀", text: "Active LeetCode Solver", ariaLabel: "Actively solving LeetCode problems" },
    { emoji: "🌱", text: "Learning System Design", ariaLabel: "Currently learning System Design" },
  ], []);

  return (
    <>
      {/* Screen reader announcers */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announceTyping && `Role: ${fullText}`}
      </div>

      <main id="home-section" className="min-h-[calc(100vh-4rem)] flex items-center py-12 md:py-0">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left Column - Content */}
            <RevealOnScroll>
              <div className="space-y-6 md:space-y-8">
                {/* Status badge - improved accessibility */}
                <div className="flex items-center gap-3">
                  <span 
                    className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary text-xs rounded-full border border-primary/20"
                    role="status"
                    aria-label="Job availability: Open to opportunities"
                  >
                    <span className="relative flex h-2 w-2" aria-hidden="true">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    Open to Opportunities
                  </span>
                </div>

                {/* Name - with proper heading hierarchy */}
                <div className="space-y-2">
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold">
                    Mahesh
                    <span className="text-primary block md:inline"> Swami</span>
                  </h1>

                  {/* Typing effect - with aria-live polite */}
                  <div 
                    className="text-xl md:text-2xl text-foreground/80 font-medium min-h-[2.5rem]"
                    aria-live="polite"
                    aria-label={`Current role: ${typedText || 'Full Stack Developer'}`}
                  >
                    {typedText}
                    <span 
                      className="inline-block w-0.5 h-5 bg-primary ml-1 animate-pulse align-middle" 
                      aria-hidden="true"
                    ></span>
                  </div>
                </div>

                {/* Highlights - as definition list for semantics */}
                <dl className="flex flex-wrap gap-2">
                  {highlights.map((item, index) => (
                    <div
                      key={index}
                      className="px-3 py-1.5 bg-secondary/30 rounded-full text-sm flex items-center gap-1.5 border border-border/50"
                      role="term"
                    >
                      <span aria-hidden="true">{item.emoji}</span>
                      <dt className="sr-only">{item.ariaLabel}</dt>
                      <dd>{item.text}</dd>
                    </div>
                  ))}
                </dl>

                {/* Description */}
                <p className="text-lg text-foreground/70 leading-relaxed">
                  Full Stack Developer with experience in building 
                  web applications using <span className="text-primary font-semibold">Java, Spring Boot, and React</span>. 
                  Seeking opportunities to contribute and grow.
                </p>

                {/* Skills Section - Lazy Loaded with Error Boundary */}
                <div ref={skillsRef} className="pt-2">
                  {showSkills && (
                    <ErrorBoundary fallback={<div className="text-red-500">Failed to load skills</div>}>
                      <Suspense fallback={<SkillsSkeleton />}>
                        <SkillsSection skills={skills} />
                      </Suspense>
                    </ErrorBoundary>
                  )}
                </div>

                {/* CTAs - improved accessibility */}
                <div className="flex flex-wrap gap-4 pt-6">
                  <a
                    href="#projects"
                    className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-semibold focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    aria-label="View my projects"
                  >
                    View Projects
                  </a>

                  <a
                    href="/Mahesh_Swami_Resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 border-2 border-primary text-primary rounded-lg hover:bg-primary/10 transition-colors font-semibold focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    download
                    aria-label="Download resume (PDF document)"
                  >
                    Download Resume
                  </a>
                </div>

                {/* Social Links - with list semantics */}
                <div className="pt-4">
                  <h2 className="text-sm text-foreground/60 mb-3">Connect with me</h2>
                  <ul className="flex gap-2" role="list" aria-label="Social media links">
                    {socialLinks.map((social) => (
                      <li key={social.name}>
                        <a
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2.5 bg-secondary/30 rounded-lg text-foreground/70 hover:text-primary hover:bg-primary/10 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 inline-flex items-center justify-center"
                          aria-label={social.ariaLabel}
                          style={{ minWidth: '44px', minHeight: '44px' }}
                        >
                          {social.icon}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </RevealOnScroll>

            {/* Right Column - Profile Image */}
            <RevealOnScroll delay={200}>
              <div className="relative order-first lg:order-last">
                <div className="relative w-64 h-64 md:w-80 md:h-80 lg:w-96 lg:h-96 mx-auto">
                  {/* Simple glow effect - decorative */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-3xl" aria-hidden="true"></div>

                  {/* Image container - with proper alt text */}
                  <div className="relative w-full h-full rounded-full overflow-hidden border-4 border-background shadow-xl">
                    {!imageLoaded && !imageError && (
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-secondary/10 animate-pulse" aria-hidden="true"></div>
                    )}
                    
                    <picture>
                      <source 
                        srcSet="/images/profile.jpg" 
                        type="image/webp"
                      />
                      <source 
                        srcSet="/images/profile.jpg" 
                        type="image/jpeg"
                      />
                      <img
                        src="/images/profile.jpg"
                        alt="Mahesh Swami - Full Stack Developer"
                        className={`w-full h-full object-cover transition-opacity duration-500 ${
                          imageLoaded ? 'opacity-100' : 'opacity-0'
                        }`}
                        onLoad={() => setImageLoaded(true)}
                        onError={() => setImageError(true)}
                        loading="eager"
                        width="400"
                        height="400"
                      />
                    </picture>

                    {imageError && (
                      <div 
                        className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center"
                        role="img"
                        aria-label="Mahesh Swami initials"
                      >
                        <span className="text-4xl font-bold text-primary" aria-hidden="true">MS</span>
                      </div>
                    )}
                  </div>

                  {/* Stats badge - with proper semantics */}
                  <div 
                    className="absolute -bottom-4 -right-4 bg-background/90 backdrop-blur border border-border rounded-lg px-4 py-2 shadow-lg"
                    role="complementary"
                    aria-label="Project statistics"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-primary text-xl" aria-hidden="true">🏆</span>
                      <div>
                        <p className="text-sm font-semibold">8+ Projects</p>
                        <span className="sr-only">Completed over 8 projects</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </main>
    </>
  );
};

// Skeleton loader for skills section - with reduced motion support
const SkillsSkeleton = () => (
  <div className="space-y-4" aria-label="Loading skills" role="status">
    <div className="h-4 bg-secondary/30 rounded w-24 motion-safe:animate-pulse"></div>
    <div className="grid grid-cols-2 gap-3">
      {[1,2,3,4].map(i => (
        <div key={i} className="h-16 bg-secondary/30 rounded-lg motion-safe:animate-pulse"></div>
      ))}
    </div>
    <span className="sr-only">Loading skills section</span>
  </div>
);

// Add display name for debugging
Home.displayName = 'Home';

export default React.memo(Home);