import { Component, lazy, Suspense, useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Box, CircleHelp, Grid2X2, Hand, Keyboard, Maximize2, Minimize2, Network, RotateCcw, Tags } from 'lucide-react'
import WebGL from 'three/addons/capabilities/WebGL.js'
import { newSimulation, simulate } from '../data/simulation'
import TracePanel from '../components/lab/TracePanel'
import LabGuideModal from '../components/ui/LabGuideModal'
import Lab2DFallback, { DeskFallback } from '../components/ui/Lab2DFallback'
import portrait from '../assets/client-user.png'
import './lab.css'

const LabCanvas = lazy(() => import('../components/lab/LabCanvas'))
const hasWebGL = WebGL.isWebGL2Available()

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFailure() }
  render() { return this.state.failed ? null : this.props.children }
}

// One clock drives all three views. Only step changes need a React render.
function useSimulation() {
  const [run, dispatch] = useReducer(simulate, undefined, () => newSimulation())
  const [speed, setSpeed] = useState(1)
  const progress = useRef(0)
  const act = useCallback((type, id) => {
    if (type !== 'pause' && type !== 'play') progress.current = 0
    dispatch({ type, id })
  }, [])
  useEffect(() => {
    if (run.state !== 'running') return
    let frame
    let previous = performance.now()
    function tick(now) {
      progress.current += Math.min(100, now - previous) * speed / 1150
      previous = now
      if (progress.current >= 1) act('tick')
      else frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [run, speed, act])
  return { run, act, speed, setSpeed, progress }
}

export default function LabPage() {
  const simulation = useSimulation()
  const { run } = simulation
  const [webgl, setWebgl] = useState(hasWebGL)
  const [mode, setMode] = useState(hasWebGL ? '3d' : 'diagram')
  const [selected, setSelected] = useState(null)
  const [reset, setReset] = useState(0)
  const [labels, setLabels] = useState(true)
  const [greeting, setGreeting] = useState(true)
  const [pixel, setPixel] = useState(false)
  const [replay, setReplay] = useState(0)
  const [help, setHelp] = useState(false)
  const [full, setFull] = useState(false)
  const [fullError, setFullError] = useState(false)
  const [authorized, setAuthorized] = useState(false)
  const [visitorName, setVisitorName] = useState('')
  const [accessDenied, setAccessDenied] = useState(false)
  const desk = mode === 'desk'
  const diagram = mode === 'diagram'
  const step = run.trace.steps[run.index]

  useEffect(() => {
    const update = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])

  async function fullscreen() {
    try {
      setFullError(false)
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { setFullError(true) }
  }

  function changeMode(next) {
    setMode(next)
    setSelected(next === 'desk' ? 'client-nodes' : null)
    setGreeting(run.state !== 'running' && run.state !== 'paused')
    setReset(n => n + 1)
  }
  function select(id) {
    if (id === 'client-nodes' && webgl && !diagram) changeMode('desk')
    else {
      if (desk) setMode(webgl ? '3d' : 'diagram')
      setSelected(id)
      setReset(n => n + 1)
    }
  }
  function overview() { changeMode(diagram || !webgl ? 'diagram' : '3d') }
  function handleRequest(type, id) {
    if (type === 'play' || type === 'next') {
      if (desk) setGreeting(false)
      else if (selected) setSelected(null)
    }
    simulation.act(type, id)
  }
  function fallback() { setWebgl(false); changeMode('diagram') }

  const sceneProps = {
    selected, onSelect: select, run, progress: simulation.progress,
    activeId: run.state === 'ready' ? null : step.id,
  }

  function handleAccessSubmit(event) {
    event.preventDefault()
    if (visitorName.trim().toLowerCase() === 'ishika') {
      setAuthorized(true)
      setAccessDenied(false)
    } else {
      setAccessDenied(true)
    }
  }

  if (!authorized) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
        <div className="w-full max-w-md border border-border bg-card p-6 sm:p-8 flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
              Who are you?
            </h1>
            <p className="text-sm text-foreground-secondary">
              Enter your name to access the Backend Lab.
            </p>
          </div>

          <form onSubmit={handleAccessSubmit} className="flex flex-col gap-4">
            <input
              type="text"
              value={visitorName}
              onChange={(event) => {
                setVisitorName(event.target.value)
                if (accessDenied) setAccessDenied(false)
              }}
              placeholder="Enter your name"
              autoFocus
              required
              className="mono-input px-4 py-3 text-sm w-full"
            />

            {accessDenied && (
              <p role="alert" className="text-xs font-mono border-b-2 border-foreground text-foreground pb-1">
                Access denied. Only ishika can enter the lab.
              </p>
            )}

            <div className="flex items-center gap-3">
              <button type="submit" className="mono-btn-primary px-5 py-2.5 text-sm cursor-pointer">
                Enter Lab
              </button>
              <Link to="/" className="mono-btn-outline no-underline px-5 py-2.5 text-sm">
                Back
              </Link>
            </div>
          </form>
        </div>
      </main>
    )
  }

  return (
    <main className="lab" onKeyDown={event => {
      if (event.key === 'Escape' && !help && !full) overview()
    }}>
      <header className="lab-header">
        <Link className="lab-back" to="/" aria-label="Back to portfolio"><ArrowLeft size={18} /></Link>
        <span className="lab-title">Backend Lab</span>
        <nav aria-label="Lab view">
          <button aria-pressed={mode === '3d'} disabled={!webgl} onClick={() => changeMode('3d')}><Box size={17} />3D view</button>
          <button aria-pressed={diagram} onClick={() => changeMode('diagram')}><Network size={17} />Diagram</button>
          <button aria-pressed={desk} onClick={() => changeMode('desk')}><img src={portrait} alt="" />Ishika</button>
        </nav>
        <div className="lab-tools">
          {document.fullscreenEnabled && <button className="icon-button" onClick={fullscreen} title="Toggle fullscreen" aria-label="Toggle fullscreen">{full ? <Minimize2 size={18} /> : <Maximize2 size={18} />}</button>}
          <button className="icon-button" onClick={() => setHelp(true)} title="Interaction guide" aria-label="Interaction guide"><CircleHelp size={19} /></button>
        </div>
      </header>
      <div className="lab-body">
        <TracePanel {...simulation} act={handleRequest} selected={selected} onSelect={select} showMap={overview} />
        <section className="lab-stage" aria-label="Lab visualization">
          {diagram ? <Lab2DFallback {...sceneProps} /> : !webgl ? <DeskFallback run={run} /> :
            <SceneBoundary onFailure={fallback}>
              <Suspense fallback={<div className="lab-loading">Loading 3D lab…</div>}>
                <LabCanvas {...sceneProps} desk={desk} reset={reset} greeting={greeting} pixel={pixel && desk} replay={replay}
                  labels={labels} onFailure={fallback} onClear={() => { if (!desk) overview() }}/>
              </Suspense>
            </SceneBoundary>}
          <div className="stage-top">
            <span className="stage-name">
              {selected ? <button onClick={overview}><ArrowLeft size={15} /> Overview</button> :
                !webgl ? '2D view · WebGL unavailable' : diagram ? 'System diagram' : 'System overview'}
            </span>
            {!diagram && webgl && <div>
              {desk && <button className="pixel-toggle" aria-pressed={pixel} onClick={() => setPixel(!pixel)}><Grid2X2 size={15} /> Pixel art</button>}
              {!desk && <button className="icon-button" title="Station labels" aria-label="Station labels" aria-pressed={labels} onClick={() => setLabels(!labels)}><Tags size={17} /></button>}
              <button className="icon-button" aria-label="Reset camera" title="Reset camera" onClick={() => setReset(n => n + 1)}><RotateCcw size={16} /></button>
            </div>}
          </div>
          {fullError && <p role="alert">Fullscreen unavailable</p>}
          {desk && webgl && (
            <div className="desk-actions">
              <button aria-pressed={greeting} onClick={() => { setGreeting(true); setReplay(n => n + 1) }}><Hand size={16} /> Say hello</button>
              <button aria-pressed={!greeting} onClick={() => setGreeting(false)}><Keyboard size={17} /> At work</button>
            </div>
          )}
          {!desk && <div className="stage-tip">{diagram ? 'Select a station to inspect it' : 'Drag to orbit  ·  Scroll to zoom  ·  Select a station'}</div>}
        </section>
      </div>
      {help && <LabGuideModal onClose={() => setHelp(false)} />}
    </main>
  )
}
