type Point = { x: number; y: number }
export type PlateQuad = [Point, Point, Point, Point]
export type MapHandoff = {
  canvas: HTMLCanvasElement
  points: readonly Point[]
  groundPoint: (index: number) => Point
}

type Options = {
  opening: HTMLElement
  section: HTMLElement
  stage: HTMLElement
  reduced: MediaQueryList
  map: MapHandoff
  getPlates: () => PlateQuad[] | undefined
  setProgress: (progress: number) => void
  setChapter: (chapter: number) => void
}

function ramp(value: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

const mix = (from: number, to: number, t: number) => from + (to - from) * t

export function initHandoff({opening, section, stage, reduced, map, getPlates, setProgress, setChapter}: Options) {
  const experience = opening.closest<HTMLElement>('.experience')!
  const pin = experience.querySelector<HTMLElement>('.experience-pin')!
  const anchor = document.createElement('span')
  anchor.className = 'handoff-anchor'
  const transfer = document.createElement('canvas')
  transfer.className = 'map-handoff'
  transfer.hidden = true
  transfer.setAttribute('aria-hidden', 'true')
  const ctx = transfer.getContext('2d')
  const desktop = matchMedia('(min-width: 1280px)')
  const grains = map.points.map((_, index) => {
    const plate = index % 3
    const slot = Math.floor(index / 3)
    const grid = (slot * 163) % 357
    const u = (grid % 21 + .5) / 21
    const v = (Math.floor(grid / 21) + .5) / 17
    return {plate, u, v, delay: ((slot * 17) % 61) / 61 * .22, lift: (plate - 1) * 52 - slot % 24}
  })
  let travel = 1
  let chapterLength = 1
  let frame = 0
  let enabled = false

  function drawParticles(progress: number) {
    const opacity = ramp(progress, .025, .19) * (1 - ramp(progress, .69, .91))
    transfer.hidden = !ctx || opacity === 0
    if (!ctx || transfer.hidden) return

    const pinRect = pin.getBoundingClientRect()
    const mapRect = map.canvas.getBoundingClientRect()
    const panel = stage.getBoundingClientRect()
    const viewWidth = pinRect.width
    const viewHeight = pinRect.height
    if (!viewWidth || !viewHeight || !panel.width || !mapRect.width) return
    const density = Math.min(devicePixelRatio, 1.6)
    const width = Math.round(viewWidth * density)
    const height = Math.round(viewHeight * density)
    if (transfer.width !== width || transfer.height !== height) {
      transfer.width = width
      transfer.height = height
    }
    ctx.setTransform(density, 0, 0, density, 0, 0)
    ctx.clearRect(0, 0, viewWidth, viewHeight)
    ctx.globalAlpha = opacity
    const left = panel.left - pinRect.left
    const top = panel.top - pinRect.top
    const mapLeft = mapRect.left - pinRect.left
    const mapTop = mapRect.top - pinRect.top
    const plates = getPlates() ?? [0, 1, 2].map((index): PlateQuad => {
      const [x, y] = [[.25, .40], [.54, .49], [.19, .56]][index]
      return [
        {x: x * panel.width, y: y * panel.height},
        {x: (x + .33) * panel.width, y: (y - .09) * panel.height},
        {x: (x + .49) * panel.width, y: (y + .11) * panel.height},
        {x: (x + .16) * panel.width, y: (y + .20) * panel.height},
      ]
    })

    // Land on the three faces in a fixed arrangement, using the same paths when scrolling back.
    for (const [index, grain] of grains.entries()) {
      const from = map.groundPoint(index)
      if (!from.x && !from.y) continue
      const [a, b, c, d] = plates[grain.plate]
      const x = mix(mix(a.x, b.x, grain.u), mix(d.x, c.x, grain.u), grain.v)
      const y = mix(mix(a.y, b.y, grain.u), mix(d.y, c.y, grain.u), grain.v)
      const move = ramp(progress, .06 + grain.delay, .72 + grain.delay * .22)
      const px = mix(mapLeft + from.x, left + x, move)
      const py = mix(mapTop + from.y, top + y, move) + Math.sin(move * Math.PI) * grain.lift
      const radius = mix(1.15 + index % 4 * .16, 1.4, move)
      ctx.fillStyle = grain.plate === 0 && index % 7 === 0 ? '#d49353' : move < .58 ? '#305747' : '#4b8b72'
      ctx.beginPath()
      ctx.arc(px, py, radius, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  function render() {
    frame = 0
    if (!enabled) return
    const scroll = -experience.getBoundingClientRect().top
    const progress = Math.max(0, Math.min(1, scroll / travel))
    const workspaceScroll = scroll - travel
    const chapter = workspaceScroll < chapterLength ? 0 : workspaceScroll < chapterLength * 2 ? 1 : 2

    const exit = ramp(progress, .035, .63)
    const copy = ramp(progress, .36, .88)
    const panel = ramp(progress, .35, .85)
    pin.style.setProperty('--hero-copy', String(1 - ramp(progress, .14, .62)))
    pin.style.setProperty('--hero-exit', String(exit))
    pin.style.setProperty('--hero-map', String(1 - ramp(progress, .07, .42)))
    pin.style.setProperty('--hero-paper', String(1 - ramp(progress, .26, .90)))
    pin.style.setProperty('--workflow-copy', String(copy))
    pin.style.setProperty('--workflow-lift', (24 * (1 - copy)) + 'px')
    pin.style.setProperty('--panel-opacity', String(ramp(progress, .39, .79)))
    pin.style.setProperty('--panel-clip', panel >= 1 ? 'none'
      : `inset(${(1 - panel) * 27}% ${(1 - panel) * 17}% round 32px)`)
    pin.style.setProperty('--workflow-image', String(ramp(progress, .59, .92)))
    opening.inert = progress >= .47
    section.inert = progress < .96
    setProgress(progress)
    setChapter(chapter)
    drawParticles(progress)
  }

  function schedule() {
    if (enabled && !frame) frame = requestAnimationFrame(render)
  }

  function measure() {
    if (!enabled) return
    travel = Math.round(Math.max(innerHeight * 1.03, 700))
    chapterLength = Math.round(Math.max(innerHeight * .38, 250))
    const stageHeight = Math.max(innerHeight, opening.offsetHeight, section.offsetHeight)
    experience.style.setProperty('--pin-height', stageHeight + 'px')
    experience.style.setProperty('--handoff-travel', travel + 'px')
    experience.style.setProperty('--workflow-travel', chapterLength * 2.85 + 'px')
    schedule()
  }

  function locateAnchor() {
    if (location.hash !== '#smartbot') return
    const target = enabled ? anchor : section
    target.scrollIntoView({behavior: 'instant', block: 'start'})
    schedule()
  }

  const resize = new ResizeObserver(measure)
  function configure() {
    const next = desktop.matches && !reduced.matches
    if (next === enabled) return
    enabled = next
    if (enabled) {
      section.removeAttribute('id')
      anchor.id = 'smartbot'
      experience.prepend(anchor)
      pin.append(transfer)
      experience.dataset.handoff = ''
      resize.observe(opening)
      resize.observe(section)
      measure()
      locateAnchor()
    } else {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      resize.disconnect()
      opening.inert = false
      section.inert = false
      delete experience.dataset.handoff
      anchor.remove()
      section.id = 'smartbot'
      transfer.remove()
      setProgress(1)
      setChapter(0)
      locateAnchor()
    }
  }

  window.addEventListener('scroll', schedule, {passive: true})
  window.addEventListener('resize', measure, {passive: true})
  window.addEventListener('hashchange', locateAnchor)
  reduced.addEventListener('change', configure)
  desktop.addEventListener('change', configure)
  configure()
  return {refresh: schedule}
}
