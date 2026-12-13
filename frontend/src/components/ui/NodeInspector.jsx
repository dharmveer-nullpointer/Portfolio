import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { LAB_NODES } from '../../data/labNodes'

export default function NodeInspector({ node, session, onClose, onSelect }) {
  const index = LAB_NODES.indexOf(node)
  function move(direction) {
    onSelect(LAB_NODES[(index + direction + LAB_NODES.length) % LAB_NODES.length].id)
  }
  return (
    <section className="station-info" key={node.id}>
      <div className="lab-subhead">
        <button onClick={onClose}><ArrowLeft size={15} /> Request path</button>
        <button className="icon-button" onClick={() => move(-1)} aria-label="Previous station"><ChevronLeft size={16} /></button>
        <button className="icon-button" onClick={() => move(1)} aria-label="Next station"><ChevronRight size={16} /></button>
      </div>
      <div className="station-kicker" style={{color:node.color}}>{node.role}</div>
      <h2>{node.name}</h2>
      <p>{node.summary}</p>
      {node.id === 'monitoring-terminal' && (
        <dl>{[['Requests', session.requests], ['Errors', session.errors], ['Cache hits', session.hits]].map(([label, value]) =>
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        )}</dl>
      )}
      <ul>{node.concepts.map(concept => <li key={concept}>{concept}</li>)}</ul>
    </section>
  )
}
