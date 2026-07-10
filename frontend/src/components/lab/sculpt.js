// A few surfaces of revolution and tapered curves for the workstation figure.
// Positive Z faces forward. Each profile row gives height, radii and center depth.
import {
  BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute,
  TubeGeometry, Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function surface(cols, rows, sample) {
  const positions = [], colors = [], uv = [], indices = []
  const color = new Color()
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const u = i / cols, v = j / rows
      color.set(0xffffff)
      positions.push(...sample(u, v, color))
      colors.push(color.r, color.g, color.b)
      uv.push(u,v)
      if (i && j) {
        const d = j * (cols + 1) + i, b = d - cols - 1
        indices.push(b-1, b, d, b-1, d, d-1)
      }
    }
  }
  const geo = new BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position', new Float32BufferAttribute(positions,3))
  geo.setAttribute('color', new Float32BufferAttribute(colors,3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv,2))
  geo.computeVertexNormals()
  return geo
}