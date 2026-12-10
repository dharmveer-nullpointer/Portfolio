import { useEffect, useRef, useState } from 'react'
import { Activity, ArrowsUpFromLine, Database, Globe, Layers, Network, Server, ShieldCheck } from 'lucide-react'
import { CONNECTIONS, LAB_NODES, STATIONS } from '../../data/labNodes'
import portrait from '../../assets/client-user.png'
import animation from '../../assets/pc-screen.mp4'

const icons = {
  'network-hub': Globe, 'server-racks': Server, 'security-auth': ShieldCheck,
  'monitoring-terminal': Activity, 'database-cluster': Database, 'cache-server': Layers,
  'api-gateway': Network, 'load-balancer': ArrowsUpFromLine,
}
function point(id) {
  const [x, , z] = STATIONS[id].position
  return [50 + x * 6, 50 + z * 6.4]
}

export function DeskFallback({ run }) {
  const step = run.trace.steps[run.index]
  const done = run.state === 'done'
  const [still, setStill] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  return (
    <div className="desk-fallback">
      {still ? <img src={portrait} alt="Ishika" /> :
        <video aria-label="Ishika" autoPlay muted loop playsInline poster={portrait} src={animation} onError={() => setStill(true)} />}
      <div>
        <span>ishika@lab ~ {run.flow.method} {run.flow.path}</span>
        <strong>{done ? 'HTTP ' + run.trace.status : STATIONS[step.id].name}</strong>
        {step.detail}
      </div>
    </div>
  )
}

export default function Lab2DFallback({ run, progress, activeId, selected, onSelect }) {
  const marker = useRef(null)
  const nextId = run.trace.steps[run.index + 1]?.id
  useEffect(() => {
    if (!activeId || !nextId) return
    let frame
    const [x, y] = point(activeId)
    const [tx, ty] = point(nextId)
    function draw() {
      const p = progress.current
      marker.current.style.left = x + (tx - x) * p + '%'
      marker.current.style.top = y + (ty - y) * p + '%'
      if (run.state === 'running') frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [activeId, nextId, progress, run.state])
  return (
    <div className="diagram">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {CONNECTIONS.map(([a, b]) => {
          const [x1, y1] = point(a)
          const [x2, y2] = point(b)
          const active = (a === activeId && b === nextId) || (b === activeId && a === nextId)
          return <line key={a + b} x1={x1} y1={y1} x2={x2} y2={y2} stroke={active ? '#81ffcf' : '#665e94'} strokeWidth="2" vectorEffect="non-scaling-stroke" />
        })}
      </svg>
      {activeId && nextId && <span className="diagram-packet" ref={marker} />}
      {LAB_NODES.map(node => {
        const Icon = icons[node.id]
        const [x,y] = point(node.id)
        return (
          <button key={node.id} aria-pressed={selected === node.id} className={activeId === node.id ? 'active' : ''}
            style={{left:x + '%', top:y + '%', '--node':node.color}}
            onClick={() => onSelect(node.id === selected ? null : node.id)}>
            {Icon ? <Icon /> : <img src={portrait} alt="" />}
            {node.name}
          </button>
        )
      })}
    </div>
  )
}
