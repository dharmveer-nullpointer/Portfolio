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