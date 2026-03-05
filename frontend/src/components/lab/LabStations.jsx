import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const aluminum = '#CBD5E1';
const titanium = '#64748B';
const slateBody = '#334155';
const darkBezel = '#1E293B';
const copper = '#D97706';

/* ── 0. Client Devices (Desktop Monitor + Laptop + Mobile Phone) ── */
export function ClientDevicesModel({ active }) {
  return (
    <group>
      {/* Client desk platform */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[2.6, 0.16, 1.3]} />
        <meshStandardMaterial color={aluminum} metalness={0.75} roughness={0.28} />
      </mesh>

      {/* Left: Desktop Workstation + Monitor */}
      <group position={[-0.78, 0.16, 0]}>
        {/* Mini tower */}
        <mesh position={[-0.36, 0.32, -0.1]}>
          <boxGeometry args={[0.24, 0.64, 0.55]} />
          <meshStandardMaterial color={slateBody} metalness={0.55} roughness={0.4} />
        </mesh>
        {/* Stand */}
        <mesh position={[0.1, 0.18, -0.1]}>
          <boxGeometry args={[0.08, 0.36, 0.08]} />
          <meshStandardMaterial color={titanium} metalness={0.75} roughness={0.25} />
        </mesh>
        {/* Monitor */}
        <mesh position={[0.1, 0.54, -0.05]}>
          <boxGeometry args={[0.88, 0.56, 0.05]} />
          <meshStandardMaterial color={darkBezel} metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0.1, 0.54, -0.02]}>
          <planeGeometry args={[0.8, 0.48]} />
          <meshStandardMaterial
            color="#0F172A"
            emissive="#D94E28"
            emissiveIntensity={active ? 0.85 : 0.4}
          />
        </mesh>
      </group>

      {/* Center: Silver Laptop */}
      <group position={[0.22, 0.16, 0.12]}>
        <mesh position={[0, 0.03, 0.12]}>
          <boxGeometry args={[0.68, 0.04, 0.46]} />
          <meshStandardMaterial color={aluminum} metalness={0.8} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.25, -0.1]} rotation={[-0.22, 0, 0]}>
          <boxGeometry args={[0.68, 0.44, 0.03]} />
          <meshStandardMaterial color={darkBezel} metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.25, -0.08]} rotation={[-0.22, 0, 0]}>
          <planeGeometry args={[0.62, 0.38]} />
          <meshStandardMaterial
            color="#0F172A"
            emissive="#0284C7"
            emissiveIntensity={active ? 0.85 : 0.4}
          />
        </mesh>
      </group>

      {/* Right: Smartphone on Dock */}
      <group position={[0.92, 0.16, 0.15]}>
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.28, 0.08, 0.28]} />
          <meshStandardMaterial color={titanium} metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.26, -0.02]} rotation={[-0.2, 0, 0]}>
          <boxGeometry args={[0.22, 0.42, 0.03]} />
          <meshStandardMaterial color={darkBezel} metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.26, 0]} rotation={[-0.2, 0, 0]}>
          <planeGeometry args={[0.19, 0.36]} />
          <meshStandardMaterial
            color="#0F172A"
            emissive="#10B981"
            emissiveIntensity={active ? 0.9 : 0.45}
          />
        </mesh>
      </group>
    </group>
  );
}

/* ── 1. Server Racks (Brushed Aluminum 42U Cabinets + Copper Cable Bridge) ── */
export function ServerRackModel({ active, accent }) {
  const ledGroupRef = useRef(null);

  useFrame(({ clock }) => {
    if (!ledGroupRef.current) return;
    const t = clock.getElapsedTime();
    ledGroupRef.current.children.forEach((child, idx) => {
      if (child.material) {
        const pulse = 0.6 + 0.4 * Math.sin(t * (2.5 + (idx % 3)) + idx * 1.7);
        child.material.emissiveIntensity = (active ? 1.8 : 0.9) * pulse;
      }
    });
  });

  return (
    <group>
      {/* Raised industrial floor plinth */}
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[2.55, 0.12, 1.35]} />
        <meshStandardMaterial color={titanium} metalness={0.7} roughness={0.35} />
      </mesh>

      {/* Overhead cable tray & copper trunk */}
      <mesh position={[0, 2.52, -0.15]}>
        <boxGeometry args={[2.35, 0.08, 0.45]} />
        <meshStandardMaterial color={aluminum} metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, 2.57, -0.15]}>
        <boxGeometry args={[2.2, 0.03, 0.14]} />
        <meshStandardMaterial color={copper} metalness={0.85} roughness={0.22} />
      </mesh>

      <group ref={ledGroupRef}>
        {[-0.68, 0.68].map((xOffset, rackIdx) => (
          <group key={xOffset} position={[xOffset, 1.32, 0]}>
            {/* Brushed aluminum cabinet frame */}
            <mesh>
              <boxGeometry args={[1.0, 2.4, 1.05]} />
              <meshStandardMaterial color={slateBody} metalness={0.55} roughness={0.4} />
            </mesh>

            {/* Top & bottom aluminum caps */}
            <mesh position={[0, 1.22, 0]}>
              <boxGeometry args={[1.06, 0.06, 1.1]} />
              <meshStandardMaterial color={aluminum} metalness={0.8} roughness={0.25} />
            </mesh>
            <mesh position={[0, -1.18, 0]}>
              <boxGeometry args={[1.06, 0.06, 1.1]} />
              <meshStandardMaterial color={aluminum} metalness={0.8} roughness={0.25} />
            </mesh>

            {/* 4 Corner brushed-steel vertical rails */}
            {[
              [-0.49, 0.51],
              [0.49, 0.51],
              [-0.49, -0.51],
              [0.49, -0.51],
            ].map(([rx, rz], rIdx) => (
              <mesh key={rIdx} position={[rx, 0, rz]}>
                <boxGeometry args={[0.055, 2.42, 0.055]} />
                <meshStandardMaterial color={aluminum} metalness={0.82} roughness={0.22} />
              </mesh>
            ))}

            {/* Side anodized cooling louvers */}
            {[-0.7, -0.35, 0, 0.35, 0.7].map((sy) => (
              <mesh key={sy} position={[rackIdx === 0 ? -0.51 : 0.51, sy, 0]}>
                <boxGeometry args={[0.02, 0.16, 0.72]} />
                <meshStandardMaterial color={titanium} metalness={0.65} roughness={0.35} />
              </mesh>
            ))}

            {/* Top silver network patch switch */}
            <mesh position={[0, 1.04, 0.53]}>
              <boxGeometry args={[0.88, 0.12, 0.04]} />
              <meshStandardMaterial color={aluminum} metalness={0.75} roughness={0.28} />
            </mesh>

            {/* 7 Server Blades with silver handles & multi-color LEDs */}
            {[-0.92, -0.64, -0.36, -0.08, 0.2, 0.48, 0.76].map((y, idx) => (
              <group key={y} position={[0, y, 0.53]}>
                <mesh>
                  <boxGeometry args={[0.88, 0.21, 0.04]} />
                  <meshStandardMaterial color={darkBezel} metalness={0.45} roughness={0.5} />
                </mesh>
                {/* Silver rack-mount ears */}
                <mesh position={[-0.41, 0, 0.02]}>
                  <boxGeometry args={[0.04, 0.16, 0.02]} />
                  <meshStandardMaterial color={aluminum} metalness={0.85} roughness={0.2} />
                </mesh>
                <mesh position={[0.41, 0, 0.02]}>
                  <boxGeometry args={[0.04, 0.16, 0.02]} />
                  <meshStandardMaterial color={aluminum} metalness={0.85} roughness={0.2} />
                </mesh>
                {/* Perforated drive bay */}
                <mesh position={[-0.14, 0, 0.022]}>
                  <boxGeometry args={[0.44, 0.12, 0.015]} />
                  <meshStandardMaterial color="#0F172A" metalness={0.35} roughness={0.7} />
                </mesh>
                {/* Cyan activity LED */}
                <mesh position={[0.22, 0.03, 0.025]}>
                  <boxGeometry args={[0.08, 0.03, 0.015]} />
                  <meshStandardMaterial
                    color={accent}
                    emissive={accent}
                    emissiveIntensity={active ? 1.8 : 0.85}
                  />
                </mesh>
                {/* Green/Amber status LED */}
                <mesh position={[0.33, -0.03, 0.025]}>
                  <boxGeometry args={[0.04, 0.03, 0.015]} />
                  <meshStandardMaterial
                    color={idx % 3 === 0 ? '#10B981' : '#F59E0B'}
                    emissive={idx % 3 === 0 ? '#10B981' : '#F59E0B'}
                    emissiveIntensity={1.0}
                  />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}