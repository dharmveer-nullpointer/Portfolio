import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { Color, MathUtils, SphereGeometry, Vector3 } from 'three'
import IshikaHead from './IshikaHead'
import PixelPortrait from './PixelPortrait'
import { join, profile, strand } from './sculpt'

const hoodie = '#252434'
const denim = '#363650'
const skin = '#edb493'
const up = new Vector3(0,1,0)

function neckGeometry() {
  const shade = new Color('#cb7960')
  return profile([
    [.982,.09,.084,.044], [1.01,.077,.082,.044], [1.033,.057,.065,.044],
    [1.059,.047,.052,.043], [1.086,.046,.049,.038], [1.143,.046,.049,.035],
  ], ([x,y,z],a,color) => {
    const underChin = MathUtils.smoothstep(y,1.038,1.085)
    color.set('#f5ddc8').lerp(shade,underChin)
    return [x,y,z+.011*Math.max(0,Math.cos(a))**3*(1-underChin)]
  })
}

function sweatshirt() {
  return profile([
    [.474,.146,.106,0], [.504,.183,.127,0], [.554,.18,.13,.005],
    [.572,.19,.14,.012], [.607,.189,.139,.014], [.666,.172,.127,.012],
    [.714,.17,.125,.014], [.783,.176,.13,.013], [.846,.18,.134,.014],
    [.917,.184,.143,.014], [.974,.199,.126,.014], [1.005,.175,.101,.011],
    [1.03,.131,.095,.016], [1.056,.067,.074,.02],
  ], ([x,y,z],a) => {
    const fold = .004*Math.cos(51*y + 1.8*Math.sin(3*a)) * Math.exp(-((y-.675)**2)/.014)
    const neckline = .044 * MathUtils.smoothstep(y,.975,1.056) * Math.max(0,Math.cos(a))**2
    return [x + fold*Math.sin(a), y + .008 * Math.sin(3*a+y*18) - neckline, z + .005*Math.sin(a*6+y*23) + fold*Math.cos(a)]
  },56,62)
}

function hoodieDetails() {
  const parts = []
  for (const s of [-1,1]) {
    parts.push([strand([[0,1.043,-.107],[s*.114,1.03,-.047],[s*.137,1.044,.03],[s*.075,1.014,.094],[-s*.016,.982,.142]],.039,.66),'#303042'])
    parts.push([strand([[s*.049,1.005,.137],[s*.046,.965,.15],[s*.035,.913,.16],[s*.042,.842+.019*s,.152]],.004),'#c9c2d9'])
    parts.push([strand([[s*.093,.697,.123],[s*.107,.655,.127],[s*.14,.624,.11]],.004),'#494056'])
  }
  parts.push([strand([[-.17,.977,-.052],[0,.88,-.128],[.17,.977,-.052]],.055),'#211f33'])
  return join(parts)
}

function finger(points, radius) {
  return join([
    [strand(points, radius, .8, 1, 12),skin],
    [new SphereGeometry(radius*.819,10,8).translate(...points.at(-1)),skin],
  ])
}

function Fingers({ side, wave, moving, greeting }) {
  const joints = useRef(null)
  const thumb = useMemo(() => finger([[-side*.018,.018,0],[-side*.041,.035,.011],[-side*.061,.057,.019]],.011), [side])
  const fingers = useMemo(() => [.073,.08,.073,.059].map(length =>
    finger([[0,0,0],[0,.027,0],[0,.015+length*.54,.004],[0,.015+length,.017]],.0087)
  ), [])
  useFrame(({clock}, delta) => {
    const t = clock.elapsedTime
    joints.current.children.forEach((joint, i) => {
      // Short, staggered presses with a longer recovery between keystrokes.
      const beat = Math.max(0, Math.cos(t*(7+i*.53) + i*2.3 + side))
      const press = moving && !greeting ? beat**5 : 0
      const spread = -side*(i-1.5) * (wave ? .145 : .041)
      joint.rotation.z = MathUtils.damp(joint.rotation.z, spread, 8, delta)
      joint.rotation.x = MathUtils.damp(joint.rotation.x, wave ? -.1 : -.09 + .15*press, 21, delta)
    })
  })
  return (
    <>
      <mesh geometry={thumb}><meshStandardMaterial vertexColors /></mesh>
      <group ref={joints}>
        {fingers.map((geometry,i) => <mesh key={i} geometry={geometry} position={[side*(i-1.5)*.016,.047,0]}>
          <meshStandardMaterial vertexColors />
        </mesh>)}
      </group>
    </>
  )
}

function alignLimb(mesh, start, end, direction) {
  direction.subVectors(end,start)
  mesh.position.copy(start).lerp(end,.5)
  mesh.scale.y = direction.length()
  mesh.quaternion.setFromUnitVectors(up,direction.normalize())
}

function Arm({ side: s, greeting, moving, sequence }) {
  const upper = useRef(null), lower = useRef(null), hand = useRef(null)
  const wave = greeting && s < 0
  const sleeve = useMemo(() => profile([
    [-.5,.069,.069,0],[-.41,.076,.075,0],[-.33,.071,.07,.001],[-.24,.074,.073,.003],
    [.07,.066,.066,0],[.22,.063,.063,0],[.28,.065,.064,0],[.35,.054,.053,0],[.4,.043,.043,0],
  ], ([x,y,z],a) => [x,y+.022*Math.sin(2*a+y*7),z]), [])
  const joints = useMemo(() => ({
    shoulder: new Vector3(s*.182,.941,.027),
    elbow: new Vector3(), wrist: new Vector3(), direction: new Vector3(),
  }),[s])
  const pose = useRef(greeting ? 1 : 0)
  useFrame(({clock},delta) => {
    // Lift fingers off the keyboard before the chair turns.
    const t = moving ? clock.elapsedTime : 0
    const p = pose.current = moving ? MathUtils.damp(pose.current,greeting ? 1 : 0,5,delta) : Number(greeting)
    const waveTime = sequence.current
    const lift = MathUtils.smoothstep(waveTime, .15, .74) - MathUtils.smoothstep(waveTime, 1.67, 2.38)
    const raise = s < 0 ? p * (moving ? lift : 1) : 0
    const typing = (1-p) * (.005 * Math.sin(13*t+s*1.7) + .003 * Math.cos(t*21))
    const {shoulder,elbow,wrist,direction} = joints
    elbow.set(s*(.225 + raise*.108),.72 + .041*raise,.1 + .02*p)
    wrist.set(s*(.112 + .05*p + .258*raise), .818 - .169*p + .36*raise + typing, .341 - .179*raise)
    alignLimb(upper.current, shoulder, elbow, direction)
    alignLimb(lower.current, elbow, wrist, direction)
    hand.current.position.copy(wrist)
    hand.current.rotation.set((1-raise)*(1.627+.043*Math.sin(t*19+s)),.08*s,raise*(.15+.25*Math.sin(waveTime*10))+.2*s*(1-p))
  })
  return (
    <>
      <group ref={upper}>
        <mesh><cylinderGeometry args={[.071,.085,1,20]}/><meshStandardMaterial color={hoodie}/></mesh>
        <mesh position={[0,-.485,0]} scale={[.085,.34,.085]}><sphereGeometry args={[1,18,12]}/><meshStandardMaterial color={hoodie}/></mesh>
        <mesh position={[0,.5,0]} scale={[.071,.26,.071]}><sphereGeometry args={[1,18,12]}/><meshStandardMaterial color={hoodie}/></mesh>
      </group>
      <group ref={lower}>
        <mesh geometry={sleeve}><meshStandardMaterial color={hoodie} roughness={.92}/></mesh>
        <mesh position={[0,.43,0]}><cylinderGeometry args={[.042,.052,.21,20]}/><meshStandardMaterial color="#1a1929"/></mesh>
      </group>
      <group ref={hand}>
        <mesh position={[0,.032,0]} scale={[.037,.046,.019]}><sphereGeometry args={[1,18,12]}/><meshStandardMaterial color={skin}/></mesh>
        <Fingers side={s} wave={wave} moving={moving} greeting={greeting} />
      </group>
    </>
  )
}

function Chair() {
  return (
    <>
      {Array.from({length:5},(_,i) => (
        <group key={i} rotation={[0,i*Math.PI*.4,0]}>
          <mesh position={[0,.081,.138]} rotation={[.1,0,0]}>
            <boxGeometry args={[.041,.033,.28]} /><meshStandardMaterial color="#65617c" metalness={.4} />
          </mesh>
          <mesh position={[0,.035,.27]} rotation={[0,0,Math.PI/2]}>
            <cylinderGeometry args={[.033,.033,.048,16]} /><meshStandardMaterial color="#201d31" />
          </mesh>
        </group>
      ))}
      <mesh position={[0,.247,0]}><cylinderGeometry args={[.032,.055,.34,18]} /><meshStandardMaterial color="#535168" /></mesh>
      <RoundedBox args={[.511,.105,.456]} radius={.049} position={[0,.421,.014]}><meshStandardMaterial color="#6d5d96" /></RoundedBox>
      <group position={[0,.773,-.215]} rotation={[-.13,0,0]}>
        <RoundedBox args={[.485,.73,.105]} radius={.05}><meshStandardMaterial color="#423751" /></RoundedBox>
        <RoundedBox args={[.433,.66,.093]} radius={.041} position={[0,0,.05]}><meshStandardMaterial color="#8071a2" /></RoundedBox>
        {[-1,1].map(s=><RoundedBox key={s} args={[.034,.6,.1]} radius={.015} position={[s*.168,0,-.035]}><meshStandardMaterial color="#9482b9"/></RoundedBox>)}
      </group>
    </>
  )
}

export default function Ishika({ greeting = false, moving, detail, pixel, replay }) {
  const torso = useMemo(() => sweatshirt(), [])
  const trim = useMemo(() => hoodieDetails(), [])
  const neck = useMemo(() => neckGeometry(), [])
  const chair = useRef(null), upper = useRef(null)
  const turn = useRef(greeting ? 1 : 0)
  const sequence = useRef(0)
  useLayoutEffect(() => {
    sequence.current = 0
  }, [greeting, replay])
  useFrame(({clock},delta) => {
    if (moving && detail) sequence.current = (sequence.current + Math.min(delta,.15)) % 10
    const t = moving ? clock.elapsedTime : 0
    const p = turn.current = moving ? MathUtils.damp(turn.current,greeting ? 1 : 0,3.4,delta) : Number(greeting)
    chair.current.rotation.y = (1-p) * Math.PI + p * .123
    chair.current.position.z = .525 + .195*p + Math.sin(p*Math.PI)*.12
    upper.current.position.y = .004*Math.sin(t*2.4)
    upper.current.rotation.x = -.016*p + .009*Math.cos(t*1.65)
  }, -1)
  return (
    <group ref={chair} position={[0,.01,.525]}>
      <Chair />
      {[-1,1].map(s => (
        <group key={s} position={[s*.099,0,0]}>
          <mesh position={[0,.55,.144]} rotation={[Math.PI/2+.055,0,0]}>
            <capsuleGeometry args={[.088,.344,8,16]}/><meshStandardMaterial color={denim}/>
          </mesh>
          <mesh position={[0,.311,.319]} rotation={[-.055,0,0]}>
            <cylinderGeometry args={[.086,.056,.46,18]}/><meshStandardMaterial color={denim}/>
          </mesh>
          <RoundedBox args={[.128,.098,.228]} position={[0,.069,.366]} radius={.048}><meshStandardMaterial color="#927ba6" /></RoundedBox>
          <RoundedBox args={[.131,.029,.231]} position={[0,.019,.367]} radius={.014}><meshStandardMaterial color="#efe4eb" /></RoundedBox>
          {[.35,.374,.398].map(z => <mesh key={z} position={[0,.117,z]}><boxGeometry args={[.076,.006,.009]}/><meshStandardMaterial color="#ecedff" /></mesh>)}
        </group>
      ))}
      <group ref={upper}>
        <mesh geometry={torso}><meshStandardMaterial color={hoodie} roughness={.94} /></mesh>
        <mesh geometry={trim}><meshStandardMaterial vertexColors /></mesh>
        <mesh geometry={neck}><meshLambertMaterial vertexColors emissive="#897062" toneMapped={false} /></mesh>
        <IshikaHead greeting={greeting} moving={moving} detail={detail} sequence={sequence} pixel={pixel} />
        <Arm side={-1} greeting={greeting} moving={moving} sequence={sequence} />
        <Arm side={1} greeting={greeting} moving={moving} sequence={sequence} />
      </group>
      {pixel && <PixelPortrait subject={upper} />}
    </group>
  )
}
