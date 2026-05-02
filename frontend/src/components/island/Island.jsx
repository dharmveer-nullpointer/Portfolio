import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Rotate3D, RotateCcw } from 'lucide-react'

export default function Island() {
  const canvas = useRef(null)
  const drag = useRef(null)
  const [ready, setReady] = useState(false)
  const [angle, setAngle] = useState(0)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const view = useRef({ angle, paused })

  useEffect(() => {
    Object.assign(view.current, { angle, paused })
    view.current.draw?.()
  }, [angle, paused])

  useEffect(() => {
    const element = canvas.current
    let scene, frame, resize, visibility
    let disposed = false
    let visible = false
    let elapsed = 0
    let last = 0

    function draw(now = performance.now()) {
      cancelAnimationFrame(frame)
      if (!visible || !scene) return
      const { paused, angle } = view.current
      if (paused || now - last >= 1000 / 32) {
        if (!paused) elapsed += Math.min((now - last) / 1000, .064)
        scene.render(angle, elapsed)
        last = now
      }
      if (!paused) frame = requestAnimationFrame(draw)
    }

    function stop() {
      disposed = true
      cancelAnimationFrame(frame)
      visibility?.disconnect()
      resize?.disconnect()
      scene?.dispose()
      scene = null
      delete view.current.draw
    }

    function lost() {
      stop()
      setReady(false)
    }

    async function init() {
      try {
        const { createScene } = await import('./scene')
        if (disposed) return
        scene = createScene(element)
        view.current.draw = draw
        scene.resize()
        scene.render(0, 0)
        setReady(true)
        resize = new ResizeObserver(() => {
          scene.resize()
          draw()
        })
        resize.observe(element)
        visibility = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting
          draw()
        })
        visibility.observe(element)
      } catch {
        // Keep the pre-rendered view when WebGL or the async module is unavailable.
        lost()
      }
    }
    if (window.WebGL2RenderingContext) init()
    element.addEventListener('webglcontextlost', lost)
    return () => {
      element.removeEventListener('webglcontextlost', lost)
      stop()
    }
  }, [])

  function turn(degrees) {
    setAngle(((Math.round(degrees) % 360) + 360) % 360)
  }

  return (
    <figure className="island">
      
      {ready && (
        <figcaption>
          {angle === 0 ? (
            <span><Rotate3D size={17} /> Drag to rotate</span>
          ) : (
            <button onClick={() => turn(0)}><RotateCcw size={15} /> Reset view</button>
          )}
          <button onClick={() => setPaused(!paused)} aria-label={paused ? 'Play animation' : 'Pause animation'}>
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </button>
        </figcaption>
      )}
    </figure>
  )
}
