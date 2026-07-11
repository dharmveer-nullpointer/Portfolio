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

export function profile(rows, sculpt, segments = 44, rings = 36) {
  // Interpolate each dimension along the same profile so features stay aligned.
  const sections = rows.map(([, ...r]) => new Vector3(...r))
  const curve = new CatmullRomCurve3(sections, false, 'catmullrom')
  return surface(segments, rings, (u, v, color) => {
    const t = v * (rows.length - 1)
    const i = Math.min(Math.floor(t), rows.length - 2)
    const y = rows[i][0] + (rows[i+1][0] - rows[i][0]) * (t - i)
    const {x:w,y:d,z:center} = curve.getPoint(v)
    const a = (u - .5) * Math.PI * 2
    const point = [Math.sin(a) * w, y, Math.cos(a) * d + center]
    return sculpt ? sculpt(point, a, color) : point
  })
}