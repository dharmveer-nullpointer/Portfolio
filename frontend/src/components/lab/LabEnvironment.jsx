import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { LAB_NODES } from '../../data/labNodes';

// Ordered pipeline connections matching Stage 0 (Clients) -> Stage 8
const CONNECTIONS = [
  ['client-nodes', 'network-hub'],
  ['network-hub', 'load-balancer'],
  ['load-balancer', 'api-gateway'],
  ['api-gateway', 'security-auth'],
  ['api-gateway', 'server-racks'],
  ['server-racks', 'cache-server'],
  ['server-racks', 'database-cluster'],
  ['cache-server', 'database-cluster'],
  ['server-racks', 'monitoring-terminal'],
  ['database-cluster', 'monitoring-terminal'],
];

function DataPulse({ start, end, speed = 0.42, offset = 0 }) {
  const meshRef = useRef(null);
  const startVec = useMemo(() => new THREE.Vector3(start[0], 0.16, start[2]), [start]);
  const endVec = useMemo(() => new THREE.Vector3(end[0], 0.16, end[2]), [end]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = (clock.getElapsedTime() * speed + offset) % 1;
    meshRef.current.position.lerpVectors(startVec, endVec, t);
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.09, 10, 10]} />
      <meshBasicMaterial color="#0F172A" />
    </mesh>
  );
}

/* ── Interactive Active Request Packet (Request -> Process -> Response) ── */
function ActiveRequestPacket({ flow, nodeMap, onStepUpdate, onComplete }) {
  const meshRef = useRef(null);
  const progressRef = useRef(0);
  const lastStepRef = useRef('');

  const pathSequence = useMemo(() => {
    if (!flow) return [];
    const forward = flow.hops;
    const backward = [...flow.hops].slice(0, -1).reverse();
    return [
      ...forward.map((id, idx) => ({
        id,
        phase: idx === forward.length - 1 ? 'processing' : 'request',
      })),
      ...backward.map((id) => ({ id, phase: 'response' })),
    ];
  }, [flow]);

  useFrame((_, delta) => {
    if (!meshRef.current || pathSequence.length < 2) return;

    const totalSegments = pathSequence.length - 1;
    progressRef.current += delta * 1.15;

    if (progressRef.current >= totalSegments) {
      progressRef.current = 0;
      if (onComplete) onComplete();
      return;
    }

    const segIndex = Math.floor(progressRef.current);
    const segT = progressRef.current - segIndex;

    const fromStep = pathSequence[segIndex];
    const toStep = pathSequence[segIndex + 1];
    const fromNode = nodeMap.get(fromStep.id);
    const toNode = nodeMap.get(toStep.id);
    if (!fromNode || !toNode) return;

    const x = THREE.MathUtils.lerp(fromNode.position[0], toNode.position[0], segT);
    const z = THREE.MathUtils.lerp(fromNode.position[2], toNode.position[2], segT);
    meshRef.current.position.set(x, 0.42, z);

    const activePhase = toStep.phase;
    const color = activePhase === 'response' ? '#059669' : '#D94E28';
    meshRef.current.material.color.set(color);

    const stepKey = `${toStep.id}:${activePhase}`;
    if (lastStepRef.current !== stepKey) {
      lastStepRef.current = stepKey;
      if (onStepUpdate) onStepUpdate(toStep.id, activePhase);
    }
  });

  if (!flow) return null;

  return (
    <mesh ref={meshRef} position={[0, 0.42, 11.4]}>
      <sphereGeometry args={[0.24, 16, 16]} />
      <meshBasicMaterial color="#D94E28" />
    </mesh>
  );
}

const LabEnvironment = ({ activeFlow, onFlowStep, onFlowComplete }) => {
  const nodeMap = useMemo(() => {
    const map = new Map();
    LAB_NODES.forEach((n) => map.set(n.id, n));
    return map;
  }, []);

  const links = useMemo(() => {
    return CONNECTIONS.map(([fromId, toId], idx) => {
      const from = nodeMap.get(fromId);
      const to = nodeMap.get(toId);
      if (!from || !to) return null;
      return {
        id: `${fromId}-${toId}`,
        points: [
          [from.position[0], 0.14, from.position[2]],
          [to.position[0], 0.14, to.position[2]],
        ],
        start: from.position,
        end: to.position,
        offset: idx * 0.14,
      };
    }).filter(Boolean);
  }, [nodeMap]);

  return (
    <group>
      {/* Outer Ash Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#D8D8D8" roughness={0.95} metalness={0.05} />
      </mesh>

      {/* Raised Data-Center Floor Deck (extended for Clients -> DB) */}
      <mesh position={[0, -0.03, 1.5]}>
        <boxGeometry args={[15.5, 0.06, 25.0]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.85} metalness={0.15} />
      </mesh>
      <mesh position={[0, -0.035, 1.5]}>
        <boxGeometry args={[15.8, 0.05, 25.3]} />
        <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.4} />
      </mesh>

      {/* Raised-Floor Tile Grid */}
      <gridHelper args={[15.5, 16, '#64748B', '#94A3B8']} position={[0, 0.002, 1.5]} />

      {/* Recessed Floor Cable Raceways */}
      <mesh position={[0, 0.004, 1.6]}>
        <boxGeometry args={[0.55, 0.01, 20.0]} />
        <meshStandardMaterial color="#1E293B" roughness={0.7} metalness={0.3} />
      </mesh>
      <mesh position={[2.3, 0.004, 0]}>
        <boxGeometry args={[4.6, 0.01, 0.45]} />
        <meshStandardMaterial color="#1E293B" roughness={0.7} metalness={0.3} />
      </mesh>
      <mesh position={[-2.3, 0.004, -4.0]}>
        <boxGeometry args={[4.6, 0.01, 0.45]} />
        <meshStandardMaterial color="#1E293B" roughness={0.7} metalness={0.3} />
      </mesh>

      {/* Station Floor Mounting Pads */}
      {LAB_NODES.map((node) => (
        <mesh key={node.id} position={[node.position[0], 0.006, node.position[2]]}>
          <boxGeometry args={[2.8, 0.012, 2.8]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.75} metalness={0.25} />
        </mesh>
      ))}

      {/* Darkened High-Contrast Connection Bus Lines & Ambient Pulses */}
      {links.map((link) => (
        <group key={link.id}>
          <Line
            points={link.points}
            color="#0F172A"
            lineWidth={2.5}
            transparent
            opacity={0.9}
          />
          <DataPulse
            start={link.start}
            end={link.end}
            offset={link.offset}
          />
        </group>
      ))}

      {/* Active Simulated Request Packet */}
      <ActiveRequestPacket
        key={activeFlow ? `${activeFlow.id}-${activeFlow.nonce}` : 'idle'}
        flow={activeFlow}
        nodeMap={nodeMap}
        onStepUpdate={onFlowStep}
        onComplete={onFlowComplete}
      />
    </group>
  );
};

export default LabEnvironment;
