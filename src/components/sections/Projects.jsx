import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  lazy,
  Suspense,
} from "react";
import RevealOnScroll from "../RevealOnScroll";
import ErrorBoundary from "../ErrorBoundary"; // Add this import

// Lazy load modal for better performance
const ProjectModal = lazy(() => import("./ProjectModal"));

// Memoized filter buttons to prevent re-renders
const FilterButton = React.memo(({ filter, activeFilter, onClick }) => (
  <button
    onClick={() => onClick(filter.id)}
    className={`
      px-4 py-2 rounded-full text-sm font-medium transition-all
      focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
      ${
        activeFilter === filter.id
          ? "bg-primary text-white shadow-md"
          : "bg-secondary/30 text-foreground/70 hover:bg-secondary/50"
      }
    `}
    role="tab"
    aria-selected={activeFilter === filter.id}
    aria-label={filter.ariaLabel}
    aria-controls="projects-grid"
  >
    <span className="flex items-center gap-1">
      <span aria-hidden="true">{filter.icon}</span>
      <span>{filter.label}</span>
      <span
        className="ml-1 text-xs opacity-70"
        aria-label={`${filter.count} projects`}
      >
        ({filter.count})
      </span>
    </span>
  </button>
));

FilterButton.displayName = "FilterButton";

const Projects = () => {
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedProject, setSelectedProject] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imageErrors, setImageErrors] = useState({});
  const [visibleProjects, setVisibleProjects] = useState(6);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const gridRef = useRef(null);
  const loadMoreTimeoutRef = useRef(null);
  const loadMoreButtonRef = useRef(null);
  const [announceFilter, setAnnounceFilter] = useState("");
  const mountedRef = useRef(true);

  // REAL PROJECTS - Memoized with ARIA labels and actual GitHub URLs
  const projects = useMemo(
    () => [
      // ================= REAL PROJECTS =================

      {
        id: 1,
        title: "Travel Planner Application",
        description:
          "Full stack travel planning platform to create and manage travel itineraries.",
        longDescription:
          "Developed a full-stack travel planning platform that allows users to create and manage travel itineraries. Built RESTful APIs using Spring Boot for trip management and destination tracking. Implemented secure authentication and authorization using Spring Security and integrated React frontend with backend APIs.",
        image: "/projects/travel-planner.jpg",
        imageWebp: "/projects/travel-planner.webp",
        technologies: [
          "Java",
          "Spring Boot",
          "Spring Security",
          "MySQL",
          "React",
        ],
        category: "fullstack",
        github: "https://github.com/Mahesh1354/travel-planner",
        live: "",
        featured: true,
        metrics: { stars: 0, forks: 0, contributors: 1, commits: 0 },
        year: "2025",
        role: "Full Stack Developer",
        duration: "3 months",
        ariaLabel:
          "Travel Planner Application built with Spring Boot and React",
      },

      {
        id: 2,
        title: "Full Stack Authentication System",
        description:
          "Secure authentication system with JWT login and role-based authorization.",
        longDescription:
          "Built a secure authentication system using Spring Boot and Spring Security with JWT-based login and registration. Implemented role-based access control and developed REST APIs for user authentication and management.",
        image: "/projects/auth-system.jpg",
        imageWebp: "/projects/auth-system.webp",
        technologies: [
          "Java",
          "Spring Boot",
          "Spring Security",
          "JWT",
          "MySQL",
          "React",
        ],
        category: "fullstack",
        github:
          "https://github.com/Mahesh1354/spring-boot-react-authentication",
        live: "",
        featured: true,
        metrics: { stars: 0, forks: 0, contributors: 1, commits: 0 },
        year: "2025",
        role: "Full Stack Developer",
        duration: "2 months",
        ariaLabel: "Full Stack Authentication System using Spring Boot and JWT",
      },

      {
        id: 3,
        title: "Fitness Tracker Application",
        description:
          "Fitness activity tracking system to manage workout records.",
        longDescription:
          "Developed a fitness activity tracking system to manage workout records and user activities. Designed REST APIs using Spring Boot for activity management and implemented CRUD operations using Spring Data JPA.",
        image: "/projects/fitness-tracker.jpg",
        imageWebp: "/projects/fitness-tracker.webp",
        technologies: [
          "Java",
          "Spring Boot",
          "Hibernate",
          "JPA",
          "MySQL",
          "React",
        ],
        category: "fullstack",
        github: "https://github.com/Mahesh1354/fitness-tracker",
        live: "",
        featured: true,
        metrics: { stars: 0, forks: 0, contributors: 1, commits: 0 },
        year: "2025",
        role: "Backend Developer",
        duration: "2 months",
        ariaLabel: "Fitness Tracker Application built with Spring Boot",
      },

      {
        id: 4,
        title: "Personal Portfolio Website",
        description: "Responsive portfolio website with modern UI.",
        longDescription:
          "Developed a responsive personal portfolio website using React and Tailwind CSS. Implemented reusable components, smooth navigation, and responsive design. Deployed using GitHub Pages.",
        image: "/projects/portfolio.jpg",
        imageWebp: "/projects/portfolio.webp",
        technologies: ["React", "Tailwind CSS", "HTML", "CSS", "JavaScript"],
        category: "frontend",
        github: "https://github.com/Mahesh1354/mahesh-portfolio",
        live: "https://mahesh1354.github.io/mahesh-portfolio/",
        featured: true,
        metrics: { stars: 15, forks: 4, contributors: 1, commits: 67 },
        year: "2025",
        role: "Frontend Developer",
        duration: "1 month",
        ariaLabel: "Personal Portfolio Website built with React",
      },

      // ================= DUMMY PROJECTS (UNCHANGED) =================

      {
        id: 5,
        title: "E-Commerce Store",
        description:
          "A responsive online store with shopping cart, user authentication, and payment integration.",
        longDescription:
          "Built a complete e-commerce solution with React frontend and Node.js backend.",
        image: "/projects/ecommerce.jpg",
        imageWebp: "/projects/ecommerce.webp",
        technologies: [
          "React",
          "Node.js",
          "MongoDB",
          "Express",
          "Tailwind CSS",
        ],
        category: "fullstack",
        github: "https://github.com/Mahesh1354/ecommerce-store",
        live: "https://ecommerce-demo.vercel.app",
        featured: false,
        metrics: { stars: 45, forks: 12, contributors: 2, commits: 156 },
        year: "2025",
        role: "Full Stack Developer",
        duration: "3 months",
      },

      {
        id: 6,
        title: "Weather Dashboard",
        description: "Real-time weather application with forecast.",
        longDescription: "Weather dashboard using OpenWeather API.",
        image: "/projects/weather-app.jpg",
        imageWebp: "/projects/weather-app.webp",
        technologies: ["React", "Axios", "Chart.js"],
        category: "frontend",
        github: "https://github.com/Mahesh1354/weather-dashboard",
        live: "https://weather-demo.vercel.app",
        featured: false,
        metrics: { stars: 32, forks: 8, contributors: 1, commits: 89 },
        year: "2025",
        role: "Frontend Developer",
        duration: "2 months",
      },

      {
        id: 7,
        title: "Task Manager Pro",
        description: "Productivity app with drag and drop tasks.",
        longDescription:
          "Task management application built with React and Firebase.",
        image: "/projects/task-manager.jpg",
        imageWebp: "/projects/task-manager.webp",
        technologies: ["React", "Firebase", "Material UI"],
        category: "fullstack",
        github: "https://github.com/Mahesh1354/task-manager",
        live: "https://taskmanager-demo.vercel.app",
        featured: false,
        metrics: { stars: 28, forks: 6, contributors: 2, commits: 134 },
        year: "2024",
        role: "Full Stack Developer",
        duration: "4 months",
      },

      {
        id: 8,
        title: "Expense Tracker",
        description: "Personal finance app with analytics.",
        longDescription:
          "Expense tracking application with charts and reporting.",
        image: "/projects/expense-tracker.jpg",
        imageWebp: "/projects/expense-tracker.webp",
        technologies: ["React", "Recharts", "LocalStorage"],
        category: "frontend",
        github: "https://github.com/Mahesh1354/expense-tracker",
        live: "https://expense-tracker-demo.vercel.app",
        featured: false,
        metrics: { stars: 21, forks: 5, contributors: 1, commits: 78 },
        year: "2024",
        role: "Frontend Developer",
        duration: "2 months",
      },
    ],
    [],
  );

  // Filter configuration with ARIA labels
  const filters = useMemo(
    () => [
      {
        id: "all",
        label: "All Projects",
        count: projects.length,
        icon: "🔍",
        ariaLabel: "Show all projects",
      },
      {
        id: "frontend",
        label: "Frontend",
        count: projects.filter((p) => p.category === "frontend").length,
        icon: "🎨",
        ariaLabel: "Show frontend projects only",
      },
      {
        id: "backend",
        label: "Backend",
        count: projects.filter((p) => p.category === "backend").length,
        icon: "⚙️",
        ariaLabel: "Show backend projects only",
      },
      {
        id: "fullstack",
        label: "Full Stack",
        count: projects.filter((p) => p.category === "fullstack").length,
        icon: "💻",
        ariaLabel: "Show full stack projects only",
      },
      {
        id: "featured",
        label: "Featured",
        count: projects.filter((p) => p.featured).length,
        icon: "⭐",
        ariaLabel: "Show featured projects only",
      },
    ],
    [projects],
  );

  // Filter projects
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "featured") return project.featured;
      return project.category === activeFilter;
    });
  }, [projects, activeFilter]);

  // Paginated projects
  const currentProjects = useMemo(
    () => filteredProjects.slice(0, visibleProjects),
    [filteredProjects, visibleProjects],
  );

  const hasMore = visibleProjects < filteredProjects.length;

  // Preload first few project images
  useEffect(() => {
    if (currentProjects.length > 0) {
      currentProjects.slice(0, 3).forEach((project) => {
        const img = new Image();
        img.src = project.image;
        if (project.imageWebp) {
          const webpImg = new Image();
          webpImg.src = project.imageWebp;
        }
      });
    }
  }, [currentProjects]);

  // Load more projects with screen reader announcement
  const loadMore = useCallback(() => {
    if (isLoadingMore) return;

    setIsLoadingMore(true);

    if (loadMoreTimeoutRef.current) {
      clearTimeout(loadMoreTimeoutRef.current);
    }

    loadMoreTimeoutRef.current = setTimeout(() => {
      if (!mountedRef.current) return;

      const newCount = Math.min(visibleProjects + 3, filteredProjects.length);
      setVisibleProjects(newCount);
      setIsLoadingMore(false);

      setAnnounceFilter(
        `Loaded ${newCount} of ${filteredProjects.length} projects`,
      );
      setTimeout(() => setAnnounceFilter(""), 1000);

      loadMoreTimeoutRef.current = null;

      if (loadMoreButtonRef.current) {
        loadMoreButtonRef.current.focus();
      }
    }, 400);
  }, [filteredProjects.length, isLoadingMore, visibleProjects]);

  // Reset pagination on filter change with announcement
  useEffect(() => {
    mountedRef.current = true;

    setVisibleProjects(6);
    setImageErrors({});

    const filterLabel =
      filters.find((f) => f.id === activeFilter)?.label || "All projects";
    setAnnounceFilter(
      `Showing ${filterLabel}: ${filteredProjects.length} projects`,
    );
    setTimeout(() => setAnnounceFilter(""), 1000);

    return () => {
      mountedRef.current = false;
    };
  }, [activeFilter, filters, filteredProjects.length]);

  // Cleanup timeouts
  useEffect(() => {
    return () => {
      if (loadMoreTimeoutRef.current) {
        clearTimeout(loadMoreTimeoutRef.current);
      }
    };
  }, []);

  // Modal handlers with improved accessibility
  const openProjectModal = useCallback((project) => {
    setSelectedProject(project);
    setIsModalOpen(true);
    document.body.style.overflow = "hidden";
    setAnnounceFilter(`Opening project: ${project.title}`);
  }, []);

  const closeProjectModal = useCallback(() => {
    setIsModalOpen(false);
    document.body.style.overflow = "unset";

    setTimeout(() => {
      setSelectedProject(null);
    }, 300);
  }, []);

  // Image error handler
  const handleImageError = useCallback((projectId) => {
    setImageErrors((prev) => ({ ...prev, [projectId]: true }));
  }, []);

  // Category helpers
  const getCategoryColor = useCallback((category) => {
    const colors = {
      frontend: "from-blue-500 to-cyan-500",
      backend: "from-green-500 to-emerald-500",
      fullstack: "from-purple-500 to-pink-500",
    };
    return colors[category] || "from-primary to-secondary";
  }, []);

  const formatCategory = useCallback((category) => {
    const categories = {
      frontend: "Frontend",
      backend: "Backend",
      fullstack: "Full Stack",
    };
    return categories[category] || category;
  }, []);

  // Handle filter change
  const handleFilterChange = useCallback((filterId) => {
    setActiveFilter(filterId);
  }, []);

  return (
    <section
      id="projects"
      className="py-16 md:py-24"
      aria-labelledby="projects-heading"
    >
      {/* Screen reader announcer for dynamic updates */}
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announceFilter}
      </div>

      <div className="container-custom">
        {/* Section Header */}
        <RevealOnScroll>
          <div className="text-center mb-12">
            <span className="text-sm font-semibold tracking-wider text-primary uppercase mb-4 block">
              My Work
            </span>
            <h1
              id="projects-heading"
              className="text-4xl md:text-5xl font-bold mb-4"
            >
              Featured <span className="text-primary">Projects</span>
            </h1>
            <p className="text-lg text-foreground/70 max-w-2xl mx-auto">
              A collection of projects that showcase my problem-solving skills
              and passion for building meaningful applications.
            </p>
          </div>
        </RevealOnScroll>

        {/* Filter Buttons - with list semantics */}
        <RevealOnScroll delay={100}>
          <div
            className="flex flex-wrap justify-center gap-2 mb-12"
            role="tablist"
            aria-label="Project categories"
          >
            {filters.map((filter) => (
              <FilterButton
                key={filter.id}
                filter={filter}
                activeFilter={activeFilter}
                onClick={handleFilterChange}
              />
            ))}
          </div>
        </RevealOnScroll>

        {/* Projects Grid */}
        <div
          ref={gridRef}
          id="projects-grid"
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          role="list"
          aria-label={`Projects - ${filters.find((f) => f.id === activeFilter)?.label}`}
        >
          {currentProjects.map((project, index) => (
            <RevealOnScroll key={project.id} delay={index * 100}>
              <ProjectCard
                project={project}
                onOpen={openProjectModal}
                onImageError={handleImageError}
                imageError={imageErrors[project.id]}
                categoryColor={getCategoryColor(project.category)}
                formatCategory={formatCategory}
              />
            </RevealOnScroll>
          ))}
        </div>

        {/* Load More Button */}
        {hasMore && (
          <RevealOnScroll delay={200}>
            <div className="text-center mt-12">
              <button
                ref={loadMoreButtonRef}
                onClick={loadMore}
                disabled={isLoadingMore}
                className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                aria-label={`Load more projects. ${filteredProjects.length - visibleProjects} remaining`}
                aria-busy={isLoadingMore}
              >
                {isLoadingMore ? (
                  <span className="flex items-center gap-2">
                    <svg
                      className="w-5 h-5 motion-safe:animate-spin"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Loading...
                  </span>
                ) : (
                  <span>
                    Load More ({filteredProjects.length - visibleProjects}{" "}
                    remaining)
                  </span>
                )}
              </button>
            </div>
          </RevealOnScroll>
        )}

        {/* Empty State */}
        {filteredProjects.length === 0 && (
          <RevealOnScroll>
            <div className="text-center py-16" role="status" aria-live="polite">
              <div className="text-6xl mb-4" aria-hidden="true">
                🔍
              </div>
              <h2 className="text-xl font-bold mb-2">No projects found</h2>
              <p className="text-foreground/70 mb-4">
                Try selecting a different filter
              </p>
              <button
                onClick={() => handleFilterChange("all")}
                className="text-primary hover:underline focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg px-4 py-2"
                aria-label="View all projects"
              >
                View all projects
              </button>
            </div>
          </RevealOnScroll>
        )}

        {/* GitHub CTA */}
        <RevealOnScroll delay={300}>
          <div
            className="mt-20 p-8 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-2xl text-center border border-primary/10"
            role="complementary"
            aria-label="More projects on GitHub"
          >
            <div className="max-w-2xl mx-auto">
              <div
                className="w-16 h-16 mx-auto mb-4 text-primary"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold mb-3">Want to see more?</h2>
              <p className="text-foreground/70 mb-6">
                All my projects are open source and available on GitHub.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <a
                  href="https://github.com/Mahesh1354"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  aria-label="Explore my GitHub profile (opens in new tab)"
                >
                  Explore GitHub
                </a>
                <a
                  href="#contact"
                  className="px-6 py-3 border-2 border-primary text-primary rounded-lg hover:bg-primary/10 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  aria-label="Discuss a project with me"
                >
                  Discuss a Project
                </a>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </div>

      {/* Project Modal - Lazy Loaded with ErrorBoundary */}
      {isModalOpen && (
        <ErrorBoundary
          fallback={
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-background p-6 rounded-lg text-center">
                <h3 className="text-lg font-bold mb-2">
                  Failed to load project details
                </h3>
                <button
                  onClick={closeProjectModal}
                  className="px-4 py-2 bg-primary text-white rounded-lg"
                >
                  Close
                </button>
              </div>
            </div>
          }
        >
          <Suspense
            fallback={
              <div
                className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
                role="status"
                aria-label="Loading project details"
              >
                <div
                  className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full motion-safe:animate-spin"
                  aria-hidden="true"
                />
              </div>
            }
          >
            <ProjectModal
              project={selectedProject}
              isOpen={isModalOpen}
              onClose={closeProjectModal}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </section>
  );
};

// Extracted Project Card component for better performance
const ProjectCard = ({
  project,
  onOpen,
  onImageError,
  imageError,
  categoryColor,
  formatCategory,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef(null);

  // Keyboard handler for Enter key
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onOpen(project);
      }
    },
    [project, onOpen],
  );

  // Handle quick action clicks without triggering card click
  const handleQuickActionClick = useCallback((e) => {
    e.stopPropagation();
  }, []);

  return (
    <div
      ref={cardRef}
      className="group bg-card border border-border/50 rounded-xl overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2"
      onClick={() => onOpen(project)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onKeyDown={handleKeyDown}
      role="article"
      tabIndex={0}
      aria-label={project.ariaLabel}
    >
      {/* Image Container */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-primary/10 to-secondary/10">
        {!imageLoaded && !imageError && (
          <div
            className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 motion-safe:animate-pulse"
            aria-hidden="true"
          />
        )}

        {!imageError ? (
          <picture>
            {project.imageWebp && (
              <source srcSet={project.imageWebp} type="image/webp" />
            )}
            <img
              src={project.image}
              alt=""
              className={`w-full h-full object-cover transition-all duration-500 ${
                imageLoaded
                  ? "opacity-100 scale-100 group-hover:scale-110"
                  : "opacity-0"
              }`}
              onLoad={() => setImageLoaded(true)}
              onError={() => onImageError(project.id)}
              loading="lazy"
              aria-hidden="true"
            />
          </picture>
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            aria-label={`${project.title} project image placeholder`}
            role="img"
          >
            <span
              className="text-4xl font-bold text-primary"
              aria-hidden="true"
            >
              {project.title.charAt(0)}
            </span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2" aria-hidden="true">
          {project.featured && (
            <span className="px-2 py-1 bg-primary text-white text-xs rounded-full">
              Featured
            </span>
          )}
          <span
            className={`px-2 py-1 bg-gradient-to-r ${categoryColor} text-white text-xs rounded-full`}
          >
            {formatCategory(project.category)}
          </span>
        </div>

        {/* Year Badge */}
        <div className="absolute top-3 right-3" aria-hidden="true">
          <span className="px-2 py-1 bg-background/90 text-foreground text-xs rounded-full border border-primary/20">
            {project.year}
          </span>
        </div>

        {/* Quick Actions on Hover/Keyboard Focus */}
        {(isHovered || cardRef.current?.matches(":focus-within")) && (
          <div
            className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/70 to-transparent"
            aria-label="Quick actions"
          >
            <div className="flex gap-2">
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-white/90 text-gray-900 text-sm py-2 rounded-lg text-center hover:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-white"
                onClick={handleQuickActionClick}
                aria-label={`View source code for ${project.title} on GitHub (opens in new tab)`}
              >
                Code
              </a>
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-primary text-white text-sm py-2 rounded-lg text-center hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
                onClick={handleQuickActionClick}
                aria-label={`View live demo of ${project.title} (opens in new tab)`}
              >
                Demo
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <h2 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
          {project.title}
        </h2>
        <p className="text-foreground/70 text-sm mb-3 line-clamp-2">
          {project.description}
        </p>

        {/* Technologies */}
        <div
          className="flex flex-wrap gap-1.5 mb-3"
          aria-label={`Technologies used: ${project.technologies.join(", ")}`}
        >
          {project.technologies.slice(0, 3).map((tech) => (
            <span
              key={tech}
              className="px-2 py-1 bg-secondary/30 text-foreground/70 text-xs rounded-md"
              aria-hidden="true"
            >
              {tech}
            </span>
          ))}
          {project.technologies.length > 3 && (
            <span
              className="px-2 py-1 bg-secondary/50 text-foreground/60 text-xs rounded-md"
              aria-label={`and ${project.technologies.length - 3} more technologies`}
            >
              +{project.technologies.length - 3}
            </span>
          )}
        </div>

        {/* Metrics */}
        <div className="flex items-center justify-between text-xs text-foreground/50 border-t border-border/50 pt-3">
          <span aria-label={`${project.metrics.stars} stars`}>
            ⭐ {project.metrics.stars}
          </span>
          <span aria-label={`${project.metrics.forks} forks`}>
            ⑂ {project.metrics.forks}
          </span>
          <span aria-label={`${project.metrics.contributors} contributors`}>
            👥 {project.metrics.contributors}
          </span>
        </div>
      </div>
    </div>
  );
};

// Add display name for debugging
Projects.displayName = "Projects";
ProjectCard.displayName = "ProjectCard";

export default React.memo(Projects);
