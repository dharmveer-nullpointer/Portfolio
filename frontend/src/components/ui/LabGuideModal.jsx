import { X, MousePointerClick, Move3D, ZoomIn, ArrowLeft } from 'lucide-react';

const LabGuideModal = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/85">
      <div className="w-full max-w-lg bg-card border border-border p-6">
        <div className="flex items-center justify-between border-b border-border pb-3 mb-5">
          <h2 className="text-lg font-bold text-foreground">Lab Navigation Guide</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="mono-btn-outline p-1.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-foreground-secondary">
          <div className="flex items-start gap-3">
            <Move3D className="w-5 h-5 text-foreground shrink-0 mt-0.5" />
            <div>
              <p className="text-foreground font-medium">Orbit Camera</p>
              <p className="text-xs mt-0.5">Left-click and drag anywhere in the 3D scene to rotate around the server lab.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ZoomIn className="w-5 h-5 text-foreground shrink-0 mt-0.5" />
            <div>
              <p className="text-foreground font-medium">Zoom &amp; Pan</p>
              <p className="text-xs mt-0.5">Scroll wheel zooms in/out. Right-click drag pans across the laboratory floor.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MousePointerClick className="w-5 h-5 text-foreground shrink-0 mt-0.5" />
            <div>
              <p className="text-foreground font-medium">Inspect Stations</p>
              <p className="text-xs mt-0.5">Hover any server, gateway, database, or hub for a tooltip. Click it to focus the camera and open its technical inspector.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ArrowLeft className="w-5 h-5 text-foreground shrink-0 mt-0.5" />
            <div>
              <p className="text-foreground font-medium">Back to Portfolio</p>
              <p className="text-xs mt-0.5">Click Portfolio in the top-left corner at any time to return to the main site.</p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-border flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="mono-btn-primary px-4 py-2 text-xs cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

export default LabGuideModal;
