import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Matrix4, Vector3 } from 'three'
import { LAB_NODES, STATIONS } from '../../data/labNodes'
import LabNode from './LabNode'
import LabEnvironment from './LabEnvironment'
import Workstation from './Workstation'
import {
  ServerRackModel, ApiGatewayModel, DatabaseClusterModel, CacheServerModel,
  LoadBalancerModel, NetworkHubModel, MonitoringTerminalModel, SecurityAuthModel,
} from './LabStations'

const models = {
  'server-racks': ServerRackModel, 'api-gateway': ApiGatewayModel,
  'database-cluster': DatabaseClusterModel, 'cache-server': CacheServerModel,
  'load-balancer': LoadBalancerModel, 'network-hub': NetworkHubModel,
  'monitoring-terminal': MonitoringTerminalModel, 'security-auth': SecurityAuthModel,
}

function CameraRig({ desk, greeting, selected, reset, onFailure }) {
  const { camera, size, gl } = useThree()
  const controls = useRef(null)
  const transition = useRef(null)
  const aspect = size.width / size.height

  useEffect(() => {
    const canvas = gl.domElement
    canvas.addEventListener('webglcontextlost', onFailure)
    return () => canvas.removeEventListener('webglcontextlost', onFailure)
  }, [gl, onFailure])

  useEffect(() => {
    const center = new Vector3()
    const eye = new Vector3()
    if (desk) {
      center.set(greeting ? -.024 : 0, greeting ? 1.126 : .76, greeting ? .65 : .08)
      if (greeting) eye.set(.76, .264, 1.618)
      else eye.set(2.93, 1.27, 2.42)
      eye.multiplyScalar(Math.max(1, (greeting ? 1.04 : 1.23) / aspect))
    } else if (selected) {
      const node = STATIONS[selected]
      center.set(node.position[0], 1.06, node.position[2])
      eye.set(...node.cameraOffset).multiplyScalar(Math.max(1, 1.06 / aspect))
    } else {
      center.set(0, .5, .94)
      eye.set(2.1, 20, 16.1).setLength(Math.max(25.8, 32.5 / aspect))
    }
    eye.add(center)
    if (!transition.current || transition.current.desk !== desk || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      camera.position.copy(eye)
      controls.current.target.copy(center)
    }
    transition.current = { eye, center, desk, active:true }
  }, [aspect, camera, desk, greeting, selected, reset])

  useFrame((_, delta) => {
    const t = transition.current
    if (!t?.active || !controls.current) return
    const alpha = 1 - Math.exp(-6 * delta)
    camera.position.lerp(t.eye, alpha)
    controls.current.target.lerp(t.center, alpha)
    if (camera.position.distanceTo(t.eye) < .005) t.active = false
    controls.current.update()
  })
  return <OrbitControls ref={controls} minDistance={desk ? .8 : 2.3} maxDistance={desk ? 7 : 72}
    maxPolarAngle={Math.PI * .49} dampingFactor={.1}
    onStart={() => { if (transition.current) transition.current.active = false }} />
}

// Keep DOM labels in the same React tree as the canvas, and project their anchors
// after the camera moves. Each label stays keyboard accessible at any zoom.
function ProjectLabels({ layer }) {
  const { size } = useThree()
  const previous = useRef(null)
  const projection = new Matrix4()
  const point = new Vector3()
  useFrame(({camera}) => {
    if (!layer.current) return
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    const last = previous.current
    if (last?.element === layer.current && last.size === size && last.matrix.equals(projection)) return
    previous.current = { element: layer.current, size, matrix: projection.clone() }
    const placed = []
    for (const el of layer.current.children) {
      const [x,,z] = STATIONS[el.dataset.id].position
      point.set(x, -.04, z + 1.35).applyMatrix4(projection)
      const left = Math.round((1 + point.x) * size.width / 2)
      const top = Math.round((1 - point.y) * size.height / 2)
      const hidden = point.z > 1 || point.z < -1 || placed.some(p => Math.abs(p.x-left) < (size.width < 600 ? 77 : 108) && Math.abs(p.y-top) < (size.width < 600 ? 21 : 25))
      el.toggleAttribute('hidden', hidden)
      if (!hidden) {
        el.style.setProperty('transform', 'translate(' + left + 'px,' + top + 'px) translate(-50%,-50%)')
        placed.push({ x:left, y:top })
      }
    }
  })
  return null
}

function Scene(props) {
  const { run, selected, onSelect, desk, greeting, activeId } = props
  return (
    <>
      <hemisphereLight args={['#fff1ff','#ad88da', 1.49]} />
      <directionalLight position={[4,6,5]} intensity={2.15} castShadow={desk}
        shadow-mapSize={[1024,1024]} shadow-normalBias={.002} shadow-bias={-.0002} shadow-radius={3}
        shadow-camera-left={-1.85} shadow-camera-right={1.85} shadow-camera-top={1.9} shadow-camera-bottom={-1.6} color="#fff2de" />
      <directionalLight position={[-4,4,-4]} intensity={3.1} color="#bda8ff" />
      {desk ? (
        <Workstation run={run} greeting={greeting} detail pixel={props.pixel} replay={props.replay} />
      ) : (
        <>
          <LabEnvironment {...props} />
          {LAB_NODES.map(node => {
            const Model = models[node.id]
            return (
              <LabNode key={node.id} node={node}
                active={activeId === node.id || selected === node.id} onSelect={onSelect}>
                {active => Model
                  ? <Model active={active} accent={node.color} session={run.session} />
                  : <group rotation={[0,.18,0]}><Workstation run={run} /></group>}
              </LabNode>
            )
          })}
        </>
      )}
      <CameraRig {...props} />
      <ProjectLabels layer={props.layer} />
    </>
  )
}

export default function LabCanvas(props) {
  const layer = useRef(null)
  return (
    <>
      <Canvas dpr={[1, 1.65]} camera={{ position:[3,17,18], fov:34, near:.025, far:120 }}
        shadows="percentage" gl={{ antialias:true, alpha:true }} onPointerMissed={props.onClear}>
        <Scene {...props} layer={layer} />
      </Canvas>
      {!props.desk && !props.selected && props.labels && (
        <div ref={layer} className="node-labels">
          {LAB_NODES.map(node => (
            <button key={node.id} data-id={node.id} className={'node-label' + (node.id === props.activeId ? ' active' : '')}
              style={{'--node':node.color}} onClick={() => props.onSelect(node.id)}>{node.name}</button>
          ))}
        </div>
      )}
    </>
  )
}
