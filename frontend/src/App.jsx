import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProjectCard from './components/ProjectCard';

const stackGroups = [
  {
    title: 'Backend & APIs',
    summary: 'Services, auth flows, caching, and request pipelines.',
    items: ['Node.js', 'Express', 'TypeScript', 'Python', 'REST APIs'],
    span: 'lg:col-span-5',
  },
  {
    title: 'Infrastructure & Data',
    summary: 'Containers, databases, and Linux host administration.',
    items: ['Docker', 'Linux', 'PostgreSQL', 'MongoDB', 'Redis'],
    span: 'lg:col-span-4',
  },
  {
    title: 'Frontend & Tooling',
    summary: 'Interfaces and version control.',
    items: ['React', 'HTML & CSS', 'Git'],
    span: 'lg:col-span-3',
  },
];

const App = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [submitState, setSubmitState] = useState('idle');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitState('sending');
    try {
      const apiBase = import.meta.env.VITE_API_URL || '';
      const res = await fetch(`${apiBase}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Request failed');
      setForm({ name: '', email: '', message: '' });
      setSubmitState('sent');
      setTimeout(() => setSubmitState('idle'), 4000);
    } catch {
      setSubmitState('error');
    }
  };

  useEffect(() => {
    let active = true;
    const loadProjects = async () => {
      try {
        const apiBase = import.meta.env.VITE_API_URL || '';
        const res = await fetch(`${apiBase}/api/project`);
        if (!res.ok) throw new Error('Failed to load');
        const data = await res.json();
        if (active) setProjects(Array.isArray(data) ? data : []);
      } catch {
        if (active) setProjects([]);
      } finally {
        if (active) setLoadingProjects(false);
      }
    };
    loadProjects();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* ── 1. Hero (8/4 asymmetric split with ruled spec sheet) ── */}
        <section className="border-b border-border">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-28">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
              <div className="lg:col-span-8 flex flex-col gap-6">
                <p className="text-sm text-foreground-secondary inline-flex items-center gap-2.5">
                  <span className="w-2 h-2 bg-accent-signal inline-block" />
                  <span>Dharmveer Singh — Backend Developer</span>
                </p>

                <h1
                  className="font-display font-extrabold text-foreground"
                  style={{
                    fontSize: 'clamp(2.5rem, 6vw, 5.5rem)',
                    lineHeight: 0.98,
                    letterSpacing: '-0.04em',
                  }}
                >
                  Backend systems, Linux, and code that stays up.
                </h1>

                <p className="text-base sm:text-lg text-foreground-secondary max-w-2xl leading-relaxed">
                  I build Node.js APIs, containerized services, and Linux workflows. My code has fewer bugs than my Arch install—segfaults taught me more than tutorials did.
                </p>

                <div className="flex flex-wrap gap-4 pt-2">
                  <a
                    href="#contact"
                    className="mono-btn-primary no-underline px-6 py-3 text-sm cursor-pointer"
                  >
                    Send a message
                  </a>
                  <Link
                    to="/lab"
                    className="mono-btn-outline no-underline px-6 py-3 text-sm cursor-pointer"
                  >
                    Enter 3D Lab
                  </Link>
                  <a
                    href="/Dharmveer_Singh_Resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mono-btn-outline no-underline px-6 py-3 text-sm cursor-pointer"
                  >
                    Read Resume
                  </a>
                </div>
              </div>

              {/* Ruled Spec Sheet */}
              <div className="lg:col-span-4 border border-border bg-card divide-y divide-border">
                <div className="px-5 py-3.5 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Handle</span>
                  <span className="font-mono text-foreground">nullptr</span>
                </div>
                <div className="px-5 py-3.5 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Primary stack</span>
                  <span className="font-mono text-foreground">Node.js, Docker, Linux</span>
                </div>
                <div className="px-5 py-3.5 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Interactive</span>
                  <Link to="/lab" className="mono-link font-mono text-xs">
                    3D Engineering Lab
                  </Link>
                </div>
                <div className="px-5 py-3.5 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Source</span>
                  <a
                    href="https://github.com/dharmveer-nullptr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mono-link font-mono text-xs"
                  >
                    github.com/dharmveer-nullptr
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. Projects ── */}
        <section id="projects" className="border-b border-border">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 flex flex-col gap-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
              <div className="flex flex-col gap-2">
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                  Selected Work
                </h2>
                <p className="text-sm text-foreground-secondary max-w-xl leading-relaxed">
                  Services, containers, and full-stack builds shipped from scratch.
                </p>
              </div>
              <a
                href="https://github.com/dharmveer-nullptr"
                target="_blank"
                rel="noopener noreferrer"
                className="mono-link text-sm shrink-0"
              >
                All repositories on GitHub
              </a>
            </div>

            {loadingProjects ? (
              <div className="border border-border bg-card p-8 text-sm text-muted-foreground">
                Loading projects...
              </div>
            ) : projects.length === 0 ? (
              <div className="border border-border bg-card p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-foreground-secondary">
                  Project feed is currently offline or empty. Source repositories are public on GitHub.
                </p>
                <a
                  href="https://github.com/dharmveer-nullptr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono-btn-outline no-underline px-4 py-2 text-xs shrink-0"
                >
                  Open GitHub
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border border border-border">
                {projects.map((project, idx) => (
                  <ProjectCard
                    key={project._id || project.name}
                    name={project.name}
                    discreption={project.discreption}
                    tech={project.tech}
                    github={project.github}
                    live={project.live}
                    docker={project.docker}
                    featured={idx === 0 && projects.length > 1}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ── 3. Stack & Tooling (Asymmetric 5 / 4 / 3 ruled columns) ── */}
        <section id="skills" className="border-b border-border">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 flex flex-col gap-8">
            <div className="flex flex-col gap-2">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                Stack & Tooling
              </h2>
              <p className="text-sm text-foreground-secondary max-w-lg leading-relaxed">
                Plain configs, composable scripts, and tools that stay out of the way.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 border border-border bg-card divide-y lg:divide-y-0 lg:divide-x divide-border">
              {stackGroups.map((group) => (
                <div
                  key={group.title}
                  className={`${group.span} p-6 sm:p-8 flex flex-col justify-between gap-6`}
                >
                  <div className="flex flex-col gap-2">
                    <h3 className="font-display text-lg font-bold text-foreground tracking-tight">
                      {group.title}
                    </h3>
                    <p className="text-sm text-foreground-secondary leading-relaxed">
                      {group.summary}
                    </p>
                  </div>

                  <ul className="flex flex-wrap gap-2 pt-4 border-t border-border">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="border border-border bg-background px-3 py-1.5 text-xs text-foreground"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 4. About (4/8 editorial split) ── */}
        <section id="about" className="border-b border-border">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-4 flex flex-col gap-4">
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                  About
                </h2>
                <p className="font-display text-xl sm:text-2xl text-foreground leading-snug tracking-tight">
                  Every project is a system to be debugged.
                </p>
              </div>

              <div className="lg:col-span-8 border-t lg:border-t-0 lg:border-l border-border pt-6 lg:pt-0 lg:pl-10 flex flex-col gap-5 text-base text-foreground-secondary leading-relaxed">
                <p>
                  I'm a full-stack developer who treats every project like a system to be debugged. I started with bare-metal Linux installs, broke enough things to learn how they work, and turned that stubbornness into a career building reliable web services.
                </p>
                <p>
                  Most of my work lives at the intersection of backend APIs, container orchestration, and whatever the frontend needs to stay fast and clear. I prefer tools that get out of the way—plain configs, composable scripts, no magic.
                </p>
                <p>
                  When I'm not writing code, I'm probably reading man pages, ricing my window manager, or arguing about init systems.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── 5. Contact (6/6 split) ── */}
        <section id="contact">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-6 flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                    Contact
                  </h2>
                  <p className="text-sm text-foreground-secondary leading-relaxed max-w-md">
                    Send a message directly or reach out through any of the channels below.
                  </p>
                </div>

                <div className="border border-border bg-card divide-y divide-border">
                  <a
                    href="mailto:ds331048@gmail.com"
                    className="px-5 py-4 flex items-center justify-between text-sm text-foreground-secondary hover:bg-secondary hover:text-foreground transition-colors no-underline"
                  >
                    <span className="text-muted-foreground">Email</span>
                    <span className="text-foreground">ds331048@gmail.com</span>
                  </a>
                  <a
                    href="https://github.com/dharmveer-nullptr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-4 flex items-center justify-between text-sm text-foreground-secondary hover:bg-secondary hover:text-foreground transition-colors no-underline"
                  >
                    <span className="text-muted-foreground">GitHub</span>
                    <span className="text-foreground">dharmveer-nullptr</span>
                  </a>
                  <a
                    href="https://www.linkedin.com/in/dharmveer-singh-34212732a/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-4 flex items-center justify-between text-sm text-foreground-secondary hover:bg-secondary hover:text-foreground transition-colors no-underline"
                  >
                    <span className="text-muted-foreground">LinkedIn</span>
                    <span className="text-foreground">Dharmveer Singh</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 border border-border bg-card p-6 sm:p-8">
                <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-2">
                      <label htmlFor="contact-name" className="text-xs text-muted-foreground">
                        Name
                      </label>
                      <input
                        id="contact-name"
                        onChange={handleChange}
                        type="text"
                        className="mono-input text-sm px-4 py-3"
                        placeholder="Your name"
                        value={form.name}
                        name="name"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="contact-email" className="text-xs text-muted-foreground">
                        Email
                      </label>
                      <input
                        id="contact-email"
                        onChange={handleChange}
                        type="email"
                        className="mono-input text-sm px-4 py-3"
                        placeholder="you@example.com"
                        value={form.email}
                        name="email"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="contact-message" className="text-xs text-muted-foreground">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      onChange={handleChange}
                      rows="5"
                      className="mono-input text-sm px-4 py-3 resize-none"
                      placeholder="Write your message..."
                      value={form.message}
                      name="message"
                      required
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <button
                      type="submit"
                      disabled={submitState === 'sending'}
                      className="mono-btn-primary px-6 py-3 text-sm cursor-pointer disabled:opacity-60"
                    >
                      {submitState === 'sending'
                        ? 'Sending...'
                        : submitState === 'sent'
                          ? 'Message Sent'
                          : 'Send Message'}
                    </button>
                    {submitState === 'sent' && (
                      <span className="text-xs text-foreground-secondary">
                        Delivered.
                      </span>
                    )}
                    {submitState === 'error' && (
                      <span className="text-xs font-mono border-b-2 border-foreground text-foreground pb-0.5">
                        [ERROR] Could not reach contact endpoint. Use email directly.
                      </span>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default App;
