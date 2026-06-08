import { useEffect, useLayoutEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useFBO } from '@react-three/drei'
import { NearestFilter, ShaderMaterial, UnsignedByteType, SRGBColorSpace } from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// Only the character is sampled on a pixel grid. Keep her depth so that the
// chair, monitor and desk can still pass in front of her while orbiting.
export default function PixelPortrait({ subject }) {
  const { size, scene } = useThree()
  const height = Math.min(304, Math.max(1, Math.round(size.height)))
  const target = useFBO(Math.max(1,Math.round(size.width*height/Math.max(1,size.height))), height, {
    depth: true, type: UnsignedByteType, colorSpace: SRGBColorSpace,
    minFilter: NearestFilter, magFilter: NearestFilter,
  })
  const quad = useMemo(() => new FullScreenQuad(new ShaderMaterial({
    uniforms: { portrait: { value: target.texture }, depth: { value: target.depthTexture } },
    vertexShader: `
      varying vec2 texCoord;
      void main() {
        texCoord = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 texCoord;
      uniform sampler2D portrait;
      uniform sampler2D depth;
      void main() {
        vec4 pixel = texture2D(portrait, texCoord);
        if (pixel.a < 0.5) discard;
        gl_FragDepth = texture2D(depth, texCoord).x;
        gl_FragColor = pixel;
        #include <colorspace_fragment>
        float value = dot(gl_FragColor.rgb, vec3(0.3,0.59,0.11));
        vec3 charcoal = vec3(value * 0.93,value * 0.93,value);
        vec3 ink = mix(charcoal, gl_FragColor.rgb, smoothstep(0.22,0.41,value));
        gl_FragColor.rgb = floor(ink * 24.0 + 0.5) / 24.0;
      }
    `,
  })), [target])
  useEffect(() => () => {
    quad.material.dispose()
    quad.dispose()
  }, [quad])

  useLayoutEffect(() => {
    const figure = subject.current
    figure.traverse(obj => obj.layers.set(1))
    scene.traverse(obj => { if (obj.isLight) obj.layers.enable(1) })
    return () => {
      figure.traverse(obj => obj.layers.set(0))
      scene.traverse(obj => { if (obj.isLight) obj.layers.disable(1) })
    }
  }, [scene, subject])

  useFrame(({ gl, camera }) => {
    const mask = camera.layers.mask
    const clear = gl.autoClear
    const output = gl.getRenderTarget()
    try {
      camera.layers.set(1)
      gl.setRenderTarget(target)
      gl.render(scene, camera)
      gl.setRenderTarget(output)
      camera.layers.mask = mask
      gl.render(scene, camera)
      gl.autoClear = false
      quad.render(gl)
    } finally {
      gl.autoClear = clear
      camera.layers.mask = mask
      gl.setRenderTarget(output)
    }
  }, 1)
  return null
}
