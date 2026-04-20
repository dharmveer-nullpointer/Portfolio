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

const LabCanvas = ({
  selectedNodeId,
  onSelectNode,
  resetNonce,
  activeFlow,
  flowActiveNodeId,
  flowPhase,
  onFlowStep,
  onFlowComplete,
}) => {
  return (
    <div className="w-full h-full relative bg-background">
      <Suspense
        fallback={
          <div className="w-full h-full flex items-center justify-center text-sm font-mono text-foreground-secondary">
            Initializing 3D Engineering Lab...
          </div>
        }
      >
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: DEFAULT_CAMERA_POSITION, fov: 45, near: 0.1, far: 100 }}
          onPointerMissed={() => onSelectNode(null)}
        >
          <color attach="background" args={['#D8D8D8']} />
          <fog attach="fog" args={['#D8D8D8', 22, 56]} />

          <ambientLight intensity={0.9} />
          <hemisphereLight args={['#FFFFFF', '#ACACAC', 0.6]} />
          <directionalLight position={[10, 16, 10]} intensity={1.4} color="#FFFFFF" />
          <directionalLight position={[-10, 8, -10]} intensity={0.7} color="#E0E0E0" />
          <pointLight position={[0, 5, 0]} intensity={1.2} color="#FFFFFF" distance={22} />

          <LabEnvironment
            activeFlow={activeFlow}
            onFlowStep={onFlowStep}
            onFlowComplete={onFlowComplete}
          />

          <ContactShadows
            position={[0, 0.01, 0]}
            opacity={0.35}
            scale={32}
            blur={1.8}
            far={6}
            resolution={512}
            color="#0F172A"
          />

          {LAB_NODES.map((node) => {
            const Renderer = STATION_RENDERERS[node.id] || ApiGatewayModel;
            return (
              <LabNode
                key={node.id}
                node={node}
                isSelected={selectedNodeId === node.id || flowActiveNodeId === node.id}
                onSelect={onSelectNode}
              >
                {(active, accent) => (
                  <Renderer
                    active={active}
                    accent={accent}
                    isSending={Boolean(activeFlow)}
                    flowPhase={flowPhase}
                  />
                )}
              </LabNode>
            );
          })}

          <CameraRig selectedNodeId={selectedNodeId} resetNonce={resetNonce} />
        </Canvas>
      </Suspense>
    </div>
  );
};

export default LabCanvas;
