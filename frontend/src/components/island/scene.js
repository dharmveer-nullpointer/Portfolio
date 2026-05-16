import {
  CanvasTexture, Color, DirectionalLight, DoubleSide, HemisphereLight, Mesh,
  MeshBasicMaterial, OrthographicCamera, PCFShadowMap, PlaneGeometry, PointLight,
  Scene, Sprite, SpriteMaterial, SRGBColorSpace, WebGLRenderer,
} from 'three'
import { buildIsland } from './model'

function texture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'))
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return map
}

function terminal() {
  const map = texture(512, 384, ctx => {
    const glass = ctx.createRadialGradient(250, 195, 12, 250, 195, 300)
    glass.addColorStop(0, '#125457')
    glass.addColorStop(.68, '#103742')
    glass.addColorStop(1, '#090f26')
    ctx.fillStyle = glass
    ctx.fillRect(0, 0, 512, 384)
    ctx.fillStyle = '#85ffdd'
    ctx.shadowColor = '#1effc7'
    ctx.shadowBlur = 24
    for (let i = 0; i < 9; i++) ctx.fillRect(119 + Math.min(i, 8 - i) * 18, 113 + i * 18, 43, 18)
    ctx.fillRect(259, 241, 126, 34)
    ctx.shadowBlur = 0
    ctx.fillStyle = '#0c1e3238'
    for (let i = 0; i < 384; i += 6) ctx.fillRect(0, i, 512, 2)
  })
  const screen = new Mesh(new PlaneGeometry(2.41, 1.747), new MeshBasicMaterial({ map }))
  screen.position.set(-.32, 2.015, .805)
  return screen
}

export function createScene(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  // The light and island stay fixed. Only the camera and loose petals move.
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = new Scene()
  const camera = new OrthographicCamera(-4.95, 4.95, 4.95, -4.95, .1, 60)
  const key = new DirectionalLight(0xffe7d8, 2.38)
  key.position.set(-4, 8, 5)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 6, bottom: -5, near: 1, far: 22 })
  key.shadow.bias = -.0004
  key.shadow.normalBias = .017
  key.shadow.radius = 2
  const rim = new DirectionalLight(0xc3a8ff, 2.8)
  rim.position.set(4, 3, -5)
  const lantern = new PointLight(0xff903a, 3, 3)
  lantern.position.set(2.35, 1.64, -.33)
  const monitor = new PointLight(0x34ffd1, 1.35, 2.5)
  monitor.position.set(-.32, 1.55, 1.22)
  scene.add(buildIsland(), terminal(), key, rim, lantern, monitor, new HemisphereLight(0xd1c8ff, 0x8955ff, 1.49))

  const glow = texture(64, 64, ctx => {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    gradient.addColorStop(0, '#fff')
    gradient.addColorStop(.24, '#ffffff7a')
    gradient.addColorStop(1, '#ffffff00')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 64, 64)
  })
  const halo = new Sprite(new SpriteMaterial({ map: glow, color: 0xffab59, depthWrite: false, opacity: .65 }))
  halo.position.copy(lantern.position)
  halo.position.z += .24
  halo.scale.setScalar(1.3)
  scene.add(halo)

  const petal = new PlaneGeometry(.122, .085)
  const petals = Array.from({ length: 24 }, (_, i) => {
    const color = new Color(i % 2 ? '#ffabd8' : '#ff82ba')
    const mesh = new Mesh(petal, new MeshBasicMaterial({ color, side: DoubleSide }))
    scene.add(mesh)
    return mesh
  })
  function render(angle, time) {
    const yaw = (angle + 26) * Math.PI / 180
    const center = .95 + Math.sin(time * 1.28) * .068
    camera.position.set(16 * Math.sin(yaw), center + 6.5, 16 * Math.cos(yaw))
    camera.lookAt(0, center, 0)
    petals.forEach((mesh, i) => {
      const phase = (time * .135 + i * .618) % 1
      const x = 2.64 + 1.37 * Math.sin(i * 43) - phase * (i % 2 ? 4 : -1.1)
      const z = Math.cos(i * 7) * 2.16 + phase * 1.2
      mesh.position.set(x + .36 * Math.sin(phase * 9 + i), 3.64 - phase * 6.2, z)
      mesh.rotation.set(time + i, i + phase * 5, phase * 9)
      mesh.scale.setScalar(Math.min(1, phase * 9, (1 - phase) * 7))
    })
    renderer.render(scene, camera)
  }
  return {
    render,
    resize() {
      const pixels = Math.min(1440, Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio, 2)))
      renderer.setSize(pixels, pixels, false)
    },
    dispose() {
      scene.traverse(object => {
        object.geometry?.dispose()
        object.material?.map?.dispose()
        object.material?.dispose()
        object.shadow?.dispose()
      })
      renderer.dispose()
    },
  }
}
