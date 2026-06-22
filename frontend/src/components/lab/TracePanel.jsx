import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight, Check, ChevronDown, ChevronRight, Gauge, Info, Pause, Play,
  RefreshCcw, RotateCcw, SkipForward, Square,
} from 'lucide-react'
import { REQUEST_FLOWS } from '../../data/simulation'
import { STATIONS } from '../../data/labNodes'
import NodeInspector from '../ui/NodeInspector'

function Timeline({ run, onSelect }) {
  const list = useRef(null)
  const current = useRef(null)
  const [tab, setTab] = useState('trace')
  const { state, index, trace } = run
  const done = state === 'done'
  const phase = trace.steps[index].phase
  const showResult = done && tab === 'result'

  useEffect(() => {
    if (!current.current || !list.current) return
    const item = current.current
    const container = list.current
    if (index === 0 || item.offsetTop < container.scrollTop ||
        item.offsetTop + item.clientHeight > container.scrollTop + container.clientHeight) {
      container.scrollTop = item.offsetTop - container.clientHeight / 2
    }
  }, [index, showResult])

  return (
    <section className="trace">
      <div className="trace-header">
        <h2>Request path</h2>
        {done ? <button onClick={() => setTab(showResult ? 'trace' : 'result')}>
          {showResult ? 'Show path' : 'View response'} <ChevronRight size={14} />
        </button> : <span>{state === 'ready' ? trace.steps.length + ' steps' : phase + ' · ' + (index + 1) + '/' + trace.steps.length}</span>}
      </div>
      {showResult ? (
        <pre className="response-body">{JSON.stringify({
          status: trace.status,
          message: trace.message,
          signedIn: run.session.signedIn,
          cache: run.session.cached ? 'warm' : 'empty',
        }, null, 2)}</pre>
      ) : (
        <ol ref={list}>
          {trace.steps.map((step, i) => {
            const active = state !== 'ready' && index === i
            const past = state !== 'ready' && (index > i || done)
            return (
              <li key={i} ref={index === i ? current : null} className={active ? 'current' : past ? 'visited' : ''}>
                <button type="button" onClick={() => onSelect(step.id)} aria-current={active ? 'step' : undefined}>
                  <span className="step-index">{past ? <Check size={12}/> : i + 1}</span>
                  <span><strong>{STATIONS[step.id].name}</strong><small>{step.detail}</small></span>
                  <ChevronRight size={14} />
                </button>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

export default function TracePanel({ run, act, speed, setSpeed, selected, onSelect, showMap }) {
  const { state, index, trace, flow, session } = run
  const step = trace.steps[index]
  const playing = state === 'running'
  const underway = playing || state === 'paused'
  const done = state === 'done'
  return (
    <aside className="lab-sidebar">
      <div className="request-controls">
        <div className="lab-subhead">
          <h1>Request simulator</h1>
          <button className="icon-button" title="Reset session" aria-label="Reset simulation" onClick={() => act('reset')}><RotateCcw size={16} /></button>
        </div>
        <label className="endpoint">
          <span className={flow.method === 'GET' ? 'get' : 'post'}>{flow.method}</span>
          <span>{flow.path}</span><ChevronDown size={16} />
          <select value={flow.id} onChange={e => act('select', e.target.value)} aria-label="Select request endpoint">
            {REQUEST_FLOWS.map(item => <option key={item.id} value={item.id}>{item.method} {item.path}</option>)}
          </select>
        </label>
        <div className="run-controls">
          <button className="lab-primary" onClick={() => act(playing ? 'pause' : 'play')}>
            {playing ? <Pause size={15} /> : done ? <RefreshCcw size={15} /> : <Play size={15} />}
            {playing ? 'Pause' : done ? 'Send again' : underway ? 'Resume' : 'Send request'}
          </button>
          {underway && <button className="lab-secondary" title="Stop request" aria-label="Stop request" onClick={() => act('cancel')}><Square size={14} /></button>}
          {!done && <button className="lab-secondary" title="Next step" aria-label="Next step" onClick={() => act('next')}><SkipForward size={16} /></button>}
          <label className="lab-secondary speed"><Gauge size={15} />{speed}×
            <select aria-label="Playback speed" value={speed} onChange={e => setSpeed(Number(e.target.value))}>
              {[.5, 1, 2, 4].map(s => <option key={s} value={s}>{s}×</option>)}
            </select>
          </label>
        </div>
        <div className={'run-status ' + (done && trace.status >= 400 ? 'failed' : state)} role="status">
          {done ? <><b>{trace.status}</b> {trace.message}</> :
            underway ? <><ArrowRight size={15} /> {STATIONS[step.id].name} · {step.detail}</> : <><Info size={15} /> {flow.hint}</>}
        </div>
      </div>
      {selected ? <NodeInspector node={STATIONS[selected]} session={session} onClose={showMap} onSelect={onSelect} /> :
        <Timeline key={flow.id + session.requests} run={run} onSelect={onSelect} />}
      <footer className="lab-session">
        <span><i className={session.signedIn ? 'on' : ''} />{session.signedIn ? 'Signed in' : 'Guest'}</span>
        <span><i className={session.cached ? 'on' : ''} />Cache {session.cached ? 'warm' : 'empty'}</span>
      </footer>
    </aside>
  )
}
