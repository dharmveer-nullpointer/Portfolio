import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import {
  LAB_NODES,
  DEFAULT_CAMERA_POSITION,
  DEFAULT_CAMERA_TARGET,
} from '../../data/labNodes';
import LabNode from './LabNode';
import LabEnvironment from './LabEnvironment';
import {
  ClientDevicesModel,
  ServerRackModel,
  ApiGatewayModel,
  DatabaseClusterModel,
  CacheServerModel,
  LoadBalancerModel,
  NetworkHubModel,
  MonitoringTerminalModel,
  SecurityAuthModel,
} from './LabStations';

const STATION_RENDERERS = {
  'client-nodes': ClientDevicesModel,
  'server-racks': ServerRackModel,
  'api-gateway': ApiGatewayModel,
  'database-cluster': DatabaseClusterModel,
  'cache-server': CacheServerModel,
  'load-balancer': LoadBalancerModel,
  'network-hub': NetworkHubModel,
  'monitoring-terminal': MonitoringTerminalModel,
  'security-auth': SecurityAuthModel,
};

function CameraRig({ selectedNodeId, resetNonce }) {
  const { camera } = useThree();
  const controlsRef = useRef(null);
  const animatingRef = useRef(false);
  const desiredPos = useRef(new THREE.Vector3(...DEFAULT_CAMERA_POSITION));
  const desiredTarget = useRef(new THREE.Vector3(...DEFAULT_CAMERA_TARGET));

  useEffect(() => {
    const node = LAB_NODES.find((n) => n.id === selectedNodeId);
    if (node) {
      desiredTarget.current.set(node.position[0], 1.0, node.position[2]);
      desiredPos.current.set(
        node.position[0] + node.cameraOffset[0],
        node.cameraOffset[1],
        node.position[2] + node.cameraOffset[2]
      );
      animatingRef.current = true;
    } else {
      desiredTarget.current.set(...DEFAULT_CAMERA_TARGET);
      desiredPos.current.set(...DEFAULT_CAMERA_POSITION);
      animatingRef.current = true;
    }
  }, [selectedNodeId, resetNonce]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    if (animatingRef.current) {
      const step = Math.min(1, delta * 4.5);
      camera.position.lerp(desiredPos.current, step);
      controlsRef.current.target.lerp(desiredTarget.current, step);

      if (
        camera.position.distanceTo(desiredPos.current) < 0.05 &&
        controlsRef.current.target.distanceTo(desiredTarget.current) < 0.05
      ) {
        animatingRef.current = false;
      }
    }
    controlsRef.current.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      minDistance={3.5}
      maxDistance={32}
      maxPolarAngle={Math.PI * 0.46}
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
}