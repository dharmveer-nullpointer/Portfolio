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