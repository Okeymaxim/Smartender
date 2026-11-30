import {
  BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Group,
  InstancedBufferAttribute, InstancedMesh, LineSegments, MathUtils, Object3D,
  PerspectiveCamera, PlaneGeometry, Mesh, Raycaster, Scene, ShaderMaterial,
  HalfFloatType, SphereGeometry, TextureLoader, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'

export type Point = [number, number]
type Node = { home: Point; depth: number }
export type ScreenPoint = { x: number; y: number; z: number; perspective: number }
export type Scan = {
  progress: number
  emphasis: Float32Array
  finalists: number[]
  reduced: boolean
  scores: Float32Array
  ranks: number[]
  priorCutoff: number
}

const waveShader = /* glsl */ `
  uniform float front;
  float wave(float distanceFromCenter) {
    float offset = (distanceFromCenter - front) / 3.5;
    return exp(-offset * offset * 1.7);
  }
`

export function createTenderNetwork(canvas: HTMLCanvasElement, nodes: Node[], hub: Point) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  const scene = new Scene()
  const group = new Group()
  scene.add(group)
  const camera = new PerspectiveCamera(40, 1, 1, 410)
  const cameraDistance = 169
  camera.position.z = cameraDistance

  const background = new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      fogColor: { value: new Color('#f3efe5') },
      lightColor: { value: new Color('#fffdf5') },
      jadeColor: { value: new Color('#d7eadf') },
      center: { value: new Vector2(.675, .51) },
      floorColor: { value: new Color('#dfd4be') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform vec3 fogColor;
      uniform vec3 lightColor;
      uniform vec3 floorColor;
      uniform vec3 jadeColor;
      uniform vec2 center;
      void main() {
        vec2 space = (vUv - center) * vec2(1.35, 1.0);
        float sky = exp(-8.0 * dot(space, space));
        vec3 color = mix(fogColor, lightColor, sky * .87);
        float floorLight = 1.0 - smoothstep(.0, .7, vUv.y);
        color = mix(color, floorColor, floorLight * (.22 + .37 * vUv.x));
        float reflectedLight = exp(-pow((vUv.y - .16 - vUv.x * .58) * 4.8, 2.0));
        color = mix(color, lightColor, reflectedLight * .29);
        vec2 air = (vUv - center) * vec2(2.75, 2.6);
        color = mix(color, jadeColor, exp(-dot(air, air) * 2.1) * .60);
        vec2 ground = (vUv - center + vec2(-.025, .24)) * vec2(3.25, 12.0);
        float shadow = exp(-dot(ground, ground) * 1.25);
        color = mix(color, floorColor, shadow * .43);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  })
  const surface = new Mesh(new PlaneGeometry(2, 2), background)
  surface.frustumCulled = false
  surface.renderOrder = -10
  scene.add(surface)

  const target = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType, samples: Math.min(2, renderer.capabilities.maxSamples),
  })
  const composer = new EffectComposer(renderer, target)
  const bloom = new UnrealBloomPass(new Vector2(1, 1), .28, .48, 1.04)
  const output = new OutputPass()
  composer.addPass(new RenderPass(scene, camera))
  composer.addPass(bloom)
  composer.addPass(output)

  const sites = nodes.map(({home: [x, y], depth}) => new Vector3(
    x - hub[0], hub[1] - y,
    (depth - .5) * 32 + Math.sin(x * .13 + y * .085) * 3.6,
  ))
  const extent = Math.max(...sites.map(({x, y}) => Math.hypot(x, y)))
  const nodeRadius = .218
  const front = { value: -100 }
  const dotGeometry = new SphereGeometry(1, 12, 8)
  const emphasis = new InstancedBufferAttribute(new Float32Array(nodes.length), 1).setUsage(DynamicDrawUsage)
  dotGeometry.setAttribute('emphasis', emphasis)
  const fog = { value: new Color('#dce7db') }
  const resolved = { value: 0 }
  const dotMaterial = new ShaderMaterial({
    uniforms: { front, fog, resolved, graphite: { value: new Color('#28483d') }, jade: { value: new Color('#007a4d') }, amber: { value: new Color('#d97326') } },
    vertexShader: /* glsl */ `
      ${waveShader}
      attribute float emphasis;
      varying float alive;
      varying float signal;
      varying float fade;
      varying vec3 surfaceNormal;
      void main() {
        vec3 local = instanceMatrix[3].xyz;
        signal = wave(length(local.xy));
        alive = emphasis;
        vec4 view = modelViewMatrix * instanceMatrix * vec4(position * (1.0 + .14 * signal), 1.0);
        fade = smoothstep(147.0, 204.0, -view.z);
        surfaceNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 graphite;
      uniform vec3 jade;
      uniform vec3 amber;
      uniform vec3 fog;
      uniform float resolved;
      varying float alive;
      varying float signal;
      varying float fade;
      varying vec3 surfaceNormal;
      void main() {
        float light = .68 + .40 * max(0.0, dot(normalize(surfaceNormal), normalize(vec3(-.4, .7, .8))));
        vec3 material = mix(graphite * light, fog, fade * .81);
        material = mix(material, jade * light, alive * (1.0 - resolved) * .28);
        material = mix(material, amber * (1.1 + light * .32), alive * resolved);
        material += vec3(1.45, .75, .21) * (resolved * alive * pow(light, 5.0));
        material = mix(material, vec3(1.96, 1.01, .27), signal * .68);
        gl_FragColor = vec4(material, 1.0);
        #include <colorspace_fragment>
      }
    `,
  })
  const mesh = new InstancedMesh(dotGeometry, dotMaterial, sites.length)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.frustumCulled = false
  group.add(mesh)

  // Short links follow the geography instead of radiating from an artificial center.
  const positions: number[] = []
  for (const [i, point] of sites.entries()) {
    const local = sites.map((other, j) => ({ j, gap: point.distanceToSquared(other) }))
      .filter(({j, gap}) => j !== i && gap < 42)
      .sort((a, b) => a.gap - b.gap)
      .slice(0, i % 5 === 0 ? 3 : 1)
    for (const {j} of local) {
      if (j > i) positions.push(point.x, point.y, point.z, sites[j].x, sites[j].y, sites[j].z)
    }
  }
  const lineGeometry = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  const lineMaterial = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { front, ink: { value: new Color('#4f7564') }, amber: { value: new Color('#e29834') } },
    vertexShader: /* glsl */ `
      varying float radius;
      varying float mist;
      void main() {
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        radius = length(position.xy);
        mist = smoothstep(139.0, 199.0, -view.z);
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: /* glsl */ `
      ${waveShader}
      uniform vec3 ink;
      uniform vec3 amber;
      varying float radius;
      varying float mist;
      void main() {
        float pulse = wave(radius);
        gl_FragColor = vec4(mix(ink, amber, pulse), .205 * (1.0 - mist * .83) + .52 * pulse);
        #include <colorspace_fragment>
      }
    `,
  })
  group.add(new LineSegments(lineGeometry, lineMaterial))

  const logo = new TextureLoader().load(new URL('smartender-logo.svg', document.baseURI).href)
  const glass = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      logo: { value: logo },
      energy: { value: 0 },
      reflection: { value: new Vector2() },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D logo;
      uniform float energy;
      uniform vec2 reflection;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        float height = sqrt(max(0.0, 1.0 - r * r));
        vec3 normal = vec3(p, height);
        vec3 light = normalize(vec3(-.48 + reflection.x, .63 + reflection.y, .68));
        float sheen = pow(max(0.0, dot(normal, light)), 12.0);
        float edge = pow(1.0 - height, 2.8);
        float rim = exp(-pow((r - .91) * 24.0, 2.0));
        float lower = smoothstep(-.05, .9, -p.y);
        vec3 clear = mix(vec3(.88, .96, .87), vec3(.28, .63, .45), lower * (edge * .59 + .15));
        clear = mix(clear, vec3(.03, .25, .16), edge * .54);
        clear += vec3(.23, .23, .19) * (sheen * 1.1 + rim);
        clear += vec3(.27, .12, .018) * energy * (rim + .24 * (1.0 - height));
        vec2 markUv = p / 1.19 + .5;
        vec2 inBounds = step(vec2(0), markUv) * step(markUv, vec2(1));
        float mark = texture2D(logo, markUv).a * inBounds.x * inBounds.y;
        clear = mix(clear, mix(vec3(.008, .073, .043), vec3(.035, .19, .117), sheen), mark);
        gl_FragColor = vec4(clear, (1.0 - smoothstep(.982, 1.0, r)) * .98);
        #include <colorspace_fragment>
      }
    `,
  })
  const medallion = new Mesh(new PlaneGeometry(12.4, 12.4), glass)
  medallion.renderOrder = 4
  group.add(medallion)
  const markBounds = { x: 0, y: 0, radius: 0 }
  const transform = new Object3D()
  const pointer = new Vector2()
  const raycaster = new Raycaster()
  const projected = new Vector3()
  let width = 1
  let height = 1
  let hover = -1
  const hoverAmounts = new Float32Array(nodes.length)
  let lastPick = -Infinity
  let lastFrame: number | undefined
  let previousX = .265
  let previousY = -.2
  let firstRender = true
  const previousEmphasis = new Float32Array(nodes.length)
  const previousScale = new Float32Array(nodes.length)

  function resize(nextWidth: number, nextHeight: number, center: Point, scale: number) {
    width = nextWidth
    height = nextHeight
    const density = Math.min(devicePixelRatio, 1.65, Math.sqrt(2_700_000 / (width * height)))
    renderer.setPixelRatio(density)
    renderer.setSize(width, height, false)
    composer.setPixelRatio(density)
    composer.setSize(width, height)
    // Bloom is soft by design and benefits little from full-resolution blur.
    bloom.setSize(width * density * .63, height * density * .63)
    background.uniforms.center.value.set(center[0] / width, 1 - center[1] / height)
    group.position.set((center[0] - width / 2) / scale, (height / 2 - center[1]) / scale, 0)
    camera.aspect = width / height
    camera.fov = MathUtils.radToDeg(2 * Math.atan(height / (2 * scale * cameraDistance)))
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }

  function render(now: number, cursor: Point | undefined, scan: Scan, projection: ScreenPoint[]) {
    const dt = Math.min(.05, lastFrame === undefined ? 1 / 60 : (now - lastFrame) / 1000)
    lastFrame = now
    const mouseX = cursor && !scan.reduced ? (cursor[0] / width - .5) * 2 : 0
    const mouseY = cursor && !scan.reduced ? (cursor[1] / height - .5) * 2 : 0
    previousX = MathUtils.damp(previousX, .265 - mouseY * .18, 5.5, dt)
    previousY = MathUtils.damp(previousY, -.2 + mouseX * .22, 5.5, dt)
    group.rotation.set(previousX, previousY, -.043)
    const drift = scan.reduced ? 0 : Math.sin(now * .00116)
    medallion.position.set(0, drift * .54, 13 + drift * .42)
    medallion.rotation.set(-previousX * .51, -previousY * .47, .018)
    glass.uniforms.energy.value = scan.progress < 0 ? .03 : .18 + .82 * Math.exp(-scan.progress * 8)
    glass.uniforms.reflection.value.set(mouseX * .2, -mouseY * .14)
    group.updateMatrixWorld(true)
    projected.setFromMatrixPosition(medallion.matrixWorld).project(camera)
    markBounds.x = (1 + projected.x) * width / 2
    markBounds.y = (1 - projected.y) * height / 2
    projected.set(6.2, 0, 0).applyMatrix4(medallion.matrixWorld).project(camera)
    markBounds.radius = Math.abs((1 + projected.x) * width / 2 - markBounds.x) + 3
    front.value = scan.progress < 0 ? -100 : scan.progress * (extent + 12)
    resolved.value = Number(scan.finalists.length > 0)
    let changes = false
    if (!cursor || !scan.finalists.length) hover = -1

    for (const [i, site] of sites.entries()) {
      const value = scan.emphasis[i]
      const hoverTarget = i === hover ? 1 : 0
      const amount = hoverAmounts[i]
      if (Math.abs(amount - hoverTarget) > .001) {
        hoverAmounts[i] = scan.reduced ? hoverTarget : MathUtils.damp(amount, hoverTarget, 13, dt)
      }
      const size = Math.fround(1 + .98 * value * resolved.value + .65 * hoverAmounts[i])
      if (previousEmphasis[i] !== value || previousScale[i] !== size) {
        transform.position.copy(site)
        transform.scale.setScalar(nodeRadius * size)
        transform.updateMatrix()
        mesh.setMatrixAt(i, transform.matrix)
        emphasis.setX(i, value)
        previousEmphasis[i] = value
        previousScale[i] = size
        changes = true
      }
      projected.copy(site).applyMatrix4(group.matrixWorld).project(camera)
      const point = projection[i]
      point.x = (projected.x + 1) * width / 2
      point.y = (1 - projected.y) * height / 2
      point.z = site.z
      point.perspective = 1
    }
    if (changes) mesh.instanceMatrix.needsUpdate = emphasis.needsUpdate = true
    if (firstRender) {
      mesh.computeBoundingSphere()
      mesh.boundingSphere!.radius += 2
      firstRender = false
    }

    if (cursor && scan.finalists.length && now - lastPick >= 45) {
      lastPick = now
      pointer.set(cursor[0] / width * 2 - 1, 1 - cursor[1] / height * 2)
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObject(mesh).find(({instanceId}) =>
        instanceId !== undefined && scan.finalists.includes(instanceId))
      hover = hit?.instanceId ?? -1
    }
    composer.render()
    return hover
  }

  return {
    resize,
    render,
    markBounds,
    dispose() {
      medallion.geometry.dispose()
      glass.dispose()
      logo.dispose()
      mesh.dispose()
      dotGeometry.dispose()
      dotMaterial.dispose()
      lineGeometry.dispose()
      lineMaterial.dispose()
      surface.geometry.dispose()
      background.dispose()
      bloom.dispose()
      output.dispose()
      composer.dispose()
      renderer.dispose()
    },
  }
}
