import React from 'react';

const SkillsSection = ({ skills }) => {
  const [showSkillBars, setShowSkillBars] = React.useState(false);
  
  React.useEffect(() => {
    // Small delay for smooth entrance
    const timer = setTimeout(() => setShowSkillBars(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Flatten skills for screen reader announcements
  const totalSkills = Object.values(skills).flat().length;

  return (
    <section 
      className="space-y-6"
      aria-label="Technical skills section"
    >
      {/* Screen reader announcement for skill bars */}
      {showSkillBars && (
        <div className="sr-only" role="status" aria-live="polite">
          Skills section loaded with {totalSkills} skills
        </div>
      )}

      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground/70">TECHNICAL SKILLS</p>
      </div>
      
      <div 
        className="space-y-6 max-h-80 overflow-y-auto pr-2 scrollbar-thin"
        role="list"
        aria-label="Skills by category"
      >
        {Object.entries(skills).map(([category, techs], categoryIndex) => (
          <div 
            key={category} 
            className="space-y-3"
            role="listitem"
            aria-labelledby={`category-${category}`}
          >
            <h4 
              id={`category-${category}`}
              className="text-xs uppercase text-foreground/60 font-semibold"
            >
              {category}
            </h4>
            <div 
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              role="list"
              aria-label={`${category} skills`}
            >
              {techs.map((tech, techIndex) => (
                <div
                  key={tech.name}
                  className="p-2 rounded-lg bg-secondary/30"
                  role="listitem"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-lg" aria-hidden="true">{tech.icon}</span>
                    <span className="text-xs font-medium text-foreground/80">
                      {tech.name}
                    </span>
                  </div>
                  <div 
                    className="h-1.5 bg-secondary/50 rounded-full overflow-hidden"
                    role="progressbar"
                    aria-valuenow={showSkillBars ? tech.level : 0}
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-label={`${tech.name} proficiency: ${tech.level} percent`}
                    aria-valuetext={`${tech.level}% proficient`}
                  >
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-1000 ease-out"
                      style={{ 
                        width: showSkillBars ? `${tech.level}%` : '0%',
                        transitionDelay: `${techIndex * 50}ms`
                      }}
                      aria-hidden="true"
                    />
                  </div>
                  {/* Hidden text for screen readers to announce level */}
                  <span className="sr-only">
                    {tech.name}: {tech.level}% proficiency level
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Summary for screen readers */}
      <div className="sr-only" aria-live="polite">
        Total skills displayed: {totalSkills}. Categories include {Object.keys(skills).join(', ')}.
      </div>
    </section>
  );
};

// Add display name for debugging
SkillsSection.displayName = 'SkillsSection';

export default React.memo(SkillsSection);