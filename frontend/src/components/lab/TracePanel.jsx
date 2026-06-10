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