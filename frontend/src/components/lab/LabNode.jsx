import { useState } from 'react'
import { RoundedBox, useCursor } from '@react-three/drei'

export default function LabNode({ node, active, onSelect, children }) {
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)
  const highlight = hovered || active
  const color = active ? '#79ffd6' : node.color
  return (
    <group position={node.position} scale={.93}>
      <group
        onClick={e => {
          e.stopPropagation()
          if (e.delta < 5) onSelect(node.id)
        }}
        onPointerOver={e => { e.stopPropagation(); setHovered(true) }}
        onPointerOut={() => setHovered(false)}
      >
        <RoundedBox args={[3.28,.26,2.9]} radius={.12} smoothness={1} position={[0,-.28,0]}>
          <meshStandardMaterial color="#201b38" />
        </RoundedBox>
        <RoundedBox args={[3.17,.1,2.79]} radius={.045} smoothness={1} position={[0,-.16,0]}>
          <meshBasicMaterial color={color} transparent opacity={highlight ? .98 : .45} />
        </RoundedBox>
        <RoundedBox args={[3.22,.18,2.84]} radius={.085} smoothness={1} position={[0,-.08,0]}>
          <meshStandardMaterial color={highlight ? '#635989' : '#403964'} />
        </RoundedBox>
        {children(highlight)}
      </group>
    </group>
  )
}
