import {
  BoxGeometry, Color, CylinderGeometry, DirectionalLight, DynamicDrawUsage,
  HemisphereLight, InstancedBufferAttribute, InstancedMesh, MathUtils, Mesh,
  MeshStandardMaterial, Object3D, OrthographicCamera, Plane, PlaneGeometry, Raycaster,
  Scene, ShaderMaterial, ShadowMaterial, Sphere, Vector2, Vector3, WebGLRenderer, VSMShadowMap,
} from 'three'
import type { Point, Scan, ScreenPoint } from './network-three'

type Site = { home: Point }

export function createIsometricNetwork(canvas: HTMLCanvasElement, nodes: Site[], hub: Point) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = VSMShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new Scene()
  const camera = new OrthographicCamera(-100, 100, 65, -65, .1, 500)
  const key = new DirectionalLight('#fff0dc', 2.05)
  key.position.set(-40, 122, 32)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.radius = 4
  key.shadow.blurSamples = 8
  Object.assign(key.shadow.camera, { left: -72, right: 72, top: 66, bottom: -66, near: 12, far: 230 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = .105
  key.shadow.bias = -.00015
  const fill = new DirectionalLight('#cfeade', .54)
  fill.position.set(34, 30, 50)
  scene.add(key, fill, new HemisphereLight('#fbfff1', '#8ba694', 1.48))

  const [hubX, hubZ] = hub
  const surfaceY = .26
  const ground = new Mesh(new PlaneGeometry(310, 300), new ShadowMaterial({ opacity: .20, color: '#445357' }))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -.18
  ground.receiveShadow = true
  scene.add(ground)

  const sites = nodes.map(({home: [x, z]}) => new Vector2(x - hubX, z - hubZ))
  const radial = sites.map(site => site.length())
  const extent = Math.max(...radial)
  const wakeSamples = Array.from({length: 5}, () => new Vector2())
  const wakeOpacity = {value: 0}
  const scanFront = {value: -50}
  const scanLight = {value: 0}
  const wakePlane = new Mesh(
    new PlaneGeometry(540, 540).rotateX(-Math.PI / 2),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { wakeSamples: {value: wakeSamples}, wakeOpacity, scanFront, scanLight },
      vertexShader: /* glsl */ `
        varying vec2 floorPoint;
        void main() {
          floorPoint = position.xz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 floorPoint;
        uniform vec2 wakeSamples[5];
        uniform float wakeOpacity;
        uniform float scanFront;
        uniform float scanLight;
        void main() {
          vec2 cell = (fract(floorPoint / 1.32 + .5) - .5) * 1.32;
          float radius = length(cell);
          float dotSoft = 1.0 - smoothstep(.19, .32 + .55 * fwidth(radius), radius);
          float wake = 0.0;
          for (int i = 0; i < 5; i++) {
            vec2 delta = floorPoint - wakeSamples[i];
            wake = max(wake, exp(-dot(delta, delta) / (75.0 + float(i) * 15.0)) * (1.0 - float(i) * .15));
          }
          float dots = dotSoft * wake * wakeOpacity * .92;
          vec3 light = mix(vec3(.035, .47, .32), vec3(.34, .81, .65), smoothstep(.10, .31, radius));
          float band = length(floorPoint) - scanFront;
          float core = exp(-pow(band / .48, 2.0));
          float aura = exp(-pow(band / 2.7, 2.0));
          float ring = (core * .64 + aura * .24) * scanLight;
          vec3 scanColor = mix(vec3(.83, .22, .026), vec3(1.0, .70, .30), core * .62);
          vec3 color = mix(light, scanColor, ring / max(.001, dots + ring));
          gl_FragColor = vec4(color, 1.0 - (1.0 - dots) * (1.0 - ring));
          #include <colorspace_fragment>
        }
      `,
    }),
  )
  wakePlane.position.y = -.12
  scene.add(wakePlane)

  const dot = new InstancedMesh(
    new CylinderGeometry(.22, .22, .16, 8),
    new MeshStandardMaterial({ color: '#75868a', roughness: .64 }),
    sites.length,
  )
  const dotPulse = new InstancedBufferAttribute(new Float32Array(sites.length), 1).setUsage(DynamicDrawUsage)
  dot.geometry.setAttribute('dotPulse', dotPulse)
  dot.material.onBeforeCompile = shader => {
    shader.uniforms.scanFront = scanFront
    shader.uniforms.attraction = { value: wakeSamples[0] }
    shader.uniforms.wakeOpacity = wakeOpacity
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float dotPulse; varying float vDotPulse;
        uniform float scanFront;
        uniform float wakeOpacity;
        uniform vec2 attraction;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vDotPulse = dotPulse;
        vec2 origin = instanceMatrix[3].xz;
        vec2 toCursor = attraction - origin;
        float cursorDistance = length(toCursor);
        float pull = (1.0 - smoothstep(.0, 16.0, cursorDistance)) * wakeOpacity;
        float recoil = exp(-pow((length(origin) - scanFront) / 3.8, 2.0));
        vec2 outward = origin / max(length(origin), .1);
        transformed.xz *= 1.0 + .30 * dotPulse;
        transformed.xz += toCursor * pull * .66 + outward * recoil * 2.05;
        transformed.y += recoil * 1.12 + pull * .42;`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying float vDotPulse;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(.94, .38, .062) * vDotPulse * .66;`)
  }
  const columnGeometry = new BoxGeometry(1, 1, 1)
  const energy = new InstancedBufferAttribute(new Float32Array(sites.length), 1).setUsage(DynamicDrawUsage)
  columnGeometry.setAttribute('energy', energy)
  const columnMaterial = new MeshStandardMaterial({ roughness: .31, metalness: .15 })
  columnMaterial.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
 attribute float energy; varying float vEnergy; varying float vColumn;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
 vEnergy = energy; vColumn = position.y + .5;`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
 varying float vEnergy; varying float vColumn;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float tip = pow(vColumn, 2.0);
        vec3 amberLight = vec3(.49, .22, .05) * (.28 + tip * .31);
        vec3 greenLight = vec3(.05, .78, .39) * (.24 + (1.0 - tip) * .26);
        totalEmissiveRadiance += mix(amberLight, greenLight * (1.0 + .42 * max(vEnergy - 1.0, 0.0)), min(vEnergy, 1.0));`)
  }
  const columns = new InstancedMesh(columnGeometry, columnMaterial, sites.length)
  columns.instanceMatrix.setUsage(DynamicDrawUsage)
  columns.frustumCulled = false
  columns.castShadow = true
  columns.receiveShadow = true
  scene.add(dot, columns)

  const transform = new Object3D()
  const amber = new Color('#fda747')
  const flash = new Color('#ffd18a')
  const jade = new Color('#25a876')
  const shade = new Color()
  const lastColors = new Float32Array(sites.length).fill(-1)
  const beamMaterial = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { intensity: {value: 1} },
    vertexShader: /* glsl */ `
      varying vec2 beamUv;
      void main() {
        beamUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 beamUv;
      uniform float intensity;
      void main() {
        float spread = mix(.13, .34, 1.0 - beamUv.y);
        float plume = exp(-pow((beamUv.x - .5) / spread, 2.0) * 2.25);
        float envelope = smoothstep(0.0, .14, beamUv.y) * (1.0 - smoothstep(.78, 1.0, beamUv.y));
        gl_FragColor = vec4(.16, 1.0, .65, plume * envelope * intensity * .25);
        #include <colorspace_fragment>
      }
    `,
  })
  const beams = new InstancedMesh(new PlaneGeometry(1, 1), beamMaterial, 5)
  beams.count = 0
  beams.frustumCulled = false
  beams.instanceMatrix.setUsage(DynamicDrawUsage)
  const spill = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: beamMaterial.vertexShader,
    fragmentShader: /* glsl */ `
      varying vec2 beamUv;
      void main() {
        vec2 delta = (beamUv - .5) * 2.0;
        float glow = exp(-dot(delta, delta) * 4.7) * (1.0 - smoothstep(.73, 1.0, length(delta)));
        gl_FragColor = vec4(.11, .94, .50, glow * .28);
        #include <colorspace_fragment>
      }
    `,
  }), 5)
  spill.count = 0
  spill.frustumCulled = false
  spill.instanceMatrix.setUsage(DynamicDrawUsage)
  scene.add(beams, spill)

  const heights = new Float32Array(sites.length)
  const widths = new Float32Array(sites.length)
  const columnWidth = .55
  const scanningWidth = .31
  let firstRender = true
  const scoreHeight = 1.77
  sites.forEach(({x, y: z}, i) => {
    transform.position.set(x, surfaceY + .10, z)
    transform.updateMatrix()
    dot.setMatrixAt(i, transform.matrix)
    columns.setColorAt(i, amber)
  })
  dot.instanceMatrix.needsUpdate = true
  columns.instanceColor!.setUsage(DynamicDrawUsage)
  // A fixed bound covers the tallest possible column for raycasting.
  columns.boundingSphere = new Sphere(new Vector3(0, 8, 0), 75)
  const pointer = new Vector2()
  const raycaster = new Raycaster()
  const cursorOnFloor = new Vector3()
  const floor = new Plane(new Vector3(0, 1, 0), .12)
  const wakeTarget = new Vector2()
  let hasWake = false
  const projected = new Vector3()
  const markBounds = { x: 0, y: 0, radius: 0 }
  let width = 1
  let height = 1
  const pitch = .61548
  const yaw = -.34
  const cameraRadius = 200
  camera.position.set(Math.sin(yaw) * Math.cos(pitch) * cameraRadius,
    Math.sin(pitch) * cameraRadius, Math.cos(yaw) * Math.cos(pitch) * cameraRadius)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  let lastFrame: number | undefined
  let lastPick = -Infinity
  let hover = -1

  function resize(nextWidth: number, nextHeight: number, center: Point, zoom: number) {
    width = nextWidth
    height = nextHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7, Math.sqrt(2_800_000 / (width * height))))
    renderer.setSize(width, height, false)
    camera.left = -center[0] / zoom
    camera.right = (width - center[0]) / zoom
    camera.top = center[1] / zoom
    camera.bottom = (center[1] - height) / zoom
    camera.updateProjectionMatrix()
  }

  function render(now: number, cursor: Point | undefined, scan: Scan, projection: ScreenPoint[]) {
    const dt = Math.min(.08, lastFrame === undefined ? 1 / 60 : (now - lastFrame) / 1000)
    lastFrame = now
    const showWake = Boolean(cursor && !scan.reduced)
    if (cursor && showWake) {
      pointer.set(cursor[0] / width * 2 - 1, 1 - cursor[1] / height * 2)
      raycaster.setFromCamera(pointer, camera)
      if (raycaster.ray.intersectPlane(floor, cursorOnFloor)) {
        wakeTarget.set(cursorOnFloor.x, cursorOnFloor.z)
        if (!hasWake) {
          wakeSamples.forEach(sample => sample.copy(wakeTarget))
          hasWake = true
        }
      }
    }
    wakeOpacity.value = scan.reduced ? 0 : MathUtils.damp(wakeOpacity.value, showWake ? 1 : 0, showWake ? 7 : 4, dt)
    if (!showWake && wakeOpacity.value < .008) hasWake = false
    if (hasWake) wakeSamples.forEach((sample, i) => {
      const ahead = wakeSamples[i - 1] ?? wakeTarget
      sample.lerp(ahead, 1 - Math.exp(-(10 - i * .9) * dt))
    })
    beamMaterial.uniforms.intensity.value = scan.reduced ? 1 : .96 + .055 * Math.sin(now * .0014)

    const scanning = scan.progress >= 0
    const results = scan.finalists.length > 0
    const front = scanning ? scan.progress * (extent + 14) - 4 : -50
    scanFront.value = front
    scanLight.value = scanning ? MathUtils.smoothstep(front, 0, 9) * (1 - MathUtils.smoothstep(front, extent - 2, extent + 10)) : 0
    if (!cursor || !results) hover = -1
    let geometryChanged = false
    let colorsChanged = false
    let dotsChanged = false
    for (const [i, {x, y: z}] of sites.entries()) {
      const score = scan.scores[i]
      const finalist = results && scan.emphasis[i] > 0
      const candidate = scanning && scan.ranks[i] < scan.priorCutoff
      const offset = front - radial[i]
      const crest = scanning ? Math.exp(-((offset / 3.8) ** 2)) : 0
      const dotSignal = Math.fround(Math.round(crest * 20) / 20)
      if (dotPulse.getX(i) !== dotSignal) {
        dotPulse.setX(i, dotSignal)
        dotsChanged = true
      }
      // A crest tests the still-eligible columns before the new cutoff settles.
      const carry = finalist ? 1 : Math.max(scan.emphasis[i], candidate ? crest : 0)
      const targetHeight = score * scoreHeight * carry
      const h = heights[i]
      const targetWidth = finalist ? columnWidth : scanningWidth
      const w = widths[i]
      if (firstRender || Math.abs(targetHeight - h) > .006 || Math.abs(targetWidth - w) > .003) {
        const raised = scan.reduced ? targetHeight : MathUtils.damp(h, targetHeight, targetHeight > h ? 19 : 12, dt)
        heights[i] = raised
        widths[i] = firstRender || scan.reduced ? targetWidth : MathUtils.damp(w, targetWidth, 15, dt)
        transform.position.set(x, surfaceY + raised / 2, z)
        const visible = raised > .035
        const footing = visible ? widths[i] : .001
        transform.scale.set(footing, Math.max(.001, raised), footing)
        transform.updateMatrix()
        columns.setMatrixAt(i, transform.matrix)
        geometryChanged = true
      }
      const tint = finalist ? (i === hover ? 3 : 2) : Math.round(crest * 24) / 24
      if (lastColors[i] !== tint) {
        shade.copy(finalist ? jade : amber)
        if (!finalist) shade.lerp(flash, tint)
        columns.setColorAt(i, shade)
        energy.setX(i, finalist ? (i === hover ? 1.5 : 1) : 0)
        lastColors[i] = tint
        colorsChanged = true
      }
      projected.set(x, surfaceY + (finalist ? Math.max(heights[i], targetHeight) : heights[i]), z).project(camera)
      const point = projection[i]
      point.x = (projected.x + 1) * width / 2
      point.y = (1 - projected.y) * height / 2
      point.z = projected.z
      point.perspective = 1
    }
    firstRender = false
    if (geometryChanged) {
      columns.instanceMatrix.needsUpdate = true
      renderer.shadowMap.needsUpdate = true
    }
    if (colorsChanged) columns.instanceColor!.needsUpdate = energy.needsUpdate = true
    if (dotsChanged) dotPulse.needsUpdate = true
    if (beams.count !== scan.finalists.length || (results && geometryChanged)) {
      beams.count = spill.count = scan.finalists.length
      scan.finalists.forEach((id, i) => {
        const site = sites[id]
        const beamHeight = heights[id] + 1.6
        transform.position.set(site.x, surfaceY + beamHeight * .5 - .48, site.y)
        transform.rotation.y = yaw
        transform.scale.set(6.2, beamHeight, 1)
        transform.updateMatrix()
        beams.setMatrixAt(i, transform.matrix)
        transform.position.set(site.x, .06, site.y)
        transform.rotation.y = 0
        transform.scale.set(9.2, 1, 9.2)
        transform.updateMatrix()
        spill.setMatrixAt(i, transform.matrix)
      })
      transform.rotation.y = 0
      beams.instanceMatrix.needsUpdate = spill.instanceMatrix.needsUpdate = true
    }

    if (cursor && results && now - lastPick >= 45) {
      lastPick = now
      pointer.set(cursor[0] / width * 2 - 1, 1 - cursor[1] / height * 2)
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObject(columns).find(({instanceId}) =>
        instanceId !== undefined && scan.finalists.includes(instanceId))
      hover = hit?.instanceId ?? -1
    }
    renderer.render(scene, camera)
    return hover
  }

  return {
    resize, render, markBounds,
    projectScore(i: number, score: number) {
      const site = sites[i]
      projected.set(site.x, surfaceY + score * scoreHeight, site.y).project(camera)
      return { x: (projected.x + 1) * width / 2, y: (1 - projected.y) * height / 2 }
    },
    dispose() {
      for (const mesh of [ground, wakePlane, dot, columns, beams, spill]) {
        mesh.geometry.dispose()
        for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) material.dispose()
      }
      spill.dispose()
      beams.dispose()
      dot.dispose()
      columns.dispose()
      key.shadow.dispose()
      renderer.dispose()
    },
  }
}
