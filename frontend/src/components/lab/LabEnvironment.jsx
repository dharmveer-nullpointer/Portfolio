import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Grid, Line } from '@react-three/drei'
import { CONNECTIONS, STATIONS } from '../../data/labNodes'

function Packet({ from, to, progress, color }) {
  const marker = useRef()
  const a = STATIONS[from].position
  const b = STATIONS[to].position
  useFrame(() => {
    const p = progress.current
    marker.current.position.set(a[0] + (b[0] - a[0]) * p, .52, a[2] + (b[2] - a[2]) * p)
  })
  return (
    <group ref={marker}>
      <mesh><sphereGeometry args={[.135, 16, 12]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <mesh><sphereGeometry args={[.235, 16, 12]} /><meshBasicMaterial color={color} transparent opacity={.43} /></mesh>
    </group>
  )
}

export default function LabEnvironment({ run, activeId, progress }) {
  const next = run.trace.steps[run.index + 1]
  const color = next?.phase === 'response' ? '#71ffcd' : '#d3b1ff'
  return (
    <>
      <Grid position={[0,-.5,0]} args={[60,60]} cellSize={.9} sectionSize={4.5}
        cellColor="#403658" sectionColor="#53466c" cellThickness={.65} sectionThickness={.8}
        fadeDistance={32} fadeStrength={1.3} fadeFrom={0} />
      {CONNECTIONS.map(([a, b]) => {
        const hot = activeId === a && next?.id === b || activeId === b && next?.id === a
        const points = [a,b].map(id => {
          const [x,,z] = STATIONS[id].position
          return [x, hot ? .5 : -.09, z]
        })
        return (
          <group key={a+b}>
            <Line points={points} color={hot ? color : '#8472b4'} lineWidth={hot ? 3 : 1.6} />
            <Line points={points} color={hot ? color : '#7962c9'} transparent opacity={hot ? .24 : .09} lineWidth={hot ? 12 : 7} />
          </group>
        )
      })}
      {activeId && next && <Packet from={activeId} to={next.id} progress={progress} color={color} />}
    </>
  )
}
