import { gsap } from 'gsap'

type Point = [number, number]
type Projection = {x: number; y: number}

export function playSiteIntro({
  anchors, groups, projection, map, ready, reduced, onFinish,
}: {
  anchors: Point[]
  groups: number[]
  projection: Projection[]
  map: HTMLCanvasElement
  ready: Promise<unknown>
  reduced: MediaQueryList
  onFinish: () => void
}) {
  const surface = document.createElement('canvas')
  const context = surface.getContext('2d')
  if (!context) {
    onFinish()
    return
  }

  surface.className = 'site-intro'
  surface.setAttribute('aria-hidden', 'true')
  document.body.append(surface)
  const logo = new Image()
  logo.src = new URL('smartender-logo.svg', document.baseURI).href
  const motion = {pulse: 0, spread: 0, opacity: 1}
  let finished = false
  let width = 0
  let height = 0
  let startTimer = 0
  let timeline: gsap.core.Timeline | undefined

  function finish() {
    if (finished) return
    finished = true
    clearTimeout(startTimer)
    timeline?.kill()
    surface.remove()
    window.removeEventListener('scroll', interrupt)
    window.removeEventListener('pagehide', finish)
    document.removeEventListener('pointerdown', finish, true)
    document.removeEventListener('keydown', finish, true)
    reduced.removeEventListener('change', finish)
    onFinish()
  }

  function interrupt() {
    if (scrollY > 2) finish()
  }

  function draw() {
    if (width !== innerWidth || height !== innerHeight) {
      width = innerWidth
      height = innerHeight
      const density = Math.min(devicePixelRatio, 1.75)
      surface.width = Math.round(width * density)
      surface.height = Math.round(height * density)
      context!.setTransform(density, 0, 0, density, 0, 0)
    }
    const ctx = context!
    ctx.clearRect(0, 0, width, height)
    ctx.globalAlpha = 1
    const size = Math.min(132, width * .27)
    const centerX = width / 2
    const centerY = height / 2
    const {spread, pulse, opacity} = motion
    if (logo.naturalWidth) {
      ctx.globalAlpha = 1 - Math.min(1, spread * 2.5)
      ctx.drawImage(logo, centerX - size / 2, centerY - size / 2, size, size)
    }
    for (let i = 0; i < anchors.length; i++) {
      const [x, y] = anchors[i]
      const distance = Math.abs(pulse - i)
      const glow = Math.max(0, 1 - distance / 1.55) * (1 - spread)
      if (glow <= .01) continue
      ctx.globalAlpha = .31 * glow
      ctx.fillStyle = '#efad62'
      ctx.beginPath()
      ctx.arc(centerX + x * size, centerY + y * size, 5.1 + 9 * glow, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = glow
      ctx.fillStyle = '#11a06b'
      ctx.beginPath()
      ctx.arc(centerX + x * size, centerY + y * size, 3.7 + 3.9 * glow, 0, Math.PI * 2)
      ctx.fill()
    }
    if (spread <= 0) return

    const mapBounds = map.getBoundingClientRect()
    ctx.fillStyle = '#255e48'
    for (let i = 0; i < projection.length; i++) {
      const [x, y] = anchors[groups[i]]
      const {x: mapX, y: mapY} = projection[i]
      const delay = ((i * 29) % 113) / 113 * .28
      const p = Math.max(0, Math.min(1, (spread - delay) / (1 - delay)))
      if (!p) continue
      const ease = p * p * (3 - 2 * p)
      const arc = Math.sin(p * Math.PI) * (16 + i % 11 * 4)
      const startX = centerX + x * size
      const startY = centerY + y * size
      const px = startX + (mapBounds.left + mapX - startX) * ease
      const py = startY + (mapBounds.top + mapY - startY) * ease - arc
      const radius = (1.17 + i % 5 * .13)
      ctx.globalAlpha = (.46 + (i % 7) * .05) * Math.min(1, p * 6) * opacity
      ctx.beginPath()
      ctx.arc(px, py, radius, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  window.addEventListener('scroll', interrupt, {passive: true})
  window.addEventListener('pagehide', finish, {once: true})
  document.addEventListener('pointerdown', finish, {capture: true, once: true})
  document.addEventListener('keydown', finish, {capture: true, once: true})
  reduced.addEventListener('change', finish)
  draw()
  const deadline = new Promise<void>(resolve => { startTimer = window.setTimeout(resolve, 1350) })
  const logoReady = logo.decode().then(() => { if (!finished) draw() })
  const assets = Promise.allSettled([logoReady, ready, document.fonts.ready])
  void Promise.race([assets, deadline]).then(() => {
    clearTimeout(startTimer)
    if (finished) return
    timeline = gsap.timeline({onUpdate: draw, onComplete: finish})
    timeline
      .to(motion, {pulse: anchors.length + 1, duration: .84, ease: 'none'})
      .to(motion, {spread: 1, duration: 1.06, ease: 'none'}, .67)
      .to(motion, {opacity: 0, duration: .26}, 1.56)
      .to(surface, {opacity: 0, duration: .46, ease: 'sine.inOut'}, 1.29)
  })
}
