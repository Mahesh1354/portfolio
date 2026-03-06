import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import RevealOnScroll from "../RevealOnScroll";

const About = () => {
  const [activeSkillCategory, setActiveSkillCategory] = useState("all");
  const [visibleSkills, setVisibleSkills] = useState(false);
  const skillsContainerRef = useRef(null);
  const observerRef = useRef(null);
  const [announceFilter, setAnnounceFilter] = useState("");

  // Intersection Observer for skill bars - simplified
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleSkills(true);
            // Announce skills section loaded
            setAnnounceFilter("Skills section loaded");
            setTimeout(() => setAnnounceFilter(""), 1000);
            observerRef.current?.disconnect();
          }
        });
      },
      { threshold: 0.3, rootMargin: "100px" },
    );

    if (skillsContainerRef.current) {
      observerRef.current.observe(skillsContainerRef.current);
    }

    return () => observerRef.current?.disconnect();
  }, []);

  // Announce filter changes
  useEffect(() => {
    if (announceFilter) {
      const timer = setTimeout(() => setAnnounceFilter(""), 1000);
      return () => clearTimeout(timer);
    }
  }, [announceFilter]);

  // Simplified skills data with ARIA labels
  const technicalSkills = useMemo(
    () => [
      {
        name: "HTML5",
        level: 92,
        icon: "🌐",
        category: "Frontend",
        years: 2.5,
        ariaLabel: "HTML5 proficiency 92 percent, 2.5 years experience",
      },
      {
        name: "CSS3",
        level: 88,
        icon: "🎨",
        category: "Frontend",
        years: 2.5,
        ariaLabel: "CSS3 proficiency 88 percent, 2.5 years experience",
      },
      {
        name: "JavaScript",
        level: 85,
        icon: "⚡",
        category: "Frontend",
        years: 2,
        ariaLabel: "JavaScript proficiency 85 percent, 2 years experience",
      },
      {
        name: "React",
        level: 82,
        icon: "⚛️",
        category: "Frontend",
        years: 1.5,
        ariaLabel: "React proficiency 82 percent, 1.5 years experience",
      },
      {
        name: "Tailwind CSS",
        level: 90,
        icon: "🎯",
        category: "Frontend",
        years: 1.2,
        ariaLabel: "Tailwind CSS proficiency 90 percent, 1.2 years experience",
      },
      {
        name: "TypeScript",
        level: 70,
        icon: "📘",
        category: "Frontend",
        years: 0.8,
        ariaLabel: "TypeScript proficiency 70 percent, 0.8 years experience",
      },
      {
        name: "Java",
        level: 85,
        icon: "☕",
        category: "Backend",
        years: 2.5,
        ariaLabel: "Java proficiency 85 percent, 2.5 years experience",
      },
      {
        name: "Spring Boot",
        level: 75,
        icon: "🍃",
        category: "Backend",
        years: 1,
        ariaLabel: "Spring Boot proficiency 75 percent, 1 year experience",
      },
      {
        name: "Node.js",
        level: 68,
        icon: "🟢",
        category: "Backend",
        years: 0.8,
        ariaLabel: "Node.js proficiency 68 percent, 0.8 years experience",
      },
      {
        name: "Python",
        level: 65,
        icon: "🐍",
        category: "Backend",
        years: 0.7,
        ariaLabel: "Python proficiency 65 percent, 0.7 years experience",
      },
      {
        name: "MySQL",
        level: 83,
        icon: "🗃️",
        category: "Database",
        years: 1.5,
        ariaLabel: "MySQL proficiency 83 percent, 1.5 years experience",
      },
      {
        name: "MongoDB",
        level: 68,
        icon: "🍃",
        category: "Database",
        years: 0.8,
        ariaLabel: "MongoDB proficiency 68 percent, 0.8 years experience",
      },
      {
        name: "Git",
        level: 88,
        icon: "📦",
        category: "Tools",
        years: 2.5,
        ariaLabel: "Git proficiency 88 percent, 2.5 years experience",
      },
      {
        name: "Docker",
        level: 55,
        icon: "🐳",
        category: "Tools",
        years: 0.4,
        ariaLabel: "Docker proficiency 55 percent, 0.4 years experience",
      },
      {
        name: "Postman",
        level: 85,
        icon: "📮",
        category: "Tools",
        years: 1.5,
        ariaLabel: "Postman proficiency 85 percent, 1.5 years experience",
      },
    ],
    [],
  );

  // Skill categories with ARIA labels
  const skillCategories = useMemo(
    () => [
      {
        id: "all",
        label: "All Skills",
        count: technicalSkills.length,
        icon: "🔍",
        ariaLabel: "Show all skills",
      },
      {
        id: "Frontend",
        label: "Frontend",
        count: technicalSkills.filter((s) => s.category === "Frontend").length,
        icon: "🎨",
        ariaLabel: "Show frontend skills only",
      },
      {
        id: "Backend",
        label: "Backend",
        count: technicalSkills.filter((s) => s.category === "Backend").length,
        icon: "⚙️",
        ariaLabel: "Show backend skills only",
      },
      {
        id: "Database",
        label: "Database",
        count: technicalSkills.filter((s) => s.category === "Database").length,
        icon: "🗄️",
        ariaLabel: "Show database skills only",
      },
      {
        id: "Tools",
        label: "Tools",
        count: technicalSkills.filter((s) => s.category === "Tools").length,
        icon: "🔧",
        ariaLabel: "Show tools skills only",
      },
    ],
    [technicalSkills],
  );

  // Memoized filtered skills
  const filteredSkills = useMemo(
    () =>
      technicalSkills.filter(
        (skill) =>
          activeSkillCategory === "all" ||
          skill.category === activeSkillCategory,
      ),
    [technicalSkills, activeSkillCategory],
  );

  // Handle filter change with announcement
  const handleFilterChange = useCallback(
    (categoryId) => {
      setActiveSkillCategory(categoryId);
      const category = skillCategories.find((c) => c.id === categoryId);
      setAnnounceFilter(
        `Showing ${category?.label || "all"} skills: ${filteredSkills.length} skills`,
      );
    },
    [skillCategories, filteredSkills.length],
  );

  // Simplified soft skills with ARIA labels
  const softSkills = useMemo(
    () => [
      {
        name: "Problem Solving",
        icon: "🧩",
        description: "Analytical thinking and solution-oriented approach",
        ariaLabel: "Problem Solving skill: Analytical thinking",
      },
      {
        name: "Team Collaboration",
        icon: "🤝",
        description: "Effective communication in cross-functional teams",
        ariaLabel: "Team Collaboration: Works well in teams",
      },
      {
        name: "Quick Learning",
        icon: "🚀",
        description: "Adapting to new technologies rapidly",
        ariaLabel: "Quick Learning: Adapts to new technologies",
      },
      {
        name: "Communication",
        icon: "💬",
        description: "Clear technical and non-technical discussions",
        ariaLabel: "Communication: Clear technical discussions",
      },
    ],
    [],
  );

  // Simplified education
  const education = useMemo(
    () => [
      {
        degree: "B.E. in Computer Engineering",
        institution: "Savitribai Phule Pune University",
        period: "2021 – 2025",
        icon: "🎓",
        gpa: "8.5/10",
        ariaLabel:
          "Bachelor of Engineering in Computer Engineering, GPA 8.5 out of 10",
      },
    ],
    [],
  );

  // Simplified achievements
  const achievements = useMemo(
    () => [
      {
        title: "Internship at IMD",
        description: "Developed data visualization tools",
        icon: "🌤️",
        year: "2024",
        ariaLabel:
          "Internship at IMD in 2024, developed data visualization tools",
      },
      {
        title: "Full Stack Projects",
        description: "Built 8+ applications",
        icon: "💻",
        year: "2023-25",
        ariaLabel: "Built over 8 full stack applications from 2023 to 2025",
      },
      {
        title: "DSA Practice",
        description: "150+ LeetCode problems",
        icon: "⚡",
        year: "2024",
        ariaLabel: "Solved over 150 LeetCode problems in 2024",
      },
    ],
    [],
  );

  // Simplified timeline with ARIA labels
  const journeyTimeline = useMemo(
    () => [
      {
        year: "2019",
        title: "First Line of Code",
        icon: "🌱",
        ariaLabel: "2019: Wrote first line of code",
      },
      {
        year: "2021",
        title: "Started Engineering",
        icon: "🎯",
        ariaLabel: "2021: Started Computer Engineering",
      },
      {
        year: "2023",
        title: "First Major Project",
        icon: "🚀",
        ariaLabel: "2023: Completed first major project",
      },
      {
        year: "2024",
        title: "Internship Experience",
        icon: "💼",
        ariaLabel: "2024: Gained internship experience",
      },
      {
        year: "2025",
        title: "Ready for Industry",
        icon: "🌟",
        ariaLabel: "2025: Ready for industry opportunities",
      },
    ],
    [],
  );

  return (
    <section
      id="about"
      className="py-16 md:py-24"
      aria-labelledby="about-heading"
    >
      {/* Screen reader announcer */}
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
              About Me
            </span>
            <h1
              id="about-heading"
              className="text-4xl md:text-5xl font-bold mb-4"
            >
              Crafting Code,{" "}
              <span className="text-primary">Building Dreams</span>
            </h1>
            <p className="text-lg text-foreground/70 max-w-3xl mx-auto">
              A passionate developer with a thirst for knowledge and a drive to
              create meaningful digital experiences.
            </p>
          </div>
        </RevealOnScroll>

        {/* Quick Intro */}
        <RevealOnScroll delay={100}>
          <div
            className="max-w-3xl mx-auto mb-12 p-6 bg-card rounded-xl border border-border"
            role="complementary"
            aria-label="Personal introduction"
          >
            <div className="flex items-start gap-4">
              <div
                className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-2xl shrink-0"
                aria-hidden="true"
              >
                👋
              </div>

              <div>
                <p className="text-foreground/80 leading-relaxed">
                  I'm a{" "}
                  <span className="font-medium text-foreground">
                    Computer Engineering graduate
                  </span>{" "}
                  and
                  <span className="font-medium text-primary">
                    {" "}
                    Java Full Stack Developer
                  </span>{" "}
                  passionate about building scalable web applications using
                  <span className="font-medium">
                    {" "}
                    Java, Spring Boot, React,
                  </span>{" "}
                  and modern technologies. I enjoy transforming ideas into
                  functional products and continuously learning to grow as a
                  developer.
                </p>
              </div>
            </div>
          </div>
        </RevealOnScroll>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left Column */}
          <div className="space-y-8">
            {/* Timeline */}
            <RevealOnScroll delay={150}>
              <div>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="text-primary" aria-hidden="true">
                    📈
                  </span>
                  <span>Journey</span>
                </h2>
                <ul className="space-y-4" aria-label="Career timeline">
                  {journeyTimeline.map((item, index) => (
                    <li key={index} className="flex items-center gap-4">
                      <div
                        className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center"
                        aria-hidden="true"
                      >
                        <span className="text-sm">{item.icon}</span>
                      </div>
                      <div>
                        <span className="text-sm text-primary">
                          {item.year}
                        </span>
                        <p className="font-medium">{item.title}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealOnScroll>

            {/* Education */}
            <RevealOnScroll delay={200}>
              <div>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="text-primary" aria-hidden="true">
                    📚
                  </span>
                  <span>Education</span>
                </h2>
                {education.map((edu, index) => (
                  <article
                    key={index}
                    className="p-4 bg-card rounded-xl border border-border"
                    aria-label={edu.ariaLabel}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl" aria-hidden="true">
                        {edu.icon}
                      </span>
                      <div>
                        <h3 className="font-bold">{edu.degree}</h3>
                        <p className="text-sm text-primary">
                          {edu.institution}
                        </p>
                        <p className="text-xs text-foreground/60 mt-1">
                          {edu.period}
                        </p>
                        <span className="inline-block mt-2 px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                          GPA: {edu.gpa}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </RevealOnScroll>

            {/* Achievements */}
            <RevealOnScroll delay={250}>
              <div>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="text-primary" aria-hidden="true">
                    🏆
                  </span>
                  <span>Achievements</span>
                </h2>
                <ul className="space-y-3" aria-label="Key achievements">
                  {achievements.map((achievement, index) => (
                    <li key={index}>
                      <div className="flex items-start gap-3 p-3 bg-card rounded-xl border border-border">
                        <span className="text-xl" aria-hidden="true">
                          {achievement.icon}
                        </span>
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <h3 className="font-medium">{achievement.title}</h3>
                            <span className="text-xs text-foreground/60">
                              {achievement.year}
                            </span>
                          </div>
                          <p className="text-sm text-foreground/70">
                            {achievement.description}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealOnScroll>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Skills */}
            <RevealOnScroll delay={300}>
              <div ref={skillsContainerRef}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <span className="text-primary" aria-hidden="true">
                      ⚡
                    </span>
                    <span>Technical Skills</span>
                  </h2>

                  {/* Filter buttons with proper ARIA roles */}
                  <div
                    className="flex gap-1 bg-secondary/30 p-1 rounded-lg"
                    role="tablist"
                    aria-label="Skill categories"
                  >
                    {skillCategories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => handleFilterChange(cat.id)}
                        className={`px-2 py-1 text-xs rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
                          activeSkillCategory === cat.id
                            ? "bg-primary text-white"
                            : "text-foreground/70 hover:text-foreground"
                        }`}
                        role="tab"
                        aria-selected={activeSkillCategory === cat.id}
                        aria-label={cat.ariaLabel}
                        aria-controls="skills-list"
                      >
                        <span aria-hidden="true">{cat.icon}</span>
                        <span className="sr-only">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  id="skills-list"
                  className="space-y-4 max-h-96 overflow-y-auto pr-2 scrollbar-thin"
                  role="list"
                  aria-label={`${skillCategories.find((c) => c.id === activeSkillCategory)?.label} skills`}
                >
                  {filteredSkills.map((skill, index) => (
                    <div key={skill.name} role="listitem">
                      <div className="flex justify-between items-center mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-lg" aria-hidden="true">
                            {skill.icon}
                          </span>
                          <span className="text-sm font-medium">
                            {skill.name}
                          </span>
                          <span
                            className="text-xs text-foreground/60"
                            aria-label={`${skill.years} years experience`}
                          >
                            ({skill.years}y)
                          </span>
                        </div>
                        <span
                          className="text-sm text-primary"
                          aria-label={`${skill.level} percent proficiency`}
                        >
                          {skill.level}%
                        </span>
                      </div>
                      <div
                        className="h-2 bg-secondary/30 rounded-full overflow-hidden"
                        role="progressbar"
                        aria-valuenow={visibleSkills ? skill.level : 0}
                        aria-valuemin="0"
                        aria-valuemax="100"
                        aria-label={skill.ariaLabel}
                      >
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-1000"
                          style={{
                            width: visibleSkills ? `${skill.level}%` : "0%",
                            transitionDelay: `${index * 50}ms`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </RevealOnScroll>

            {/* Soft Skills */}
            <RevealOnScroll delay={350}>
              <div>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="text-primary" aria-hidden="true">
                    💫
                  </span>
                  <span>Soft Skills</span>
                </h2>
                <ul className="grid grid-cols-2 gap-3" aria-label="Soft skills">
                  {softSkills.map((skill, index) => (
                    <li key={index}>
                      <div className="p-3 bg-card rounded-xl border border-border">
                        <span
                          className="text-2xl block mb-2"
                          aria-hidden="true"
                        >
                          {skill.icon}
                        </span>
                        <h3 className="font-medium text-sm">{skill.name}</h3>
                        <p className="text-xs text-foreground/60 mt-1">
                          {skill.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealOnScroll>

            {/* Languages */}
            <RevealOnScroll delay={400}>
              <div>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="text-primary" aria-hidden="true">
                    🗣️
                  </span>
                  <span>Languages</span>
                </h2>
                <ul
                  className="grid grid-cols-3 gap-2"
                  aria-label="Languages spoken"
                >
                  <li>
                    <div className="p-3 bg-card rounded-xl border border-border text-center">
                      <span className="text-2xl block mb-1" aria-hidden="true">
                        🇬🇧
                      </span>
                      <p className="text-sm font-medium">English</p>
                      <p className="text-xs text-foreground/60">Professional</p>
                    </div>
                  </li>
                  <li>
                    <div className="p-3 bg-card rounded-xl border border-border text-center">
                      <span className="text-2xl block mb-1" aria-hidden="true">
                        🇮🇳
                      </span>
                      <p className="text-sm font-medium">Hindi</p>
                      <p className="text-xs text-foreground/60">Native</p>
                    </div>
                  </li>
                  <li>
                    <div className="p-3 bg-card rounded-xl border border-border text-center">
                      <span className="text-2xl block mb-1" aria-hidden="true">
                        📍
                      </span>
                      <p className="text-sm font-medium">Marathi</p>
                      <p className="text-xs text-foreground/60">Native</p>
                    </div>
                  </li>
                </ul>
              </div>
            </RevealOnScroll>

            {/* Current Focus */}
            <RevealOnScroll delay={450}>
              <div className="p-5 bg-card rounded-xl border border-primary/20">
                <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                  <span className="text-primary" aria-hidden="true">
                    🎯
                  </span>
                  <span>Current Focus</span>
                </h2>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium">Java & Spring Boot</p>
                    <div
                      className="h-1.5 bg-primary/20 rounded-full mt-1"
                      role="progressbar"
                      aria-valuenow={75}
                      aria-valuemin="0"
                      aria-valuemax="100"
                      aria-label="Spring Boot learning progress: 75 percent"
                    >
                      <div className="h-full w-3/4 bg-primary rounded-full" />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Docker & DevOps</p>
                    <div
                      className="h-1.5 bg-primary/20 rounded-full mt-1"
                      role="progressbar"
                      aria-valuenow={50}
                      aria-valuemin="0"
                      aria-valuemax="100"
                      aria-label="DevOps learning progress: 50 percent"
                    >
                      <div className="h-full w-1/2 bg-primary rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>

        {/* CTA */}
        <RevealOnScroll delay={500}>
          <div
            className="mt-12 text-center p-8 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl"
            role="complementary"
            aria-label="Call to action"
          >
            <h2 className="text-2xl font-bold mb-3">Let's Connect</h2>
            <p className="text-foreground/70 mb-4">
              I'm actively seeking internship opportunities.
            </p>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              aria-label="Get in touch - navigate to contact section"
            >
              Get In Touch
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
};

// Add display name for debugging
About.displayName = "About";

export default React.memo(About);
