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