import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { RoundedBox } from '@react-three/drei'
import { CanvasTexture, SRGBColorSpace, VideoTexture } from 'three'
import Ishika from './Ishika'
import clip from '../../assets/pc-screen.mp4'
import avatar from '../../assets/client-user.png'
import { STATIONS } from '../../data/labNodes'
import { join } from './sculpt'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

function Monitor({ run, detail, moving }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 960
    canvas.height = 560
    const map = new CanvasTexture(canvas)
    map.colorSpace = SRGBColorSpace
    return map
  }, [])
  const video = useRef(null), screen = useRef(null)
  useEffect(() => {
    const ctx = texture.image.getContext('2d')
    const step = run.trace.steps[run.index]
    ctx.fillStyle = '#10172d'
    ctx.fillRect(0,0,960,560)
    ctx.fillStyle = '#343050'
    ctx.fillRect(0,0,960,64)
    function text(label,x,y,color,size=34) {
      ctx.font = '500 ' + size + 'px monospace'
      ctx.fillStyle = color
      ctx.fillText(label,x,y)
    }
    text('● ● ●     ishika@lab  ~  terminal',32,43,'#d4b5ff',28)
    text('$ curl -X ' + run.flow.method + ' localhost' + run.flow.path,42,148,'#fbf8ff',38)
    text('> ' + step.phase + ' / ' + STATIONS[step.id].name,42,221,'#c8befc',34)
    const done = run.state === 'done'
    const accent = done && run.trace.status >= 400 ? '#ff9f99' : '#8ef3cf'
    text('> ' + (done ? 'HTTP ' + run.trace.status : run.state),42,301,accent)
    if (done) {
      const [first, rest] = run.trace.message.split('. ')
      text(first,42,368,'#fbf8ff',30)
      if (rest) text(rest,42,414,'#fbf8ff',30)
    }
    text('> _',42,498,'#8ef3cf',46)
    text('ISHIKA',730,522,'#c8befc',24)
    screen.current.map.needsUpdate = true
  }, [run, texture])
  useEffect(() => () => texture.dispose(), [texture])
  useEffect(() => {
    if (!detail) return
    const material = video.current
    const fallback = new Image()
    fallback.src = avatar
    const still = new CanvasTexture(fallback)
    still.colorSpace = SRGBColorSpace
    fallback.onload = () => { still.needsUpdate = true }
    material.map = still
    material.needsUpdate = true
    if (!moving) return () => still.dispose()

    const player = document.createElement('video')
    player.muted = true
    player.loop = true
    player.playsInline = true
    player.src = clip
    const map = new VideoTexture(player)
    map.colorSpace = SRGBColorSpace
    map.repeat.x = .56
    map.offset.x = .22
    player.onplaying = () => { material.map = map; material.needsUpdate = true }
    player.play().catch(() => {})
    return () => {
      player.onplaying = null
      player.pause()
      player.removeAttribute('src')
      player.load()
      map.dispose()
      still.dispose()
    }
  }, [detail, moving])

  return (
    <group position={[-.088,.745,-.401]}>
      <RoundedBox args={[.365,.018,.237]} radius={.008}><meshStandardMaterial color="#726888"/></RoundedBox>
      <mesh position={[0,.213,0]}><boxGeometry args={[.062,.424,.052]}/><meshStandardMaterial color="#615a7b" /></mesh>
      <group position={[0,.432,.048]} rotation={[-.07,.084,0]}>
        <RoundedBox args={[1.016,.61,.053]} radius={.026}><meshStandardMaterial color="#29243e"/></RoundedBox>
        <mesh position={[0,.009,.028]}><planeGeometry args={[.969,.562]} /><meshBasicMaterial ref={screen} map={texture} toneMapped={false}/></mesh>
        {detail && <mesh position={[.3,-.094,.029]}><planeGeometry args={[.21,.21]}/><meshBasicMaterial ref={video} toneMapped={false} /></mesh>}
        <mesh position={[.43,-.284,.027]}><boxGeometry args={[.025,.005,.004]}/><meshBasicMaterial color="#88fdee" /></mesh>
      </group>
    </group>
  )
}

function Keyboard() {
  const keys = useMemo(() => {
    const parts = []
    for (let i=0; i<14; i++) {
      for (let j=0; j<5; j++) {
        if (j===4 && i>3 && i<10) continue
        const space = j===4 && i===3
        const x = space ? -.018 : (i-6.5)*.036
        const color = (i===0 && j===0) ? '#ff9fa1' : i===13 || j===4 ? '#c5a5ff' : '#edeaf2'
        parts.push([new RoundedBoxGeometry(space ? .247 : .033,.017,.029,1,.004).translate(x,.018,.032*(j-2)),color])
      }
    }
    return join(parts)
  },[])
  return (
    <group position={[0,.755,.028]}>
      <RoundedBox radius={.008} args={[.53,.026,.182]}><meshStandardMaterial color="#767393"/></RoundedBox>
      <mesh geometry={keys}><meshStandardMaterial vertexColors /></mesh>
      <mesh position={[.394,.008,0]} scale={[.05,.028,.073]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#d6c9ec"/></mesh>
    </group>
  )
}

function Accessories() {
  return (
    <>
      <group position={[-.856,1.012,-.253]}>
        <RoundedBox args={[.285,.55,.486]} radius={.022}><meshStandardMaterial color="#3c354f"/></RoundedBox>
        <RoundedBox args={[.253,.51,.012]} position={[0,0,.244]} radius={.006}><meshStandardMaterial color="#201f31"/></RoundedBox>
        {[.093,-.128].map(y=><group key={y} position={[0,y,.251]}>
          <mesh><torusGeometry args={[.09,.007,8,36]}/><meshBasicMaterial color={y>0 ? '#cca4ff' : '#72edda'}/></mesh>
          {Array.from({length:7},(_,i)=><group key={i} rotation={[0,0,i*Math.PI*2/7]}>
            <mesh position={[.043,0,.002]} rotation={[.2,0,.36]} scale={[.046,.016,.006]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#5b5475"/></mesh>
          </group>)}
        </group>)}
        <mesh position={[.074,.229,.251]}><boxGeometry args={[.043,.008,.004]}/><meshBasicMaterial color="#bbffed"/></mesh>
      </group>
      <group position={[.741,.737,-.369]}>
        <mesh position={[0,.089,0]}><cylinderGeometry args={[.12,.088,.178,26]}/><meshStandardMaterial color="#d5b4cf"/></mesh>
        <mesh position={[0,.179,0]}><cylinderGeometry args={[.109,.109,.004,26]}/><meshStandardMaterial color="#443249"/></mesh>
        {Array.from({length:17},(_,i) => <group key={i} position={[0,.19,0]} rotation={[0,i*2.4,0]}>
          <group rotation={[i*.082,0,0]}>
            <mesh position={[0,.112,0]} scale={[.048,.151,.031]}>
              <sphereGeometry args={[1,12,10]}/><meshStandardMaterial color={i%2 ? '#399b7c' : '#75bd78'}/>
            </mesh>
          </group>
        </group>)}
      </group>
      <group position={[.829,.82,.012]}>
        <mesh><cylinderGeometry args={[.073,.066,.161,26]}/><meshStandardMaterial color="#d2b1f0"/></mesh>
        <mesh position={[0,.081,0]}><cylinderGeometry args={[.064,.064,.002,26]}/><meshStandardMaterial color="#492e2c"/></mesh>
        <mesh position={[.074,0,0]}><torusGeometry args={[.042,.01,10,24]}/><meshStandardMaterial color="#d2b1f0"/></mesh>
      </group>
    </>
  )
}

export default function Workstation({ detail = false, greeting = false, run, pixel, replay }) {
  const set = useRef(null)
  useLayoutEffect(() => {
    if (!detail) return
    set.current.traverse(obj => {
      if (obj.isMesh && obj.material.isMeshStandardMaterial) {
        obj.castShadow = true
        obj.receiveShadow = true
      }
    })
  }, [detail])
  const moving = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <group ref={set}>
      {detail && <>
        <mesh position={[0,-.107,.08]}><cylinderGeometry args={[1.56,1.48,.18,80]}/><meshStandardMaterial color="#29263e" /></mesh>
        <mesh position={[0,-.075,.08]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[1.548,.012,8,80]}/><meshBasicMaterial color="#b990ff"/></mesh>
        <pointLight position={[-.42,1.62,.18]} color="#8ddfff" intensity={.52} distance={1.6}/>
        <pointLight position={[.65,1.73,1.38]} color="#ffd3b5" intensity={.55} distance={2}/>
      </>}
      <group position={[0,.7,-.224]}>
        <RoundedBox args={[2.18,.071,.873]} radius={.025}><meshStandardMaterial color="#a38892"/></RoundedBox>
        <mesh position={[0,-.03,.427]}><boxGeometry args={[2.112,.009,.012]}/><meshBasicMaterial color="#c69cff"/></mesh>
        {[-.942,.942].map(x => <group key={x} position={[x,-.371,0]}>
          <RoundedBox args={[.081,.684,.206]} radius={.012}><meshStandardMaterial color="#635a78"/></RoundedBox>
          <RoundedBox args={[.113,.058,.716]} radius={.019} position={[0,-.302,0]}><meshStandardMaterial color="#473e60"/></RoundedBox>
        </group>)}
        <RoundedBox args={[1.08,.006,.298]} radius={.003} position={[.074,.039,.255]}><meshStandardMaterial color="#3e3051"/></RoundedBox>
      </group>
      <Accessories />
      <Monitor detail={detail} run={run} moving={moving}/>
      <Keyboard />
      <Ishika greeting={greeting} moving={moving} detail={detail} pixel={pixel} replay={replay}/>
    </group>
  )
}
