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

function hairGeometry(detail) {
  const dark = ['#261f20','#2b2321','#211c1e','#302724','#221d1e']
  const locks = [
    [new SphereGeometry(1,40,28).scale(.158,.173,.15).translate(0,.041,-.032), dark[0]],
    [new SphereGeometry(1,32,20).scale(.183,.158,.084).translate(0,-.062,-.074), dark[2]],
  ]
  for (const s of [-1,1]) {
    function lock(points, width, i, depth = .82) {
      const path = points.map(([x,y,z]) => [s*x,y,z])
      locks.push([strand(path,width,.055,depth,detail ? 40 : 20),dark[i % dark.length]])
      if (!detail) return
      const ridge = path.map(([x,y,z],k) => {
        const r = width * (1 - (k/(path.length-1))**2)
        return [x+s*r*.35, y, z+r*depth*.94]
      })
      locks.push([strand(ridge,width*.044,.03,1,36),'#4b3932'])
    }

    // Shoulder-length layers, all starting at the part and curling inward at the ends.
    for (let i=0; i<16; i++) {
      const angle = i / 15 * 1.72
      const x = Math.cos(angle), z = -Math.sin(angle)
      const curl = .02*Math.cos(i*4.3+s)
      const end = -.242 + .022*Math.sin(i*2.3+s)
      const wave = .015*Math.sin(i*3.8+s)*z
      lock([
        [x*.025,.194,z*.022], [x*.102,.154,z*.129], [x*.147,.088,z*.174],
        [x*.174,.014,z*.19], [x*(.189+curl)+wave,-.049,z*(.197+curl)],
        [x*(.214-curl)-wave,-.107,z*(.2-curl)], [x*(.214+curl)+wave,-.154,z*(.202+curl)],
        [x*(.216-curl)-wave,-.194,z*(.195-curl)], [x*.18+wave,end,z*.176],
        [x*.144,end+.012,z*.155],
      ],.045,i)
    }

    // Leave an asymmetric opening over the brows, with a swept lock beside the bridge.
    for (let i=0; i<9; i++) {
      const u = i/8
      const sweep = s < 0 ? .026 : .037
      lock([
        [.012,.206,.018], [.025+u*.046,.19,.089-u*.025],
        [.016+u*.092,.152,.141-u*.043],
        [.021+u*.11,.105,.16-u*.056],
        [sweep+u*.108,.079-u*.031,.159-u*.038],
        [sweep+.014+u*.103,.06-u*.047,.161-u*.023],
        [sweep+.036+u*.087,.041-u*.053,.168-u*.018],
      ],.023+.012*u,i,.58)
    }
    if (s === -1) {
      lock([[.004,.19,.08],[-.004,.145,.15],[-.002,.1,.166],[.006,.051,.171],[.029,.021,.18]],.022,1,.63)
      lock([[.029,.153,.141],[.023,.092,.167],[.031,.057,.17],[.055,.031,.177]],.011,4)
      lock([[.003,.16,.144],[-.012,.104,.171],[-.011,.057,.178],[.006,.021,.174]],.007,2)
    } else {
      lock([[.005,.178,.102],[.017,.141,.153],[.027,.094,.163],[.044,.064,.17],[.084,.034,.172]],.015,0)
    }

    // The nearer curls run in front of the temples and tuck back over the hood.
    for (let i=0; i<13; i++) {
      const u = i/12
      const phase = i*2.4+s
      const curl = .012*Math.sin(phase)
      const x = .117+.116*u
      const depth = .131-.164*u
      const end = -.233+.026*Math.sin(phase*4)
      lock([
        [.071,.147,.097-u*.06], [.113+.027*u,.08,.128-u*.084],
        [.137+.046*u,.021,depth*.97], [.139+.074*u,-.029,depth],
        [x+curl,-.081,depth+.009], [x+.003-curl,-.123,depth+.015],
        [x-.004+curl,-.164,depth+.018], [x-curl,-.202,depth+.021],
        [x-.024,end,depth+.012], [x-.041,end+.012,depth+.024],
      ],.027+.014*u,i)
    }

    if (!detail) continue
    // Fine flyaways make the outline less uniform without adding more draw calls.
    for (let i=0; i<14; i++) {
      const phase = i*2.4+s
      const depth = .106*Math.cos(phase)
      const length = .384 + Math.cos(phase*2)*.042
      const path = Array.from({length:20}, (_,j) => {
        const t = j/19
        const bend = Math.sin(t*22 + phase) * (.01+.013*t)
        const x = .108+.12*Math.sin(t*2.28)+bend+.022*Math.sin(phase)
        return [s*x, .155-length*t, depth+t*.061+.022*Math.sin(t*10+phase)]
      })
      locks.push([strand(path,.0018+.0006*Math.sin(i),.04,1,46),dark[i%dark.length]])
    }
  }
  const hair = join(locks)
  // A broken band of reflected light across the crown follows the direction
  // of each lock, including when Ishika turns away from the monitor.
  const { position, normal, color } = hair.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i)
    const band = bell(y - .126 - .012*Math.cos(32*x) - .006*Math.sin(242*x),.012)
    const light = band * Math.max(0,normal.getZ(i))**3
    color.setXYZ(i,color.getX(i)+.05*light,color.getY(i)+.047*light,color.getZ(i)+.047*light)
  }
  return hair
}

function framesGeometry() {
  const parts = []
  const frame = '#1d1010'
  for (const s of [-1,1]) {
    parts.push([new TorusGeometry(lens.radius,.00245,10,72)
      .rotateY(s*lens.angle).translate(s*lens.x,lens.y,lens.z),frame])
    parts.push([strand([[s*.112,-.007,.155],[s*.123,-.006,.129],[s*.134,-.003,.012]],.0023),frame])
  }
  parts.push([strand([[-.018,-.008,.167],[0,-.003,.171],[.018,-.008,.167]],.0026),frame])
  return join(parts)
}

export default function IshikaHead({ greeting, moving, detail, pixel, sequence }) {
  const head = useRef(null), hair = useRef(null)
  const face = useMemo(() => faceGeometry(), [])
  const curls = useMemo(() => hairGeometry(detail), [detail])
  const glasses = useMemo(() => framesGeometry(), [])
  const map = useMemo(() => createFaceMap(), [])
  const last = useRef({})
  useEffect(() => () => map.dispose(), [map])

  useFrame((_,delta) => {
    const t = sequence.current
    const frame = Math.floor(t*24)
    const previous = last.current
    if (previous.frame !== frame || previous.pixel !== pixel || previous.greeting !== greeting) {
      const pose = expression(t, greeting)
      // The neutral holds take up much of the loop. Reuse their texture.
      if (previous.pixel !== pixel || Object.keys(pose).some(key => previous.pose?.[key] !== pose[key])) {
        paintFace(map,pose,pixel)
      }
      last.current = { frame, pixel, greeting, pose }
    }
    const { pose } = last.current

    const yaw = greeting ? .313 - .405*pose.turn + .003*pose.gaze : 0
    const tilt = greeting ? .014 + .032*Math.sin(t*1.36) + .052*pose.turn : .018*Math.sin(t*1.7)
    const pitch = greeting ? -.09 - .072*pose.turn + .022*pose.smile : .105
    const rotation = head.current.rotation
    rotation.x = moving ? MathUtils.damp(rotation.x,pitch+.018*Math.sin(t*2),9,delta) : pitch
    rotation.y = moving ? MathUtils.damp(rotation.y,yaw,15,delta) : yaw
    rotation.z = moving ? MathUtils.damp(rotation.z,tilt,8,delta) : tilt
    hair.current.rotation.z = moving ? -.013 * Math.sin(t*1.36-.7) : 0
    hair.current.rotation.y = (rotation.y - yaw)*.43
  })

  return (
    <group ref={head} position={[0,1.233,.045]}>
      <mesh geometry={face}><meshBasicMaterial map={map} vertexColors toneMapped={false} /></mesh>
      {detail && <mesh geometry={face} scale={1.019}><meshBasicMaterial color="#552d25" side={BackSide} /></mesh>}
      <mesh ref={hair} geometry={curls}>
        <meshStandardMaterial vertexColors color={pixel ? '#b8c4e0' : '#ffffff'} roughness={.83} />
      </mesh>
      <mesh geometry={glasses}><meshBasicMaterial vertexColors toneMapped={false} /></mesh>
      {!pixel && [-1,1].map(s => (
        <mesh key={s} position={[s*lens.x,lens.y,lens.z]} rotation={[0,s*lens.angle,0]}>
          <circleGeometry args={[lens.radius,56]} />
          <meshPhongMaterial color="#ffeedd" shininess={90} transparent opacity={.025} depthWrite={false}/>
        </mesh>
      ))}
    </group>
  )
}
