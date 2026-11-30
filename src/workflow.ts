import gsap from 'gsap'
import {initHandoff} from './workflow-transition'

const stageLabels = ['Tender discovery', 'Response drafting', 'Pricing analysis']

export function initWorkflow(options?: {holdDemo: (hold: boolean) => void}) {
  const opening = document.querySelector<HTMLElement>('.opening')!
  const section = document.querySelector<HTMLElement>('.workflow')!
  const stage = section.querySelector<HTMLElement>('.workflow-stage')!
  const caption = stage.querySelector<HTMLElement>('.workflow-stage-label')!
  const steps = [...section.querySelectorAll<HTMLDetailsElement>('details')]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let active = Math.max(0, steps.findIndex(step => step.open))
  let visual: Awaited<ReturnType<typeof buildVisual>> | undefined
  let scheduled = false
  let handoff: ReturnType<typeof initHandoff> | undefined
  let handoffProgress = 1
  let chapter = 0
  let workspaceStep = active
  const foldEase = gsap.parseEase('power1.inOut')

  function showStep(index: number) {
    active = index
    caption.textContent = stageLabels[handoffProgress < .93 ? 0 : index]
    visual?.select(index)
  }

  steps.forEach((step, index) => {
    step.querySelector('summary')?.addEventListener('click', () => {
      if (options) workspaceStep = index
    })
    step.addEventListener('toggle', () => {
      if (!step.open) return
      showStep(index)
    })
  })

  const scroll = () => {
    if (scheduled || reduced.matches) return
    scheduled = true
    requestAnimationFrame(() => {
      scheduled = false
      const progress = gsap.utils.clamp(0, 1, (-opening.getBoundingClientRect().top - 12) / (opening.offsetHeight * .8))
      const turn = foldEase(progress)
      opening.style.setProperty('--fold-angle', (turn * -15).toFixed(2) + 'deg')
      opening.style.setProperty('--fold-scale', (1 - .28 * turn).toFixed(3))
      opening.style.setProperty('--fold-opacity', (1 - turn).toFixed(3))
    })
  }
  if (options) {
    handoff = initHandoff({
      opening, section, stage, reduced, holdDemo: options.holdDemo,
      getPlate: () => visual?.handoffQuad(),
      setChapter: next => {
        if (chapter === next) return
        chapter = next
        const index = next === 0 ? workspaceStep : next
        steps[index].open = true
        showStep(index)
      },
      setProgress: progress => {
        handoffProgress = progress
        visual?.handoff(progress)
        caption.textContent = stageLabels[progress < .93 ? 0 : active]
      },
    })
  } else {
    window.addEventListener('scroll', scroll, {passive: true})
    window.addEventListener('resize', scroll, {passive: true})
    reduced.addEventListener('change', scroll)
    scroll()
  }

  const load = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting || reduced.matches) return
    load.disconnect()
    try {
      visual = await buildVisual(stage, reduced, Boolean(options))
      visual.select(active)
      if (options) visual.handoff(handoffProgress)
      handoff?.refresh()
    } catch {
      // The static stage and the workflow steps remain available without WebGL.
    }
  }, {rootMargin: '120px'})
  load.observe(stage)
}

async function buildVisual(stage: HTMLElement, reduced: MediaQueryList, friendly: boolean) {
  const {createWorkflowScene} = await import('./workflow-scene')
  return createWorkflowScene(stage, reduced, friendly)
}
