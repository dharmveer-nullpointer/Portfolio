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