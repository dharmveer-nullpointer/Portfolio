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
      

      {/* About */}
      

      {/* Skills */}
      

      {/* Projects */}
      

      {/* Contact */}
      
    </div>
  );
};

export default Lab2DFallback;
