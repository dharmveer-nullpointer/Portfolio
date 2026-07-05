import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three'

// Paint the moving features in millimetres on the curved face. The glasses,
// nose, jaw and hair keep their own depth when the camera orbits the desk.
export function createFaceMap() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.generateMipmaps = false
  map.minFilter = LinearFilter
  return map
}

function oval(ctx, color, x, y, rx, ry = rx) {
  ctx.beginPath()
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2)
  ctx.fillStyle = color
  ctx.fill()
}

function line(ctx, color, width, start, end, control) {
  ctx.beginPath()
  ctx.moveTo(...start)
  if (control) ctx.quadraticCurveTo(...control,...end)
  else ctx.lineTo(...end)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

function eye(ctx, side, pose, pixel) {
  const { blink, smile, gaze, lift } = pose
  const ink = pixel ? '#0a090e' : '#25120f'
  ctx.save()
  ctx.scale(side,1)
  ctx.translate(61,0)

  // Brows and lid folds move a little before the pupils settle.
  const brow = -53 - lift - smile*2
  line(ctx,ink,6,[-30,brow+1],[29,brow+4],[1,brow-6])
  line(ctx,'#985c48',1.4,[-26,-22+blink*14],[21,-25+blink*15],[-4,-42+blink*27])

  const top = -20.5 + 31*blink
  const bottom = 22 - 11.5*blink - smile*2
  const edge = 3 + 3*blink
  const lid = new Path2D()
  lid.moveTo(-34,edge)
  lid.bezierCurveTo(-26,top-4*(1-blink),-8,top,1,top)
  lid.bezierCurveTo(18,top,29,top+6*(1-blink),34,edge-4)
  if (blink < .94) {
    ctx.save()
    const opening = new Path2D(lid)
    opening.bezierCurveTo(24,bottom+1,10,bottom,1,bottom)
    opening.quadraticCurveTo(-25,bottom-1,-34,edge)
    ctx.clip(opening)
    ctx.fillStyle = '#fffdf6'
    ctx.fillRect(-38,-32,76,64)
    const x = side*gaze - 2
    const y = -1 - lift
    oval(ctx, ink, x,y,20.9,22.3)
    oval(ctx, pixel ? '#47464b' : '#41291f', x,y+4,17.4,16)
    oval(ctx, pixel ? '#07060a' : '#21120e', x,y-4,16,16.5)
    ctx.strokeStyle = '#431b162b'
    ctx.lineWidth = 20
    ctx.stroke(lid)
    oval(ctx,'#fffdf7',x-8*side,y-6,pixel ? 4.8 : 4.1,pixel ? 4.4 : 3.6)
    oval(ctx,'#ffe7cc',x+9*side,y+12,1.2)
    ctx.restore()
    line(ctx,ink,1.4,[-4,bottom],[13,bottom-1],[4,bottom+1])
  }
  // Taper from the outer lash line to the inner corner. When the eye closes
  // the same edge forms a continuous arc across the lower lid.
  const lash = new Path2D(lid)
  lash.lineTo(44,edge-9)
  lash.quadraticCurveTo(35,edge-6,27,top+1)
  lash.bezierCurveTo(7,top-13,-29,top-6,-34,edge)
  ctx.fillStyle = ink
  ctx.fill(lash)
  ctx.strokeStyle = ink
  ctx.lineWidth = 1.7
  ctx.stroke(lid)
  for (let i=0; i<2; i++) {
    line(ctx,ink,2.7-i*.6,[25+i*4,top+3],[33+i*6,top-5+i*5],[31+i*3,top+1])
    if (blink < .55) line(ctx,ink,2.2,[17+i*6,bottom-3-i*4],[19+i*7,bottom-i*4])
  }
  ctx.restore()
}

function mouth(ctx, { smile, open }) {
  const width = 17 + 12*smile - 3*open
  const edge = 3 - smile*8 - open*2
  const height = 15*open
  ctx.save()
  ctx.translate(0,89)
  oval(ctx,'#e987773b',0,2,width,4+smile*3+height)
  ctx.beginPath()
  ctx.moveTo(-width,edge)
  ctx.bezierCurveTo(-width*.64,-4+smile*7-height,width*.64,-4+smile*7-height,width,edge)
  ctx.bezierCurveTo(width*.7,-4+smile*7+height*1.65,-width*.7,-4+smile*7+height*1.65,-width,edge)
  ctx.fillStyle = '#3b1b1a'
  ctx.fill()
  ctx.strokeStyle = '#612b24'
  ctx.lineWidth = 2.1
  ctx.stroke()
  if (open > .05) {
    ctx.clip()
    oval(ctx,'#ffaca2',0,height*.86,width*.83,height*.75)
    oval(ctx,'#fff5e8',0,-height*.88,width*.81,height*.42)
  }
  ctx.restore()
}

export function paintFace(map, pose, pixel) {
  const ctx = map.image.getContext('2d')
  const scale = map.image.width/320
  ctx.setTransform(scale,0,0,scale,map.image.width/2,map.image.height/2)
  ctx.lineCap = 'round'
  ctx.fillStyle = pixel ? '#ffe0ca' : '#fff3e6'
  ctx.fillRect(-160,-160,320,320)
  for (const side of [-1,1]) {
    const cheek = ctx.createRadialGradient(side*73,40,4,side*73,40,47)
    cheek.addColorStop(0,pixel ? '#ff977c99' : '#fa836f77')
    cheek.addColorStop(1,'#fa836f00')
    oval(ctx,cheek,side*73,40,47)
    eye(ctx,side,pose,pixel)
  }
  const nose = ctx.createRadialGradient(0,46,2,0,46,16)
  nose.addColorStop(0,'#f28a6799')
  nose.addColorStop(1,'#f28a6700')
  oval(ctx,nose,0,46,16)
  oval(ctx,'#fff9eb',-2,41,1.7)
  for (const s of [-1,1]) line(ctx,'#955047',1.8,[s*5,54],[s*8,52])
  mouth(ctx,pose)
  map.needsUpdate = true
}
