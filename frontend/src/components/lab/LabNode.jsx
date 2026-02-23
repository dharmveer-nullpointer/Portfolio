import { useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';

const LabNode = ({ node, isSelected, onSelect, children }) => {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef(null);
  const ringRef = useRef(null);

  const active = hovered || isSelected;

  useFrame((_, delta) => {
    if (groupRef.current) {
      const targetY = active ? 0.14 : 0;
      groupRef.current.position.y += (targetY - groupRef.current.position.y) * Math.min(1, delta * 8);
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * (active ? 0.9 : 0.25);
    }
  });

  const handlePointerOver = (e) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e) => {
    e.stopPropagation();
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e) => {
    e.stopPropagation();
    onSelect(node.id);
  };

  return (
    <group position={node.position}>
      {/* Base status ring on floor */}
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 0]}
      >
        <ringGeometry args={[1.25, 1.38, 32]} />
        <meshBasicMaterial
          color={active ? '#0E0E0E' : '#8B8B8B'}
          transparent
          opacity={active ? 0.95 : 0.55}
        />
      </mesh>

      {/* Interactive 3D Station Group */}
      <group
        ref={groupRef}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        {children(active, node.accent)}
      </group>

      {/* Hover Tooltip */}
      {hovered && (
        <Html position={[0, 2.55, 0]} center distanceFactor={14} zIndexRange={[20, 0]}>
          <div className="pointer-events-none whitespace-nowrap bg-background border border-border px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-foreground">{node.name}</span>
            </div>
            <p className="text-[11px] font-mono text-foreground-secondary mt-0.5">
              {node.shortRole} · Click to inspect
            </p>
          </div>
        </Html>
      )}
    </group>
  );
};

export default LabNode;
