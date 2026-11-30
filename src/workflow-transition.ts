type Point = { x: number; y: number }
export type PlateQuad = [Point, Point, Point, Point]
type Options = {
  opening: HTMLElement
  section: HTMLElement
  stage: HTMLElement
  reduced: MediaQueryList
  holdDemo: (hold: boolean) => void
  getPlate: () => PlateQuad | undefined
  setProgress: (progress: number) => void
  setChapter: (chapter: number) => void
}

function ramp(value: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

const mix = (from: number, to: number, t: number) => from + (to - from) * t

export function initHandoff({opening, section, stage, reduced, holdDemo, getPlate, setProgress, setChapter}: Options) {
  const experience = opening.closest<HTMLElement>('.experience')!
  const pin = experience.querySelector<HTMLElement>('.experience-pin')!
  const results = opening.querySelector<HTMLElement>('#results')!
  const anchor = document.createElement('span')
  anchor.className = 'handoff-anchor'
  const transfer = document.createElement('div')
  transfer.className = 'tender-transfer'
  transfer.hidden = true
  transfer.inert = true
  transfer.setAttribute('aria-hidden', 'true')
  const desktop = matchMedia('(min-width: 1280px)')
  let source: HTMLElement | undefined
  let sourceRect: DOMRect | undefined
  let travel = 1
  let chapterLength = 1
  let frame = 0
  let progress = 0
  let enabled = false
  let skipPickup = false
  let pickupAt = 0
  let readyUntil = 0

  function release() {
    source?.removeAttribute('data-transfer-source')
    source = undefined
    sourceRect = undefined
    transfer.hidden = true
    transfer.replaceChildren()
    holdDemo(false)
  }

  function pick() {
    if (source || results.hidden) return
    const card = [...results.querySelectorAll<HTMLElement>('button.tender')].find(button =>
      !!button.style.inset && getComputedStyle(button).visibility === 'visible' &&
      Number(getComputedStyle(button).opacity) > .95)
    if (!card) return

    source = card
    pickupAt = Math.max(.035, progress)
    sourceRect = card.getBoundingClientRect()
    const copy = card.cloneNode(true) as HTMLButtonElement
    copy.removeAttribute('style')
    copy.removeAttribute('title')
    copy.tabIndex = -1
    transfer.replaceChildren(copy)
    transfer.hidden = false
    card.dataset.transferSource = ''
    holdDemo(true)
  }

  function render() {
    frame = 0
    if (!enabled) return
    const pinRect = pin.getBoundingClientRect()
    const scroll = -experience.getBoundingClientRect().top
    progress = Math.max(0, Math.min(1, scroll / travel))
    const workspaceScroll = scroll - travel
    const chapter = workspaceScroll < chapterLength ? 0 : workspaceScroll < chapterLength * 2 ? 1 : 2
    if (progress <= .001) {
      release()
      skipPickup = false
    } else if (progress < .82 && !skipPickup) {
      pick()
    }
    const hasCard = !!sourceRect
    const movement = ramp(progress, pickupAt, .86)
    const map = 1 - ramp(progress, .10, .82)
    const hero = 1 - ramp(progress, .045, .53)
    const copy = ramp(progress, .29, .89)
    const panel = ramp(progress, hasCard ? .20 : .22, .76)
    const image = ramp(progress, .49, .86)
    const stageRect = stage.getBoundingClientRect()
    let pivotX = .5
    let pivotY = .48

    if (source && sourceRect) {
      // The source remains in layout, so resize/reverse use the same live anchor.
      sourceRect = source.getBoundingClientRect()
      const sx = sourceRect.left - pinRect.left
      const sy = sourceRect.top - pinRect.top
      const w = sourceRect.width
      const h = sourceRect.height
      const offsetX = stageRect.left - pinRect.left
      const offsetY = stageRect.top - pinRect.top
      const plate = getPlate()
      const [tl, tr, br, bl] = plate ?? [
        {x: stageRect.width * .23, y: stageRect.height * .37},
        {x: stageRect.width * .56, y: stageRect.height * .26},
        {x: stageRect.width * .76, y: stageRect.height * .48},
        {x: stageRect.width * .43, y: stageRect.height * .59},
      ]
      const a = mix(1, (tr.x - tl.x) / w, movement)
      const b = mix(0, (tr.y - tl.y) / w, movement)
      const c = mix(0, (bl.x - tl.x) / h, movement)
      const d = mix(1, (bl.y - tl.y) / h, movement)
      const x = mix(sx, offsetX + tl.x, movement)
      const y = mix(sy, offsetY + tl.y, movement)
      transfer.style.width = w + 'px'
      transfer.style.height = h + 'px'
      transfer.style.transform = `matrix(${a}, ${b}, ${c}, ${d}, ${x}, ${y})`
      transfer.style.opacity = String(1 - ramp(progress, .74, .91))
      transfer.hidden = progress <= .001 || progress >= .91
      pivotX = (mix(sx + w / 2, (tl.x + br.x) / 2 + offsetX, movement) - offsetX) / stageRect.width
      pivotY = (mix(sy + h / 2, (tl.y + br.y) / 2 + offsetY, movement) - offsetY) / stageRect.height
    }

    const revealAround = (coordinate: number) => Math.max(.04, Math.min(.96, coordinate)) * 100 + '%'
    pin.style.setProperty('--hero-copy', String(hero))
    pin.style.setProperty('--hero-lift', (-21 * (1 - hero)) + 'px')
    pin.style.setProperty('--hero-map', String(map))
    pin.style.setProperty('--hero-paper', String(1 - ramp(progress, .26, 1)))
    pin.style.setProperty('--workflow-copy', String(copy))
    pin.style.setProperty('--workflow-lift', (20 * (1 - copy)) + 'px')
    pin.style.setProperty('--panel-opacity', String(ramp(progress, .20, .70)))
    pin.style.setProperty('--panel-clip', panel >= 1 ? 'none'
      : `ellipse(${panel * 142}% ${panel * 142}% at ${revealAround(pivotX)} ${revealAround(pivotY)})`)
    pin.style.setProperty('--workflow-image', String(image))
    opening.inert = progress >= .47
    section.inert = progress < .96
    setProgress(progress)
    setChapter(chapter)
    if (!source && progress > 0 && progress < .82 && performance.now() < readyUntil) schedule()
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
    if (enabled) skipPickup = true
    const target = enabled ? anchor : section
    target.scrollIntoView({behavior: 'instant', block: 'start'})
    schedule()
  }

  const resize = new ResizeObserver(measure)
  const appeared = new MutationObserver(() => { readyUntil = performance.now() + 800; schedule() })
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
      appeared.observe(results, {attributes: true, attributeFilter: ['hidden'], subtree: false})
      measure()
      locateAnchor()
    } else {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      resize.disconnect()
      appeared.disconnect()
      release()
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
