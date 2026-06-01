import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BackSide, Color, MathUtils, SphereGeometry, TorusGeometry } from 'three'
import { join, profile, strand } from './sculpt'
import { createFaceMap, paintFace } from './facePaint'
import { expression } from './expression'

const shadow = new Color('#b97162')
const bell = (v, width) => Math.exp(-((v / width) ** 2))
// Keep a shallow curve through the eyes, blending into a tapered chin.
const browDepth = x => .142 - 2.65*x*x - 142*x**4
const lens = { x: .065, y: -.014, z: .161, radius: .048, angle: .135 }

function faceGeometry() {
  const face = profile([
    [-.144,.001,.002,.078], [-.14,.017,.024,.079], [-.128,.045,.049,.066],
    [-.106,.077,.077,.048], [-.074,.1,.104,.03], [-.035,.118,.126,.013],
    [0,.127,.14,0], [.042,.134,.144,-.002], [.085,.136,.145,-.01],
    [.132,.113,.12,-.012], [.166,.07,.08,-.01], [.18,.002,.002,0],
  ], ([x,y,z], a, color) => {
    const side = Math.abs(x), front = Math.max(0, Math.cos(a))
    const cheeks = bell(side-.071,.04) * bell(y+.039,.027)
    const sockets = bell(side-.061,.037) * bell(y-.017,.027)
    const nose = bell(x,.011) * bell(y+.029,.032)
    const tip = bell(x,.009) * bell(y+.046,.009)
    const mouth = bell(x,.022) * bell(y+.089,.01)
    const forehead = MathUtils.smoothstep(front,.25,.58) * (1-MathUtils.smoothstep(Math.abs(y),.029,.071))
    z = MathUtils.lerp(z,browDepth(x),forehead)
    z += front * (.004 * cheeks - .003 * sockets + .006 * nose + .004 * tip + .002 * mouth)
    color.lerp(shadow, .14*sockets + .25*tip + .21*mouth + .61*Math.max(0,y*6) + .77*(1-front)**2)
    return [x,y,z]
  },96,96)
  const { position, uv } = face.attributes
  for (let i=0; i<position.count; i++) {
    const u = .5 + position.getX(i)/.32
    uv.setXY(i,u,.5 + position.getY(i)/.32)
  }
  return face
}