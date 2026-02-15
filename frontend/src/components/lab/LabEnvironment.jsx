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