import { X, Cpu, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const NodeInspector = ({ node, onClose }) => {
  return (
    <AnimatePresence>
      {node && (
        <motion.aside
          key={node.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.25 }}
          className="fixed right-4 top-20 bottom-20 w-[calc(100vw-2rem)] sm:w-[400px] z-30 bg-background border border-border flex flex-col overflow-hidden"
        >
          <div className="p-5 border-b border-border flex items-start justify-between gap-3 bg-card">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                {node.category}
              </span>
              <h2 className="text-xl font-bold text-foreground mt-1">{node.name}</h2>
              <p className="text-xs font-mono text-foreground-secondary mt-0.5">{node.shortRole}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inspector"
              className="mono-btn-outline p-1.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" />
                <span>System Role</span>
              </h3>
              <p className="text-sm text-foreground-secondary leading-relaxed">{node.summary}</p>
            </div>

            <div className="border border-border bg-card divide-y divide-border">
              {node.specs.map((spec) => (
                <div key={spec.label} className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs">
                  <span className="font-mono text-muted-foreground">{spec.label}</span>
                  <span className="font-mono text-foreground text-right">{spec.value}</span>
                </div>
              ))}
            </div>

            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-2.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>Engineering Concepts</span>
              </h3>
              <ul className="space-y-2">
                {node.concepts.map((concept) => (
                  <li
                    key={concept}
                    className="text-xs sm:text-sm text-foreground-secondary flex items-start gap-2"
                  >
                    <span className="text-foreground mt-0.5">›</span>
                    <span>{concept}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-border bg-card p-3.5 text-xs text-foreground-secondary leading-relaxed">
              <span className="font-mono text-foreground font-semibold block mb-1">
                Phase 1 Environment Preview
              </span>
              Live backend execution and Socket.IO telemetry for this station will be connected in Phases 2–5.
            </div>
          </div>

          <div className="p-4 border-t border-border bg-card flex items-center justify-between text-xs font-mono text-muted-foreground">
            <span>Click empty floor to unfocus</span>
            <span className="text-foreground">3D Node Active</span>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default NodeInspector;
