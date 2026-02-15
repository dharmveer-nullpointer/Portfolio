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