import { Link } from 'react-router-dom';
import { LAB_NODES } from '../../data/labNodes';
import { ArrowRight, ExternalLink, Server } from 'lucide-react';

const CORE_TECH = [
  'JavaScript',
  'Node.js',
  'Express.js',
  'MongoDB',
  'Mongoose',
  'React.js',
  'REST APIs',
  'Socket.IO',
  'Docker',
  'Redis',
  'Git',
  'Linux',
];

const Lab2DFallback = ({ activeSection, onReturnToLab, onInspectNodeIn3D }) => {
  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-14">
      <div className="lab-glass-strong rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono text-primary uppercase tracking-wider">
            2D Accessible View · Phase 1
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mt-1">
            Dharmveer Singh — Backend Engineering Lab
          </h1>
          <p className="text-sm text-foreground-secondary mt-1">
            Behind every request, there is an engineered system.
          </p>
        </div>
        <button
          type="button"
          onClick={onReturnToLab}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary text-[#05070B] text-xs font-semibold shrink-0 cursor-pointer"
        >
          <Server className="w-4 h-4" />
          <span>Back to 3D Lab</span>
        </button>
      </div>

      {/* Lab Architecture Nodes */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-foreground">3D Lab Stations</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LAB_NODES.map((node) => (
            <button
              key={node.id}
              type="button"
              onClick={() => onInspectNodeIn3D(node.id)}
              className="text-left lab-glass rounded-lg p-4 hover:border-primary/50 transition flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2 text-[11px] font-mono text-foreground-secondary">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: node.accent }}
                  />
                  <span>{node.category}</span>
                </div>
                <h3 className="text-base font-bold text-foreground mt-1">{node.name}</h3>
                <p className="text-xs text-foreground-secondary mt-1">{node.shortRole}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-mono text-primary">
                Focus in 3D <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* About */}
      <section id="about-2d" className={`lab-glass rounded-lg p-6 sm:p-8 space-y-3 ${activeSection === 'about' ? 'ring-1 ring-primary' : ''}`}>
        <h2 className="text-xl font-bold text-foreground">About Me</h2>
        <p className="text-xs font-mono text-primary">
          Dharmveer Singh · Backend Developer · India
        </p>
        <p className="text-sm text-foreground-secondary leading-relaxed max-w-3xl">
          I am a Computer Science student and backend developer interested in understanding how systems work internally. My focus is building APIs, database-driven applications, authentication systems, and scalable backend architectures.
        </p>
      </section>

      {/* Skills */}
      <section id="skills-2d" className={`lab-glass rounded-lg p-6 sm:p-8 space-y-4 ${activeSection === 'skills' ? 'ring-1 ring-primary' : ''}`}>
        <h2 className="text-xl font-bold text-foreground">Core Technologies</h2>
        <div className="flex flex-wrap gap-2.5">
          {CORE_TECH.map((tech) => (
            <span
              key={tech}
              className="px-3 py-1.5 rounded-md border border-border bg-[#05070B]/70 text-xs font-mono text-foreground"
            >
              {tech}
            </span>
          ))}
        </div>
      </section>

      {/* Projects */}
      <section id="projects-2d" className={`lab-glass rounded-lg p-6 sm:p-8 space-y-3 ${activeSection === 'projects' ? 'ring-1 ring-primary' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-foreground">Projects &amp; Engineering Notes</h2>
          <Link to="/blog" className="text-xs font-mono text-primary hover:underline inline-flex items-center gap-1">
            Engineering Blog <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
        <p className="text-sm text-foreground-secondary">
          Live project showcase and database-backed endpoints will be connected in Phase 2 (`/api/projects`).
        </p>
      </section>

      {/* Contact */}
      <section id="contact-2d" className={`lab-glass rounded-lg p-6 sm:p-8 space-y-3 ${activeSection === 'contact' ? 'ring-1 ring-primary' : ''}`}>
        <h2 className="text-xl font-bold text-foreground">Contact</h2>
        <p className="text-sm text-foreground-secondary">
          Backend contact submission (`/api/contact`) with rate limiting and sanitization will be wired in Phase 5.
        </p>
        <div className="flex flex-wrap gap-4 text-xs font-mono pt-1">
          <a href="mailto:ds331048@gmail.com" className="text-primary hover:underline">
            ds331048@gmail.com
          </a>
          <a
            href="https://github.com/dharmveer-nullptr"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            github.com/dharmveer-nullptr
          </a>
          <a
            href="https://www.linkedin.com/in/dharmveer-singh-34212732a/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            LinkedIn
          </a>
        </div>
      </section>
    </div>
  );
};

export default Lab2DFallback;
