import {
  AmbientLight, BoxGeometry, Color, DirectionalLight, EdgesGeometry, ExtrudeGeometry, Group,
  LineBasicMaterial, LineLoop, LineSegments, MathUtils, Mesh, MeshPhysicalMaterial,
  OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Shape, Vector3, WebGLRenderer, BufferGeometry,
} from 'three'
import type { PlateQuad } from './workflow-transition'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const faceShader = /* glsl */ `
  varying vec2 vUv;
  uniform float mode;
  uniform float emphasis;
  uniform float time;
  uniform bool friendly;
  uniform vec3 accent;

  float rect(vec2 p, vec2 center, vec2 size) {
    vec2 d = abs(p - center) - size;
    return 1.0 - smoothstep(0.0, .007, max(d.x, d.y));
  }
  float line(float d, float w) { return 1.0 - smoothstep(w, w + .008, abs(d)); }

  void main() {
    vec2 uv = vUv;
    vec2 metric = vec2(3.25, 2.25);
    vec2 corner = max(abs(uv - .5) * metric - (metric * .5 - .30), 0.0);
    if (friendly && length(corner) > .30) discard;
    vec2 p = (uv - .5) * vec2(1.4, 1.0);
    float cycle = time * 1.04719755;
    float radius = length(p);
    vec2 grid = abs(fract(uv * 18.0) - .5);
    float points = (1.0 - smoothstep(.034, .10, length(grid))) * .19;
    float marks = 0.0;
    float signal = 0.0;
    if (mode < .5) {
      marks = max(line(radius - .14, .001), max(line(radius - .245, .002), line(radius - .36, .002)));
      marks = max(marks, max(line(p.x, .002), line(p.y, .002)) * (1.0 - step(.39, radius)) * .47);
      float angle = atan(p.y, p.x);
      float sweep = pow(.5 + .5 * cos(angle - (friendly ? cycle : time * .6)), 19.0);
      signal = sweep * (1.0 - smoothstep(.28, .405, radius)) * .78;
      signal += 1.0 - smoothstep(.015, .028, length(p - vec2(.17, .13)));
      signal += 1.0 - smoothstep(.012, .025, length(p - vec2(-.24, -.10)));
      signal += 1.0 - smoothstep(.009, .018, length(p - vec2(.31, -.19)));
    } else if (mode < 1.5) {
      marks = rect(uv, vec2(.51,.50), vec2(.26,.38)) - rect(uv, vec2(.51,.50), vec2(.25,.365));
      marks = max(marks, rect(uv, vec2(.48,.69), vec2(.15,.009)));
      marks = max(marks, rect(uv, vec2(.49,.57), vec2(.16,.007)) * .65);
      marks = max(marks, rect(uv, vec2(.48,.48), vec2(.15,.007)) * .65);
      marks = max(marks, rect(uv, vec2(.445,.39), vec2(.115,.007)) * .65);
      signal = rect(uv, vec2(.58,.27), vec2(.09,.012)) + rect(uv, vec2(.645,.32), vec2(.026,.008));
      if (friendly) {
        // Move a highlight down the draft, with a soft reset at the margin.
        float scan = fract(time / 6.0);
        float y = mix(.78, .30, scan);
        float ink = line(uv.y - y, .012) * step(.29, uv.x) * (1.0 - step(.69, uv.x));
        signal = signal * .52 + ink * sin(scan * 3.14159265) * .62;
        marks *= 1.0 - .25 * sin(scan * 3.14159265) * (1.0 - smoothstep(y - .07, y + .12, uv.y));
      }
    } else {
      marks = max(rect(uv, vec2(.5,.23), vec2(.34,.003)), rect(uv, vec2(.163,.49), vec2(.003,.263)));
      for (int i = 0; i < 5; i++) {
        float n = float(i);
        float height = .065 + .027 * n + sin(n * 1.42) * .025;
        if (friendly) height *= .78 + .22 * cos(cycle - n * .42);
        signal = max(signal, rect(uv, vec2(.25 + n * .115,.25 + height), vec2(.031,height)) * (.38 + n * .14));
      }
      marks = max(marks, rect(uv, vec2(.55,.668), vec2(.27,.003)) * .48);
    }
    float glass = pow(max(0.0, 1.0 - abs(uv.x + uv.y - .95)), 7.0);
    vec3 color = friendly
      ? vec3(.046,.18,.126) + glass * vec3(.041,.085,.056)
      : vec3(.024,.115,.084) + glass * vec3(.09,.25,.16);
    color += vec3(.49,.81,.67) * (points * .21 + marks * (.20 + .25 * emphasis));
    color += accent * signal * (.23 + .77 * emphasis);
    gl_FragColor = vec4(color, .83);
    #include <colorspace_fragment>
  }
`

const ring = (radius: number, color: string, opacity: number) => {
  const points = Array.from({length: 128}, (_, index) => {
    const angle = index * Math.PI / 64
    return new Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius)
  })
  return new LineLoop(new BufferGeometry().setFromPoints(points),
    new LineBasicMaterial({color, transparent: true, opacity}))
}

function roundedOutline(width: number, height: number, radius: number) {
  const x = width / 2
  const y = height / 2
  const shape = new Shape()
  shape.moveTo(-x + radius, -y)
  shape.lineTo(x - radius, -y)
  shape.quadraticCurveTo(x, -y, x, -y + radius)
  shape.lineTo(x, y - radius)
  shape.quadraticCurveTo(x, y, x - radius, y)
  shape.lineTo(-x + radius, y)
  shape.quadraticCurveTo(-x, y, -x, y - radius)
  shape.lineTo(-x, -y + radius)
  shape.quadraticCurveTo(-x, -y, -x + radius, -y)
  shape.closePath()
  return shape
}

export function createWorkflowScene(stage: HTMLElement, reduced: MediaQueryList, friendly: boolean) {
  const canvas = stage.querySelector<HTMLCanvasElement>('canvas')!
  const renderer = new WebGLRenderer({canvas, alpha: true, antialias: true})
  const scene = new Scene()
  const camera = new OrthographicCamera(-6, 6, 4, -4, .1, 60)
  camera.position.set(8, 9, 11)
  camera.lookAt(0, .15, 0)
  const key = new DirectionalLight('#d9ffe9', 3.0)
  key.position.set(-2, 8, 6)
  scene.add(key, new AmbientLight('#a3d4bb', 1.65))

  const base = new Group()
  base.position.y = -1.35
  if (friendly) base.add(ring(3.23, '#42745f', .12))
  else base.add(ring(3.23, '#a7e4c1', .22), ring(3.65, '#a7e4c1', .10), ring(4.03, '#a7e4c1', .075))
  scene.add(base)

  const stack = new Group()
  scene.add(stack)
  const rounded = roundedOutline(3.39, 2.39, .37)
  const slab = friendly
    ? new ExtrudeGeometry(rounded, {depth: .091, bevelEnabled: true, bevelThickness: .017,
      bevelSize: .028, bevelSegments: 3, curveSegments: 12}).rotateX(-Math.PI / 2).translate(0, -.0455, 0)
    : new BoxGeometry(3.45, .125, 2.45)
  const face = new PlaneGeometry(3.25, 2.25).rotateX(-Math.PI / 2)
  const edgeShape = friendly
    ? new BufferGeometry().setFromPoints(rounded.getPoints(12).map(({x, y}) => new Vector3(x, .065, -y)))
    : new EdgesGeometry(slab)
  const accents = ['#83f3bc', '#b5f0e0', '#ffc27c']
  const targets = [
    [-.12, 1.18, .04, -.19, 1.22],
    [1.12, -.13, -.79, .14, .88],
    [-1.08, -.82, .62, -.24, .89],
  ]
  const layers = accents.map((color, index) => {
    const layer = new Group()
    const plate = new Mesh(slab, new MeshPhysicalMaterial({
      color: friendly ? '#217455' : '#176447', roughness: friendly ? .48 : .31,
      metalness: .04, clearcoat: friendly ? .45 : 1, transparent: true, opacity: .79,
    }))
    const edgeMaterial = new LineBasicMaterial({color, transparent: true, opacity: .82})
    const edges = friendly ? new LineLoop(edgeShape, edgeMaterial) : new LineSegments(edgeShape, edgeMaterial)
    const graphic = new Mesh(face, new ShaderMaterial({
      vertexShader, fragmentShader: faceShader, transparent: true, depthWrite: false,
      uniforms: {
        mode: {value: index}, time: {value: 0}, friendly: {value: friendly},
        emphasis: {value: 0}, accent: {value: new Color(color)},
      },
    }))
    graphic.position.y = .072
    layer.add(plate, edges, graphic)
    stack.add(layer)
    return { layer, graphic, edges }
  })

  let active = 0
  let transferProgress = 1
  let stageWidth = 0
  let stageHeight = 0
  const transferYaw = -.22
  const basePose = new Group()
  basePose.rotation.y = transferYaw
  const poses = targets.map(([x, y, z, turn, scale]) => {
    const pose = new Group()
    basePose.add(pose)
    pose.position.set(x, y, z)
    pose.rotation.y = turn
    pose.scale.setScalar(scale)
    return pose
  })
  basePose.updateMatrixWorld(true)
  let frame = 0
  let visible = false
  let previous: number | undefined
  let rendered = false

  function render(now: number) {
    frame = 0
    const dt = previous === undefined ? 1 : Math.min(.06, (now - previous) / 1000)
    previous = now
    const quiet = reduced.matches
    const time = quiet ? 0 : now / 1000
    const inHandoff = transferProgress < 1
    const settle = MathUtils.smoothstep(transferProgress, .93, 1)
    stack.rotation.y = transferYaw + (inHandoff ? settle : 1) * Math.sin(time * .62) * .075
    layers.forEach(({layer, graphic, edges}, index) => {
      const order = (index - active + layers.length) % layers.length
      const prominent = order === 0
      const [x, y, z, turn, scale] = inHandoff
        ? targets[index].map((from, i) => MathUtils.lerp(from, targets[order][i], settle))
        : targets[order]
      const move = (value: number, target: number) => quiet || inHandoff ? target : MathUtils.damp(value, target, 7.5, dt)
      layer.position.set(move(layer.position.x, x), move(layer.position.y, y), move(layer.position.z, z))
      layer.rotation.y = move(layer.rotation.y, turn)
      layer.scale.setScalar(move(layer.scale.x, scale))
      edges.material.opacity = move(edges.material.opacity, prominent ? (friendly ? .65 : .94) : .34)
      graphic.material.uniforms.time.value = time
      const highlight = graphic.material.uniforms.emphasis
      highlight.value = move(highlight.value, inHandoff ? MathUtils.lerp(Number(index === 0), Number(prominent), settle) : Number(prominent))
    })
    renderer.render(scene, camera)
    if (!rendered) {
      stage.dataset.rendered = ''
      rendered = true
    }
    if (visible && !quiet && !document.hidden && (!friendly || transferProgress > 0)) wake()
  }

  function wake() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(render)
  }

  function resize() {
    const {width, height} = stage.getBoundingClientRect()
    if (!width || !height) return
    stageWidth = width
    stageHeight = height
    const aspect = width / height
    const halfHeight = Math.max(3.65, 4.1 / aspect)
    camera.left = -halfHeight * aspect
    camera.right = halfHeight * aspect
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
    renderer.setSize(width, height, false)
    wake()
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    previous = undefined
    wake()
  })
  const size = new ResizeObserver(resize)
  size.observe(stage)
  intersection.observe(stage)
  document.addEventListener('visibilitychange', wake)
  reduced.addEventListener('change', wake)
  canvas.addEventListener('webglcontextlost', () => {
    visible = false
    delete stage.dataset.rendered
  })
  window.addEventListener('pagehide', event => {
    if (event.persisted) return
    if (frame) cancelAnimationFrame(frame)
    size.disconnect()
    intersection.disconnect()
    document.removeEventListener('visibilitychange', wake)
    reduced.removeEventListener('change', wake)
    slab.dispose()
    face.dispose()
    edgeShape.dispose()
    base.children.forEach(child => {
      if (child instanceof LineLoop) {
        child.geometry.dispose()
        child.material.dispose()
      }
    })
    layers.forEach(({layer, graphic, edges}) => {
      const plate = layer.children[0] as Mesh<BufferGeometry, MeshPhysicalMaterial>
      plate.material.dispose()
      graphic.material.dispose()
      edges.material.dispose()
    })
    renderer.dispose()
  })
  resize()
  return {
    select(index: number) { active = index; wake() },
    handoff(progress: number) { transferProgress = progress; wake() },
    handoffQuads(): PlateQuad[] | undefined {
      if (!stageWidth || !stageHeight) return
      camera.updateMatrixWorld()
      const point = new Vector3()
      return poses.map((pose): PlateQuad => {
        const project = (x: number, z: number) => {
          point.set(x, .072, z).applyMatrix4(pose.matrixWorld).project(camera)
          return {x: (1 + point.x) * stageWidth / 2, y: (1 - point.y) * stageHeight / 2}
        }
        return [project(-1.625, -1.125), project(1.625, -1.125), project(1.625, 1.125), project(-1.625, 1.125)]
      })
    },
  }
}
