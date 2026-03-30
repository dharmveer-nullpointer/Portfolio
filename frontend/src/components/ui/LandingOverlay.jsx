import { motion } from 'motion/react';
import { Terminal, FolderGit2, Mail, ArrowRight } from 'lucide-react';

const LandingOverlay = ({ onEnterLab, onOpenSection }) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 sm:p-8 bg-[#05070B]/70 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="w-full max-w-3xl lab-glass-strong rounded-lg p-6 sm:p-10 shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 mb-6">
          <div className="flex items-center gap-2.5 text-xs font-mono text-primary">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <span>PHASE 1 · 3D BACKEND ENGINEERING LAB</span>
          </div>
          <span className="text-xs font-mono text-foreground-secondary">
            React Three Fiber · Express · MongoDB
          </span>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4">
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
              Dharmveer Singh
            </h1>
            <span className="text-sm font-mono text-primary uppercase tracking-wider">
              Backend Developer
            </span>
          </div>

          <p className="text-lg sm:text-xl font-medium text-foreground">
            &ldquo;Behind every request, there is an engineered system.&rdquo;
          </p>

          <p className="text-sm sm:text-base text-foreground-secondary leading-relaxed max-w-2xl">
            I build backend systems, APIs, database architectures, and scalable server-side applications. Explore my engineering lab to see how things work behind the interface.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-8">
          <button
            type="button"
            onClick={onEnterLab}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-primary text-[#05070B] font-semibold text-sm hover:brightness-110 transition cursor-pointer"
          >
            <Terminal className="w-4 h-4" />
            <span>Enter Engineering Lab</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onOpenSection('projects')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-md lab-glass text-foreground text-sm font-medium hover:border-primary/50 transition cursor-pointer"
          >
            <FolderGit2 className="w-4 h-4 text-primary" />
            <span>Explore My Projects</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenSection('contact')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-md lab-glass text-foreground text-sm font-medium hover:border-secondary/60 transition cursor-pointer"
          >
            <Mail className="w-4 h-4 text-secondary" />
            <span>Contact Me</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default LandingOverlay;
