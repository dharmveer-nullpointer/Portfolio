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