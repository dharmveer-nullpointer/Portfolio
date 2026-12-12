import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function LabGuideModal({ onClose }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])
  return (
    <dialog className="lab-guide" ref={dialog} aria-labelledby="guide-title" onCancel={onClose}>
      <div className="lab-subhead"><h2 id="guide-title">Explore the lab</h2><button className="icon-button" aria-label="Close guide" onClick={onClose}><X size={20}/></button></div>
      <p>All requests run in this browser as a simulation. No accounts, credentials or database records are changed.</p>
      <h3>Choose a view</h3>
      <p>Drag to orbit in 3D, scroll or pinch to zoom and right-drag to pan. Select a station or a step to inspect it. Use the diagram for a fixed view. Open Ishika’s desk to see the client.</p>
      <h3>Follow a request</h3>
      <p>Pick an endpoint, then send, pause or step through the route. The speed control changes playback. Switching views keeps your progress.</p>
      <h3>Try two experiments</h3>
      <p>Read projects twice and compare the steps. Then try writing a project as a guest. Send a login request and retry the write. Reset the simulation to clear the session and cache.</p>
      <button className="lab-primary" onClick={onClose}>Got it</button>
    </dialog>
  )
}
