import {
  BoxGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, TubeGeometry, Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Bake the blocks into two batches so the whole island needs only two draw calls.
export function buildIsland() {
  let seed = 84
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const pick = (list) => list[Math.floor(random() * list.length)]
  const solid = []
  const lit = []
  function paint(geometry, hex, light = false) {
    const color = new Color(hex)
    const rgb = new Float32Array(geometry.attributes.position.count * 3)
    for (let i = 0; i < rgb.length; i += 3) color.toArray(rgb, i)
    geometry.setAttribute('color', new Float32BufferAttribute(rgb, 3))
    geometry.deleteAttribute('uv')
    const batch = light ? lit : solid
    batch.push(geometry.index ? geometry.toNonIndexed() : geometry)
  }
  function block(x, y, z, w, h, d, color, bevel = 0, light = false) {
    const box = bevel ? new RoundedBoxGeometry(w, h, d, 1, bevel) : new BoxGeometry(w, h, d)
    paint(box.translate(x, y, z), color, light)
  }
  function cable(points, radius, color) {
    const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p)))
    paint(new TubeGeometry(curve, 36, radius, 6, false), color)
  }

  // Basalt columns, turf, and hanging vines.
  const stone = ['#363153', '#2e2c48', '#494369', '#42395a', '#5a4a78', '#292543']
  const turf = ['#65ba89', '#60ab77', '#80c486', '#4d977e', '#59a579']
  const leaves = ['#459673', '#73cc79', '#2e806e', '#4faf66', '#9acf70']
  for (let u = -6; u <= 6; u++) {
    for (let v = -5; v <= 5; v++) {
      const r = Math.hypot(u / 6.7, v / 5.65)
      if (r > .94 + random() * .14) continue
      const x = u * .55, z = v * .55
      const depth = 2.72 - r * 2.15 + random() * .72
      const top = r < .8 ? 0 : random() * .22 - .13
      block(x, -depth / 2 - .1, z, .551, depth, .551, pick(stone))
      block(x, top - .18, z, .555, .36, .555, pick(turf))
      if (r < .76) continue
      for (let n = 0; n < 4; n++) {
        const size = .08 + random() * .18
        block(x + random() * .5 - .25, top, z + random() * .5 - .25, size, random() * .17, size, pick(turf))
      }
      if (random() < .62) {
        // Tufts with wildflowers.
        const h = .14 + random() * .25
        block(x, top + h / 2, z, .066, h, .07, pick(leaves))
        block(x - .09, top + h / 3, z, .09, h * .72, .09, pick(leaves))
        block(x + .1, top + h / 3, z + .04, .08, h * .86, .085, pick(leaves))
        if (random() > .36) block(x, top + h, z, .13, .12, .13, pick(['#ffb2da', '#fff0b5', '#ff79bc']), 0, true)
      }
      if (r < .88) continue
      const dx = Math.sign(u) * (Math.abs(u) > 3 ? .28 : .06)
      const dz = Math.sign(v) * (Math.abs(v) > 2 ? .28 : .06)
      block(x + dx, -.38, z + dz, .25, .26 + random() * .4, .25, pick(stone))
      if (random() < .48) {
        const count = 3 + Math.floor(random() * 9)
        for (let i = 0; i < count; i++) {
          block(x + dx + (i % 2) * .09, top - .15 * i, z + dz, .18, .22, .18, pick(leaves))
        }
      }
    }
  }
  // Small, detached rock fragments.
  for (const [x, y, z, size] of [
    [-3.8, -1.46, 1.48, .35], [-3.15, -1.97, 1.22, .18], [-2.58, -2.11, .96, .33],
    [4.2, -.84, -.62, .33], [3.55, -1.61, -.59, .17], [3.04, -1.74, .2, .34],
    [1.4, -2.4, 1.45, .25], [-1.6, -2.55, .4, .17], [-3.9, .9, .55, .15],
  ]) block(x, y, z, size, size * 1.2, size, pick(stone))

  // A small satellite island.
  block(-4.05, 1.95, 1.06, .49, .48, .51, '#66538c')
  block(-4.05, 2.22, 1.06, .5, .17, .52, '#68c58d')
  block(-4.13, 2.4, 1.13, .09, .21, .09, '#71c87c')
  block(-4.13, 2.54, 1.13, .126, .1, .127, '#ff9dbd', 0, true)
  block(-4.37, 1.57, .91, .15, .17, .15, '#735a9a')

  // Cherry tree. Separate branch clusters keep the silhouette legible as it turns.
  const wood = '#62364b'
  block(2.34, .46, -1.28, .62, .92, .67, wood)
  block(2.53, 1.03, -1.22, .51, .9, .56, wood)
  block(2.35, 1.72, -1.26, .46, .86, .5, wood)
  block(2.06, 2.42, -1.32, .43, .75, .45, wood)
  block(1.63, 2.88, -1.38, 1.2, .33, .39, wood)
  block(1.2, 3.3, -1.37, .33, .75, .33, wood)
  block(2.84, 1.94, -1.25, .72, .32, .37, wood)
  block(3.12, 2.34, -1.26, .31, .61, .33, wood)
  block(2.33, 2.54, -.81, .32, .32, 1.13, wood)
  block(2.34, 2.84, -.42, .32, .47, .32, wood)
  block(2.07, 3.45, -1.43, .35, 1.2, .35, wood)
  const pink = ['#c9498d', '#ec6099', '#ff85af', '#ffadca', '#ffcfdf']
  function blossom(cx, cy, cz, radius) {
    const step = .316
    for (let i = -3; i <= 3; i++) {
      for (let j = -3; j <= 3; j++) {
        const r = Math.hypot(i, j) * step / radius
        if (r > .88 + .29 * random()) continue
        const layers = Math.round(1 + (1 - r) * 3.3 + random())
        for (let k = 0; k < layers; k++) {
          const y = cy + (k - (layers - 1) / 2) * step
          const tone = Math.min(4, Math.floor(k * 2.5 / layers + random() * 2.4))
          block(cx + i * step, y, cz + j * step, .319, .319, .319, pink[tone])
        }
        if (random() < .22) {
          block(cx + i * step, cy - layers * .16 - .12, cz + j * step, .17, .2, .17, pick(pink))
        }
      }
    }
  }
  blossom(1.13, 3.65, -1.5, .93)
  blossom(2.14, 4.12, -1.3, 1.16)
  blossom(3.1, 3.43, -1.48, .96)
  blossom(2.45, 3.23, -.38, .8)
  blossom(3.36, 2.88, -.96, .64)

  // A pendant lantern in the lower branches.
  block(2.35, 2.16, -.33, .035, .62, .035, '#4a2943')
  block(2.35, 1.64, -.33, .34, .42, .34, '#ffe19a', .04, true)
  for (const y of [1.42, 1.86]) block(2.35, y, -.33, .38, .08, .38, '#91423e')

  // Server rack and patch cables.
  block(-2.64, 1.17, -.12, 1.24, 2.34, 1.48, '#46405f', .075)
  block(-2.64, 1.17, .64, 1.14, 2.18, .08, '#191934')
  for (let i = 0; i < 6; i++) {
    const y = .32 + i * .34
    block(-2.64, y, .71, 1.05, .268, .14, '#433f63', .022)
    for (let j = 0; j < 4; j++) block(-3.03 + j * .077, y, .787, .042, .126, .02, '#12132e')
    for (let j = 0; j < 3; j++) {
      const color = pick(['#54ffcc', '#59fddb', '#ffb447', '#54496e'])
      block(-2.49 + j * .12, y, .79, .069, .068, .024, color, 0, true)
    }
  }
  for (let i = 0; i < 8; i++) block(-2.64, 2.34, -.6 + i * .11, .77, .012, .052, '#211e3c')
  cable([[-2.5, .31, .8], [-2.5, .24, 1.2], [-2.17, .1, 1.46], [-1.87, .1, 1.2], [-1.87, .29, .62]], .05, '#eda05c')
  cable([[-3, .31, .8], [-3, .16, 1.24], [-2.26, .08, 1.75], [-1.8, .08, 1.4], [-1.64, .28, .65]], .042, '#282335')

  // CRT, recessed glass, ventilation slots and disk drive.
  const caseColor = '#ece2ef', trim = '#aea4c2', shadow = '#534b70'
  block(-.32, .29, -.39, 3.15, .53, 2.12, trim, .055)
  block(-.32, .3, .67, 3.15, .48, .14, caseColor, .03)
  block(-.32, .6, -.42, 2.2, .2, 1.45, shadow, .07)
  block(-.32, 1.88, -.75, 2.75, 2.33, 1.9, trim, .16)
  block(-.32, 1.93, .25, 3.11, 2.56, .81, caseColor, .135)
  block(-.32, 2.015, .635, 2.75, 2.05, .13, trim, .063)
  block(-.32, 2.015, .699, 2.62, 1.94, .12, '#403b58', .06)
  block(-.32, 2.015, .754, 2.5, 1.83, .1, '#10142a', .05)
  for (let i = 0; i < 9; i++) {
    block(-1.61 + i * .075, .855, .661, .039, .148, .017, shadow)
    block(-1.61 + i * .075, .289, .746, .039, .2, .018, shadow)
    block(1.057, 2.45, -1.385 + i * .107, .024, .72, .05, shadow)
    block(-.32, 3.053, -1.4 + i * .11, 1.72, .02, .05, shadow)
  }
  block(.35, .32, .751, 1.27, .079, .036, shadow)
  block(.8, .197, .753, .24, .075, .05, trim)
  block(.86, .858, .676, .22, .139, .082, '#9983ba', .023)
  block(.607, .858, .676, .104, .06, .022, '#5bffca', 0, true)

  // Keyboard and mouse.
  cable([[-.47, .17, 1.3], [-.55, .15, .97], [-.88, .11, .94], [-.87, .18, .59]], .035, shadow)
  cable([[1.44, .13, 1.42], [1.62, .1, .97], [1.42, .079, .51], [1.27, .26, .29]], .031, shadow)
  block(-.31, .12, 1.78, 2.65, .19, 1.02, caseColor, .05)
  block(-.31, .221, 1.78, 2.48, .035, .88, shadow)
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 12; i++) {
      if (row === 3 && i > 2 && i < 9) continue
      const key = i === 0 && !row ? '#fa7d9d' : i === 11 || row === 3 ? '#ad8bdd' : '#e2dfef'
      block(-1.42 + i * .202, .27, 1.46 + row * .213, .176, .13, .173, key, .02)
    }
  }
  block(-.309, .27, 2.1, 1.18, .136, .176, '#d2b9fa', .024)
  block(1.46, .134, 1.64, .416, .25, .62, caseColor, .096)
  block(1.46, .26, 1.526, .051, .046, .144, shadow)

  // The resident cat.
  const fur = '#282138'
  block(2.3, .33, .83, .7, .66, .76, fur, .05)
  block(2.3, .85, 1, .82, .59, .62, fur, .035)
  for (const x of [2.027, 2.573]) {
    block(x, 1.23, .98, .24, .23, .25, fur)
    block(x, 1.194, 1.112, .11, .13, .023, '#f491b4')
    block(x, .127, 1.238, .237, .22, .27, fur)
    block(2.3 + (x - 2.3) * .72, .858, 1.319, .076, .125, .02, '#ffed93', 0, true)
  }
  block(2.3, .735, 1.32, .083, .045, .02, '#ffabbd')
  block(2.3, .524, 1.176, .695, .075, .039, '#dc4b79')
  block(2.86, .219, .77, .56, .155, .155, fur)
  block(3.064, .386, .77, .15, .36, .155, fur)
  block(3.138, .596, .77, .296, .152, .155, fur)

  const island = new Mesh(mergeGeometries(solid), new MeshStandardMaterial({ vertexColors: true, roughness: .78 }))
  island.castShadow = island.receiveShadow = true
  island.add(new Mesh(mergeGeometries(lit), new MeshBasicMaterial({ vertexColors: true })))
  return island
}
