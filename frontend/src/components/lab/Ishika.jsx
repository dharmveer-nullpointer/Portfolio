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