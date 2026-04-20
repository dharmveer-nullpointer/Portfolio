import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Maximize2, Minimize2, HelpCircle, Play } from 'lucide-react';
import NodeInspector from '../components/ui/NodeInspector';
import LabGuideModal from '../components/ui/LabGuideModal';
import { LAB_NODES, REQUEST_FLOWS } from '../data/labNodes';

const LabCanvas = lazy(() => import('../components/lab/LabCanvas'));

const LabPage = () => {
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [resetNonce, setResetNonce] = useState(0);
  const [helpOpen, setHelpOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [selectedFlowId, setSelectedFlowId] = useState(REQUEST_FLOWS[0].id);
  const [activeFlow, setActiveFlow] = useState(null);
  const [flowStep, setFlowStep] = useState(null); // { nodeId, phase }
  const [lastCompletedFlow, setLastCompletedFlow] = useState(null);

  const selectedNode = useMemo(
    () => LAB_NODES.find((node) => node.id === selectedNodeId) || null,
    [selectedNodeId]
  );

  const handleResetCamera = () => {
    setSelectedNodeId(null);
    setResetNonce((prev) => prev + 1);
  };

  const handleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Ignore fullscreen permission errors
    }
  };

  const handleTriggerRequest = (e) => {
    if (e) e.preventDefault();
    const flow = REQUEST_FLOWS.find((f) => f.id === selectedFlowId);
    if (!flow) return;
    setLastCompletedFlow(null);
    setFlowStep({ nodeId: 'client-nodes', phase: 'request' });
    setActiveFlow({ ...flow, nonce: Date.now() });
  };

  const handleFlowStep = useCallback((nodeId, phase) => {
    setFlowStep({ nodeId, phase });
  }, []);

  const handleFlowComplete = useCallback(() => {
    setActiveFlow((prev) => {
      if (prev) setLastCompletedFlow(prev);
      return null;
    });
    setFlowStep(null);
  }, []);

  const currentFlowNode = useMemo(
    () => (flowStep ? LAB_NODES.find((n) => n.id === flowStep.nodeId) : null),
    [flowStep]
  );

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden">
      {/* Top Lab Bar */}
      <header className="fixed top-0 left-0 right-0 z-40 h-16 bg-background/95 border-b border-border">
        <div className="max-w-[1600px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="mono-btn-outline no-underline px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Portfolio</span>
            </Link>
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-foreground">
              3D Backend Engineering Lab
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetCamera}
              className="mono-btn-outline px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Camera</span>
            </button>

            <button
              type="button"
              onClick={handleFullscreen}
              aria-label="Toggle fullscreen"
              className="hidden sm:inline-flex mono-btn-outline p-2 cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Interaction guide"
              className="mono-btn-outline p-2 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Request Flow Simulator Panel (Top-Left) */}
      <div className="fixed top-20 left-4 z-30 w-[calc(100vw-2rem)] sm:w-80 bg-background/95 border border-border p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
            Request Flow
          </span>
          <span className="text-[11px] font-mono text-foreground-secondary">
            {activeFlow ? (flowStep?.phase === 'response' ? 'Returning' : 'Routing') : 'Ready'}
          </span>
        </div>

        <form onSubmit={handleTriggerRequest} className="flex gap-2">
          <select
            value={selectedFlowId}
            onChange={(e) => setSelectedFlowId(e.target.value)}
            aria-label="Select request endpoint"
            className="mono-input flex-1 px-2.5 py-2 text-xs font-mono"
          >
            {REQUEST_FLOWS.map((flow) => (
              <option key={flow.id} value={flow.id}>
                {flow.label}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="mono-btn-primary px-3 py-2 text-xs inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>

        {activeFlow && currentFlowNode && (
          <div className="border border-border bg-card p-2.5 text-xs font-mono space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                {flowStep?.phase === 'response'
                  ? 'Response ->'
                  : flowStep?.phase === 'processing'
                    ? 'Processing at:'
                    : 'Request ->'}
              </span>
              <span className="text-foreground font-semibold">{currentFlowNode.name}</span>
            </div>
          </div>
        )}

        {!activeFlow && lastCompletedFlow && (
          <div className="border border-border bg-card p-2.5 text-xs font-mono text-foreground">
            {lastCompletedFlow.processedLabel}
          </div>
        )}
      </div>

      {/* 3D Canvas */}
      <div className="fixed inset-0 pt-16 z-0">
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center text-sm font-mono text-foreground-secondary">
              Loading 3D Backend Engineering Lab...
            </div>
          }
        >
          <LabCanvas
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
            resetNonce={resetNonce}
            activeFlow={activeFlow}
            flowActiveNodeId={flowStep?.nodeId || null}
            flowPhase={flowStep?.phase || null}
            onFlowStep={handleFlowStep}
            onFlowComplete={handleFlowComplete}
          />
        </Suspense>
      </div>

      {/* Station Inspector */}
      <NodeInspector node={selectedNode} onClose={() => setSelectedNodeId(null)} />

      {/* Bottom Station Dock */}
      <div className="fixed bottom-4 left-4 right-4 z-20 pointer-events-none flex justify-center">
        <div className="pointer-events-auto border border-border bg-background/95 p-1.5 flex items-center gap-1.5 overflow-x-auto max-w-full">
          {LAB_NODES.map((node) => {
            const active = selectedNodeId === node.id || flowStep?.nodeId === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedNodeId(active ? null : node.id)}
                className={`px-3 py-1.5 text-xs font-mono whitespace-nowrap cursor-pointer ${
                  active ? 'mono-btn-primary' : 'mono-btn-outline'
                }`}
              >
                {node.name}
              </button>
            );
          })}
        </div>
      </div>

      <LabGuideModal open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
};

export default LabPage;
