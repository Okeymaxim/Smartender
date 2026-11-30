import { gsap } from 'gsap'
import '@fontsource-variable/inter'
import '@fontsource-variable/unbounded'
import type { createIsometricNetwork } from './network-isometric'
import type { createTenderNetwork, Point } from './network-three'
import { playSiteIntro } from './site-intro'

type Tender = { home: Point; depth: number; group: number }

const canvas = document.querySelector<HTMLCanvasElement>('#network')!
const ctx = canvas.getContext('2d')
// Mainland outline and Lesotho enclave from Natural Earth Admin 0, 1:110m.
const outline: Point[] = [
  [5.0, 50.73], [7.62, 47.77], [9.77, 49.41], [10.69, 51.96], [13.14, 52.4], [16.57, 53.52],
  [19.51, 53.09], [24.38, 50.04], [24.39, 27.98], [25.86, 28.88], [29.1, 34.55], [28.59, 38.19],
  [29.81, 40.29], [33.72, 39.68], [36.45, 37.01], [39.04, 35.22], [40.37, 32.36], [43.04, 30.97],
  [45.34, 31.7], [47.95, 33.37], [52.39, 33.67], [55.88, 32.28], [56.43, 30.41], [57.39, 27.56],
  [60.36, 27.08], [62.0, 24.83], [63.82, 20.86], [68.72, 16.4], [76.45, 12.0], [78.67, 12.07],
  [81.31, 13.08], [83.15, 12.36], [86.05, 12.96], [88.67, 21.36], [90.09, 25.6], [89.12, 32.26],
  [89.58, 34.4], [86.83, 33.31], [85.25, 33.74], [84.73, 35.47], [83.24, 37.72], [83.29, 39.78],
  [86.55, 43.02], [89.75, 42.37], [90.86, 39.72], [95.0, 39.77], [93.64, 44.12], [92.99, 49.08],
  [91.58, 51.77], [87.85, 54.79], [86.79, 55.65], [84.47, 58.69], [82.95, 61.75], [79.85, 66.03],
  [73.68, 72.19], [69.83, 75.78], [65.71, 78.49], [60.0, 80.81], [57.22, 81.12], [56.51, 82.78],
  [53.2, 81.9], [50.49, 83.03], [44.58, 81.88], [41.27, 82.61], [39.01, 82.3], [33.38, 84.65],
  [28.72, 85.6], [25.34, 87.86], [22.86, 88.0], [20.55, 85.87], [18.71, 85.76], [16.35, 83.1],
  [16.1, 83.92], [15.37, 82.32], [15.4, 78.82], [13.63, 74.82], [15.39, 73.73], [15.25, 69.15],
  [11.67, 63.56], [8.93, 58.5], [8.92, 58.48],
]
const lesotho: Point[] = [
  [73.97, 52.99], [71.59, 51.15], [69.04, 52.37], [66.08, 54.7], [63.17, 58.48], [67.26, 63.08],
  [69.22, 62.48], [70.22, 60.57], [73.26, 59.64], [74.19, 57.69], [75.86, 54.79],
]
const hub: Point = [47, 53]
const circle = Math.PI * 2

function clockwiseAngle(x: number, y: number) {
  return (Math.atan2(x, -y) + circle) % circle
}

// Coordinates of the circles in the original SVG, relative to its center.
const logoSize = 1378
const logoAnchors: Point[] = [
  [721.962, 105.976], [419.93, 201.355], [186.783, 384.163], [312.629, 688.844],
  [120.548, 680.896], [206.653, 887.551], [529.881, 910.07], [785.548, 910.07],
  [700.767, 532.53], [976.305, 532.53], [1186.93, 366.942], [996.175, 201.355],
  [1189.58, 671.624], [1258.47, 910.07], [1110.1, 1178.98], [357.669, 1039.89],
].map(([x, y]): Point => [x / logoSize - .5, y / logoSize - .5])
  .sort(([ax, ay], [bx, by]) => clockwiseAngle(ax, ay) - clockwiseAngle(bx, by))

const anchorAngles = logoAnchors.map(([x, y]) => clockwiseAngle(x, y))

function groupFor(x: number, y: number) {
  const angle = clockwiseAngle(x - hub[0], y - hub[1])
  let closest = 0
  let distance = Infinity
  anchorAngles.forEach((anchor, i) => {
    const arc = Math.abs(angle - anchor)
    const gap = Math.min(arc, circle - arc)
    if (gap < distance) {
      closest = i
      distance = gap
    }
  })
  return closest
}

function inside(x: number, y: number, polygon: Point[]) {
  let hit = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [ax, ay] = polygon[i]
    const [bx, by] = polygon[j]
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit
  }
  return hit
}

let seed = 2718
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}

const version = document.documentElement.dataset.version ?? 'v1'
const isV4 = version === 'v4'
const isIsometric = version === 'v3' || isV4
const usesDesktopLayout = version !== 'v1'
const candidateGridSize = usesDesktopLayout ? 70 : 48
const cityCenters: Point[] = [[68.9, 36.53], [16.33, 82.63], [85, 60]]
const cityWeight = ([x, y]: Point) => Math.max(...cityCenters.map(([cx, cy]) =>
  Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / 75)))
const nodeCount = usesDesktopLayout ? 1053 : 702
const candidates: Tender[] = []
for (let row = 0; row < candidateGridSize; row++) {
  for (let col = 0; col < candidateGridSize; col++) {
    const x = (col + random()) * (100 / candidateGridSize)
    const y = (row + random()) * (100 / candidateGridSize)
    if (inside(x, y, outline) && !inside(x, y, lesotho) && (usesDesktopLayout || Math.hypot(x - hub[0], y - hub[1]) > 6)) {
      candidates.push({ home: [x, y], depth: random(), group: groupFor(x, y) })
    }
  }
}
for (let i = candidates.length - 1; i > 0; i--) {
  const j = Math.floor(random() * (i + 1))
  ;[candidates[i], candidates[j]] = [candidates[j], candidates[i]]
}
function nearBoundary([x, y]: Point) {
  return [outline, lesotho].some(ring => ring.some(([ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % ring.length]
    const dx = bx - ax
    const dy = by - ay
    const length = dx * dx + dy * dy
    if (!length) return false
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length))
    return (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2 < 2.85 ** 2
  }))
}
const rim = candidates.filter(({home}) => nearBoundary(home)).slice(0, usesDesktopLayout ? 290 : 195)
const rimSet = new Set(rim)
const interior = candidates.filter(node => !rimSet.has(node))
if (usesDesktopLayout) {
  const weighted = interior.map(node => ({ node, rank: random() ** (1 / (1 + 8 * cityWeight(node.home))) }))
  weighted.sort((a, b) => b.rank - a.rank)
  interior.splice(0, interior.length, ...weighted.map(({node}) => node))
}
const nodes = [...rim, ...interior]
  .slice(0, nodeCount).sort((a, b) => a.depth - b.depth)
const positions = nodes.map(({home}): Point => [...home])
const neighbors: [number, number][] = []
const paired = new Set<number>()
// Pair 10% of the nodes. Each pair adds one local link.
const pairLimit = Math.floor(nodes.length / 20)
for (let i = 0; i < nodes.length && neighbors.length < pairLimit; i += 8) {
  if (paired.has(i)) continue
  const [x, y] = nodes[i].home
  let nearest = -1
  let distance = Infinity
  nodes.forEach(({home}, j) => {
    if (i === j || paired.has(j)) return
    const gap = (home[0] - x) ** 2 + (home[1] - y) ** 2
    if (gap < distance) {
      nearest = j
      distance = gap
    }
  })
  if (nearest === -1) continue
  paired.add(i)
  paired.add(nearest)
  neighbors.push([i, nearest])
}
const regions: { name: string; point: Point }[] = [
  { name: 'Gauteng', point: [68.9, 36.53] },
  { name: 'Western Cape', point: [16.33, 82.63] },
  { name: 'KwaZulu-Natal', point: [82.61, 56.9] },
  { name: 'Northern Cape', point: [50.94, 51.64] },
  { name: 'Limpopo', point: [76.55, 22.8] },
  { name: 'Eastern Cape', point: [55.53, 77.26] },
]

type Scenario = {
  prompt: string
  regionOrder: number[]
  tenders: [name: string, buyer: string, type: string, score: number][]
}

const scenarios: Scenario[] = [
  {
    prompt: 'We provide IT support. Find open tenders for help desk and network support across South Africa. Prioritise Gauteng.',
    regionOrder: [0, 5, 4, 1, 2],
    tenders: [
      ['Managed ICT support services', 'Provincial department', 'RFP', 9.4],
      ['End-user computing support', 'Municipal agency', 'RFP', 8.7],
      ['Network maintenance and support', 'Public entity', 'RFP', 8.1],
      ['On-site service desk', 'Public college', 'RFQ', 7.6],
      ['Workstation lifecycle support', 'Municipal department', 'RFP', 7.3],
    ],
  },
  {
    prompt: 'Find rooftop solar installation tenders across South Africa. Prioritise the Western Cape.',
    regionOrder: [1, 3, 2, 0, 5],
    tenders: [
      ['Rooftop solar for public buildings', 'Municipal department', 'RFB', 9.5],
      ['Solar PV installation at depots', 'Public entity', 'RFP', 8.8],
      ['Campus solar and monitoring', 'Public university', 'RFP', 8.3],
      ['Municipal PV retrofit', 'Municipal agency', 'RFQ', 8.0],
      ['Solar plant design and commissioning', 'Public utility', 'RFB', 7.5],
    ],
  },
  {
    prompt: 'We’re a security company. Find round-the-clock guarding tenders nationwide. Prioritise KwaZulu-Natal.',
    regionOrder: [2, 4, 1, 5, 3],
    tenders: [
      ['24-hour guarding at municipal sites', 'Municipal department', 'RFP', 9.6],
      ['Security for public health facilities', 'Provincial department', 'RFB', 8.9],
      ['Guarding and access control', 'Public entity', 'RFP', 8.4],
      ['Campus security services', 'Public college', 'RFB', 7.9],
      ['Depot patrol and guarding', 'Municipal agency', 'RFQ', 7.5],
    ],
  },
]

if (isIsometric) {
  // The IT demo has four displayed matches. Keep region and tender indices aligned.
  const it = scenarios[0]
  const excluded = it.tenders.findIndex(([, , , score]) => score === 8.1)
  if (excluded >= 0) {
    it.tenders.splice(excluded, 1)
    it.regionOrder.splice(excluded, 1)
  }
}

const query = document.querySelector<HTMLElement>('#query')!
const status = document.querySelector<HTMLElement>('#status')!
const composer = document.querySelector<HTMLElement>('#composer')!
const send = document.querySelector<HTMLButtonElement>('#send')!
const autoplay = document.querySelector<HTMLButtonElement>('#autoplay')!
const results = document.querySelector<HTMLElement>('#results')!
const flights = document.querySelector<HTMLElement>('#flights')!
const cards = document.querySelector<HTMLElement>('#cards')!
const field = document.querySelector<HTMLElement>('.field')!
const orb = document.querySelector<HTMLButtonElement>('#hub')!
const anchorPulse = document.createElement('span')
anchorPulse.className = 'anchor-pulse'
anchorPulse.hidden = true
orb.append(anchorPulse)
const versionPicker = document.querySelector<HTMLSelectElement>('#version-select')!
document.querySelector('.version-hint')!.textContent = version.toUpperCase() + ' at 1024 px and wider'
const desktopLayout = matchMedia('(min-width: 1024px)')
const scene = document.querySelector<HTMLElement>('.scene')!
const footer = document.querySelector<HTMLElement>('.hero-footer')!
const metrics = document.querySelector<HTMLElement>('.metrics')!
const metricValues = [...metrics.querySelectorAll('dd')].map(value => value.firstChild!)
const scanFunnel = document.querySelector<HTMLElement>('.scan-funnel')!
const scanSteps = [...scanFunnel.querySelectorAll('.scan-step')].map(step => ({
  element: step,
  bar: step.querySelector('progress')!,
  value: step.querySelector('.scan-value')!,
}))
const numberFormat = new Intl.NumberFormat('en-GB')
if (isIsometric) {
  const labels = metrics.querySelectorAll('dt')
  labels[1].textContent = 'Matches'
  labels[2].textContent = 'Average score'
  metrics.querySelector('dd span')?.remove()
  scanSteps.forEach(({bar}) => { bar.max = nodes.length })
}
const tooltip = document.querySelector<HTMLElement>('#node-tooltip')!
let network: ReturnType<typeof createTenderNetwork> | undefined
let isometricNetwork: ReturnType<typeof createIsometricNetwork> | undefined
const auth = document.querySelector<HTMLElement>('#search-auth')!
const authMessage = document.querySelector<HTMLElement>('#search-auth-message')!
const authCopy = 'Log in or create an account to search for tenders.'
const authTyping = { length: 0 }
let authTween: gsap.core.Tween | undefined
let scenePointer: Point | undefined
let scanAt = 0
let draft = ''

function isDesktopGraph() {
  return usesDesktopLayout && desktopLayout.matches
}

function syncDesktopLayout() {
  const active = isDesktopGraph()
  if (active) {
    canvas.setAttribute('aria-label', 'South African tender network with highlighted matching opportunities.')
    if (isIsometric) {
      document.querySelector('.search-metrics')!.append(metrics)
    } else {
      footer.prepend(metrics)
      query.contentEditable = 'plaintext-only'
      query.setAttribute('role', 'textbox')
      query.setAttribute('aria-labelledby', 'composer-label')
      query.spellcheck = false
    }
  } else {
    canvas.setAttribute('aria-label', isIsometric ? 'South African tender network.' : 'South Africa tender network. Every tender connects to Smartender.')
    document.querySelector('.intro')!.append(metrics)
    query.removeAttribute('contenteditable')
    query.removeAttribute('role')
    query.removeAttribute('aria-labelledby')
  }
}
syncDesktopLayout()
desktopLayout.addEventListener('change', syncDesktopLayout)
versionPicker.value = version
metricValues[0].nodeValue = String(nodes.length)
versionPicker.addEventListener('change', () => {
  const url = new URL(location.href)
  url.searchParams.set('version', versionPicker.value)
  location.assign(url)
})
versionPicker.disabled = false

const scoringAspects = usesDesktopLayout ? logoAnchors.map(([x, y], i) => {
  const marker = document.createElement('span')
  marker.className = 'aspect-pulse'
  marker.hidden = true
  marker.style.left = (x + .5) * 100 + '%'
  marker.style.top = (y + .5) * 100 + '%'
  marker.style.width = (i === 0 ? 11.54 : 7.69) + '%'
  orb.append(marker)
  return marker
}) : []
const motion = matchMedia('(prefers-reduced-motion: reduce)')

const searchDuration = 4000
const deliveryDuration = 280
const typingDelay = 12
const resultReadingTime = isV4 ? 5000 : 10000

let index = 0
let phase: 'typing' | 'searching' | 'results' = 'typing'
let phaseStart = performance.now()
let selected = -1
let flightAnimations: gsap.core.Tween[] = []
type CardBox = { left: number; top: number; width: number; height: number }
let resultPorts: CardBox[] = []
let resultsShownAt = 0
let hoveredResult = -1
let focusedResult = -1
let paused = motion.matches
let resultButtons: HTMLButtonElement[] = []
let matchNodes: number[] = []
let candidateRanks: number[] = []
let announcedWave = -1
const waveCounts = [.5, .2, .1].map(fraction => Math.round(nodes.length * fraction))
waveCounts.push(5)
const nodeEmphasis = new Float32Array(nodes.length)
const nodeScores = new Float32Array(nodes.length)
const scanDistances = nodes.map(({home: [x, y]}) => Math.hypot(x - hub[0], y - hub[1]))
const scanExtent = Math.max(...scanDistances)
const nodePulse = new Float32Array(nodes.length)
let scale = 1
let logoWidth = 0
let pointer: Point | undefined
const rotation: Point = [0, 0]
let origin: Point = [0, 0]
let source: Point = [0, 0]
let offset: Point = [0, 0]
let target: Point = [0, 0]
let velocity: Point = [0, 0]
let drag: { id: number; x: number; y: number } | undefined
let frame = 0
let visible = true
let handoffAt: number | undefined
function holdDemo(hold: boolean) {
  if (hold && handoffAt === undefined) handoffAt = performance.now()
  if (!hold && handoffAt !== undefined) {
    const heldFor = performance.now() - handoffAt
    phaseStart += heldFor
    scanAt += heldFor
    resultsShownAt += heldFor
    handoffAt = undefined
    wake()
  }
}

function stopFlights() {
  flightAnimations.forEach(animation => animation.kill())
  flightAnimations = []
  flights.replaceChildren()
}

function measureResultPorts() {
  if (results.hidden) return
  const canvasBounds = canvas.getBoundingClientRect()
  resultPorts = resultButtons.map(button => {
    const bounds = button.getBoundingClientRect()
    return {left: bounds.left - canvasBounds.left, top: bounds.top - canvasBounds.top,
      width: bounds.width, height: bounds.height}
  })
}

function prepareIsometricResults() {
  if (!isometricNetwork || !isDesktopGraph() || !resultButtons.length) return
  const graph = isometricNetwork
  const bounds = cards.getBoundingClientRect()
  const canvasBounds = canvas.getBoundingClientRect()
  const scenario = scenarios[index]
  const gap = 10
  const edge = 4
  const leftEdge = canvasBounds.left + 12 - bounds.left
  const localBox = (element: Element) => {
    const {left, top, width, height} = element.getBoundingClientRect()
    return {left: left - bounds.left, top: top - bounds.top, width, height}
  }
  const overlaps = (a: CardBox, b: CardBox) => a.left < b.left + b.width + gap
    && a.left + a.width + gap > b.left && a.top < b.top + b.height + gap && a.top + a.height + gap > b.top
  const obstacles = [localBox(document.querySelector('.search-metrics')!), localBox(composer), localBox(document.querySelector('.intro-copy')!)]
  const choices = resultButtons.map((button, i) => {
    const width = button.offsetWidth
    const height = button.offsetHeight
    const score = scenario.tenders[i][3]
    const [rx, ry] = regions[scenario.regionOrder[i]].point
    return nodes.flatMap(({home: [x, y]}, id) => {
      const point = graph.projectScore(id, score)
      const left = point.x + canvasBounds.left - bounds.left - width / 2
      if (left < leftEdge || left + width > bounds.width - edge) return []
      const top = point.y + canvasBounds.top - bounds.top - height + 1
      const box = {left, top, width, height}
      if (top < edge || top + height > bounds.height - edge
        || obstacles.some(obstacle => overlaps(box, obstacle))) return []
      return [{id, box, cost: (x - rx) ** 2 + (y - ry) ** 2}]
    }).sort((a, b) => a.cost - b.cost)
  })
  type Anchor = (typeof choices)[number][number]
  const order = choices.map((_, i) => i).sort((a, b) => choices[a].length - choices[b].length)
  const chosen: Anchor[] = []
  const occupied: Anchor[] = []
  const fits = (anchor: Anchor) => occupied.every(other => other.id !== anchor.id && !overlaps(anchor.box, other.box))

  // Keep the same columns whenever their cards still fit after a resize.
  for (const [i, id] of matchNodes.entries()) {
    const anchor = choices[i].find(candidate => candidate.id === id && fits(candidate))
    if (!anchor) break
    occupied.push(anchor)
  }
  if (occupied.length === choices.length) {
    chosen.push(...occupied)
  } else {
    occupied.length = 0
    let budget = 6800
    const place = (depth: number): boolean => {
      if (depth === order.length) return true
      if (--budget < 0) return false
      const i = order[depth]
      const tried = new Set<string>()
      for (const anchor of choices[i]) {
        if (!fits(anchor)) continue
        const cell = Math.round(anchor.box.left / 19) + ':' + Math.round(anchor.box.top / 19)
        if (tried.has(cell)) continue
        tried.add(cell)
        occupied.push(anchor)
        chosen[i] = anchor
        if (place(depth + 1)) return true
        occupied.pop()
        if (budget < 0) break
      }
      return false
    }
    if (!place(0)) return
  }

  const next = chosen.map(anchor => anchor.id)
  if (next.some((id, i) => id !== matchNodes[i])) {
    matchNodes = next
    rankCandidates(scenario)
  }
  chosen.forEach(({box}, i) => {
    resultButtons[i].style.inset = box.top + 'px auto auto ' + box.left + 'px'
  })
}

function positionDesktopCards() {
  if (!usesDesktopLayout || results.hidden) return
  if (!desktopLayout.matches) {
    resultButtons.forEach(button => button.removeAttribute('style'))
    return
  }

  if (isometricNetwork) {
    prepareIsometricResults()
    return
  }

  const bounds = cards.getBoundingClientRect()
  const canvasBounds = canvas.getBoundingClientRect()
  const gap = 10
  const inset = 8
  const headline = document.querySelector('.intro-copy')!.getBoundingClientRect()
  const boxes: CardBox[] = [{
    left: headline.left - bounds.left, top: headline.top - bounds.top,
    width: headline.width, height: headline.height,
  }]
  if (network) {
    const {x, y, radius} = network.markBounds
    boxes.push({
      left: x - radius + canvasBounds.left - bounds.left,
      top: y - radius + canvasBounds.top - bounds.top,
      width: radius * 2, height: radius * 2,
    })
  } else {
    const mark = orb.getBoundingClientRect()
    boxes.push({
      left: mark.left - bounds.left, top: mark.top - bounds.top,
      width: mark.width, height: mark.height,
    })
  }
  const localNodes = matchNodes.map(i => ({
    x: projection[i].x + canvasBounds.left - bounds.left,
    y: projection[i].y + canvasBounds.top - bounds.top,
  }))
  const reservedDots = localNodes.map(({x, y}) => ({left: x - 7, top: y - 7, width: 14, height: 14}))
  const overlaps = (a: CardBox, b: CardBox, clearance: number) =>
    a.left < b.left + b.width + clearance && a.left + a.width + clearance > b.left
    && a.top < b.top + b.height + clearance && a.top + a.height + clearance > b.top

  for (const [i, button] of resultButtons.entries()) {
    const width = button.offsetWidth
    const height = button.offsetHeight
    const node = localNodes[i]
    const idealLeft = node.x - width / 2
    const idealTop = node.y - height - 25
    const maxLeft = Math.max(inset, bounds.width - width - inset)
    const maxTop = Math.max(inset, bounds.height - height - inset)
    const clampX = (x: number) => Math.max(inset, Math.min(maxLeft, x))
    const clampY = (y: number) => Math.max(inset, Math.min(maxTop, y))
    const obstacles = [...boxes, ...reservedDots]
    const xs = [clampX(idealLeft), inset, maxLeft]
    const ys = [clampY(idealTop), inset, maxTop]
    for (const box of obstacles) {
      xs.push(clampX(box.left - width - gap), clampX(box.left + box.width + gap))
      ys.push(clampY(box.top - height - gap), clampY(box.top + box.height + gap))
    }
    let best: CardBox | undefined
    let bestCost = Infinity
    for (const left of xs) {
      for (const top of ys) {
        const slot = {left, top, width, height}
        if (boxes.some(box => overlaps(slot, box, gap))
            || reservedDots.some(box => overlaps(slot, box, 0))) continue
        const below = Math.max(0, top + height + 8 - node.y)
        const cost = (left - idealLeft) ** 2 + (top - idealTop) ** 2 + below ** 2 * 2
        if (cost >= bestCost) continue
        best = slot
        bestCost = cost
      }
    }
    if (!best) {
      // Compact viewports can exhaust the nearest slots. Repack all five in
      // two columns so a card never inherits coordinates from a larger view.
      const cardWidth = Math.max(...resultButtons.map(card => card.offsetWidth))
      const cardHeight = Math.max(...resultButtons.map(card => card.offsetHeight))
      resultButtons.forEach((card, j) => {
        const column = j % 2
        const row = Math.floor(j / 2)
        card.style.left = bounds.width - inset - (2 - column) * cardWidth - (1 - column) * gap + 'px'
        card.style.top = inset + row * (cardHeight + gap) + 'px'
        card.style.right = 'auto'
        card.style.bottom = 'auto'
      })
      return
    }
    boxes.push(best)
    button.style.left = best.left + 'px'
    button.style.top = best.top + 'px'
    button.style.right = 'auto'
    button.style.bottom = 'auto'
  }
}

function showResults() {
  send.disabled = false
  if (isDesktopGraph() && !isIsometric) query.contentEditable = 'plaintext-only'
  results.hidden = false
  resultsShownAt = performance.now()
  positionDesktopCards()
  status.textContent = resultButtons.length + ' matching demo tenders'
  measureResultPorts()
  if (motion.matches) return
  if (isometricNetwork) {
    resultButtons.forEach((button, i) => {
      flightAnimations.push(gsap.fromTo(button, {opacity: 0},
        {opacity: 1, duration: .36, delay: i * .055, clearProps: 'opacity',
          onInterrupt: () => { button.style.removeProperty('opacity') }}))
    })
    return
  }

  const canvasBounds = canvas.getBoundingClientRect()
  resultButtons.forEach((button, i) => {
    const bounds = button.getBoundingClientRect()
    const point = projection[matchNodes[i]]
    const x = canvasBounds.left + point.x
    const y = canvasBounds.top + point.y
    const ghost = button.cloneNode(true) as HTMLButtonElement
    ghost.disabled = true
    ghost.tabIndex = -1
    ghost.style.left = bounds.left + 'px'
    ghost.style.top = bounds.top + 'px'
    ghost.style.width = bounds.width + 'px'
    ghost.style.height = bounds.height + 'px'
    flights.append(ghost)
    button.dataset.pending = ''
    const dx = x - bounds.left - bounds.width / 2
    const dy = y - bounds.top - bounds.height / 2
    const animation = gsap.fromTo(ghost, {
      x: dx, y: dy, scale: .12, opacity: 0,
    }, {
      x: 0, y: 0, scale: 1, opacity: 1,
      duration: .86, delay: i * .09, ease: 'power3.out',
      onComplete: () => {
        ghost.remove()
        button.removeAttribute('data-pending')
      },
    })
    flightAnimations.push(animation)
  })
}

function finishFlights() {
  stopFlights()
  resultButtons.forEach(button => button.removeAttribute('data-pending'))
}

function startScenario(next: number, now: number) {
  index = next
  const scenario = scenarios[index]
  phase = 'typing'
  phaseStart = now
  selected = -1
  hoveredResult = focusedResult = -1
  draft = ''
  if (isDesktopGraph() && !isIsometric) query.contentEditable = 'plaintext-only'
  query.textContent = paused ? scenario.prompt : ''
  query.classList.toggle('typing', !paused)
  status.textContent = paused ? 'Ready to search' : 'Writing a request…'
  stopFlights()
  results.hidden = true
  composer.removeAttribute('data-searching')
  send.disabled = false
  matchNodes = scenario.regionOrder.map(region => {
    const [x, y] = regions[region].point
    let closest = 0
    let distance = Infinity
    nodes.forEach(({home}, i) => {
      const gap = (home[0] - x) ** 2 + (home[1] - y) ** 2
      if (gap < distance) {
        closest = i
        distance = gap
      }
    })
    return closest
  })

  if (usesDesktopLayout) rankCandidates(scenario)

  resultButtons = scenario.tenders.map(([name, buyer, type, score], i) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'tender'
    button.setAttribute('aria-pressed', 'false')
    button.innerHTML = '<span class="score"><span></span><small>/ 10</small></span><span><span class="tender-name"></span><span class="meta"></span><span class="fit"></span></span>'
    button.querySelector('.score span')!.textContent = score.toFixed(1)
    button.querySelector('.tender-name')!.textContent = name
    button.querySelector('.meta')!.textContent = [buyer, type, regions[scenario.regionOrder[i]].name].join(' · ')
    button.querySelector('.fit')!.textContent = score >= 8 ? 'Strong fit' : 'Good fit'
    if (isIsometric) button.title = name + ' · ' + regions[scenario.regionOrder[i]].name
    button.addEventListener('click', () => selectTender(i))
    button.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || motion.matches) return
      hoveredResult = i
      const bounds = button.getBoundingClientRect()
      const pitch = ((event.clientY - bounds.top) / bounds.height - .5) * -7
      const yaw = ((event.clientX - bounds.left) / bounds.width - .5) * 8
      button.style.setProperty('--card-tilt-x', pitch + 'deg')
      button.style.setProperty('--card-tilt-y', yaw + 'deg')
    })
    button.addEventListener('pointerleave', () => {
      hoveredResult = -1
      button.style.removeProperty('--card-tilt-x')
      button.style.removeProperty('--card-tilt-y')
    })
    button.addEventListener('focus', () => { focusedResult = i })
    button.addEventListener('blur', () => { focusedResult = -1 })
    return button
  })
  cards.replaceChildren(...resultButtons)
  prepareIsometricResults()
}

function rankCandidates(scenario: Scenario) {
  const finalists = new Set(matchNodes)
  const ranked = nodes.map((_, id) => id).filter(id => !finalists.has(id))
    .sort((a, b) => candidateOrder(a) - candidateOrder(b))
  candidateRanks = Array<number>(nodes.length)
  ;[...matchNodes, ...ranked].forEach((id, rank) => { candidateRanks[id] = rank })
  if (isIsometric) {
    const ceiling = Math.min(...scenario.tenders.map(tender => tender[3])) - .25
    ranked.forEach((id, rank) => { nodeScores[id] = .75 + (ceiling - .75) * (1 - rank / ranked.length) ** 3.5 })
    matchNodes.forEach((id, i) => { nodeScores[id] = scenario.tenders[i][3] })
  }
}

function candidateOrder(id: number) {
  return (Math.imul(id + 1, 2654435761) ^ Math.imul(index + 1, 1597334677)) >>> 0
}

function startSearch(now: number, manual = false) {
  if (phase === 'searching') return
  if (manual && draft.trim()) {
    const words = new Set(draft.toLowerCase().match(/[a-z]{3,}/g) ?? [])
    const score = (scenario: Scenario) => [...new Set(scenario.tenders.flatMap(([name]) =>
      name.toLowerCase().match(/[a-z]{3,}/g) ?? []))].filter(word => words.has(word)).length
    const next = scenarios.reduce((best, scenario, i) => score(scenario) > score(scenarios[best]) ? i : best, index)
    const typed = draft.trim()
    setPaused(true)
    startScenario(next, now)
    draft = typed
  }
  prepareIsometricResults()
  scanAt = now
  if (phase === 'results') {
    finishFlights()
    results.hidden = true
    selected = -1
    hoveredResult = focusedResult = -1
    resultButtons.forEach(button => button.setAttribute('aria-pressed', 'false'))
  }
  phase = 'searching'
  phaseStart = now
  announcedWave = -1
  query.textContent = draft || scenarios[index].prompt
  query.classList.remove('typing')
  if (isDesktopGraph() && !isIsometric) query.contentEditable = 'false'
  composer.dataset.searching = ''
  status.textContent = 'Searching the tender network…'
  send.disabled = !isIsometric
  updateMetrics(now)
}

function selectTender(i: number) {
  finishFlights()
  selected = selected === i ? -1 : i
  phaseStart = performance.now()
  resultButtons.forEach((button, j) => {
    button.removeAttribute('data-pending')
    button.setAttribute('aria-pressed', String(selected === j))
  })
  status.textContent = selected >= 0 ? 'Selected ' + scenarios[index].tenders[i][0] : 'Selection cleared'
}

function advance(now: number) {
  const elapsed = now - phaseStart
  if (phase === 'typing' && !paused) {
    const prompt = scenarios[index].prompt
    query.textContent = prompt.slice(0, Math.max(0, Math.floor((elapsed - 350) / typingDelay)))
    if (elapsed >= 650 + prompt.length * typingDelay) startSearch(now)
  } else if (phase === 'searching' && elapsed >= searchDuration) {
    phase = 'results'
    phaseStart = now
    composer.removeAttribute('data-searching')
    showResults()
  } else if (phase === 'results' && !paused && elapsed >= resultReadingTime
      && tooltip.hidden && !results.contains(document.activeElement) && !cards.querySelector('.tender:hover')) {
    startScenario((index + 1) % scenarios.length, now)
  }
}

function moveNodes() {
  const activePointer = drag || motion.matches ? undefined : pointer
  nodes.forEach(({home: [x, y], depth}, i) => {
    let dx = 0
    let dy = 0
    if (activePointer) {
      dx = activePointer[0] - x
      dy = activePointer[1] - y
    }
    const influence = Math.max(0, 1 - Math.hypot(dx, dy) * scale / 100) * (.45 + depth * .35)
    const position = positions[i]
    const nextX = position[0] + (x + dx * influence - position[0]) * .16
    const nextY = position[1] + (y + dy * influence - position[1]) * .16
    if (Math.abs(nextX - position[0]) + Math.abs(nextY - position[1]) < .001) return
    if (inside(nextX, nextY, outline) && !inside(nextX, nextY, lesotho)) {
      position[0] = nextX
      position[1] = nextY
    } else if (!activePointer) {
      position[0] = x
      position[1] = y
    }
  })
}

type Projection = { x: number; y: number; z: number; perspective: number }

const projection: Projection[] = nodes.map(() => ({ x: 0, y: 0, z: 0, perspective: 1 }))
const drawOrder = nodes.map((_, i) => i)

// A few paths per group keep the impulse legible in the dense point cloud.
const pulsePaths = logoAnchors.map((_, group) => {
  const members = nodes.flatMap((node, i) => node.group === group ? [i] : [])
  members.sort((a, b) => {
    const angle = (i: number) => clockwiseAngle(nodes[i].home[0] - hub[0], nodes[i].home[1] - hub[1])
    return angle(a) - angle(b)
  })
  return members.length ? [0, .34, .67, 1].map(fraction => members[Math.round(fraction * (members.length - 1))]) : []
})

function projectNodes() {
  const limit = (value: number) => Math.max(-1, Math.min(1, value))
  const yaw = pointer ? limit((pointer[0] - hub[0]) / 58) * .27 : 0
  const pitch = pointer ? limit((hub[1] - pointer[1]) / 53) * .22 : 0
  rotation[0] = motion.matches ? 0 : rotation[0] + (yaw - rotation[0]) * .065
  rotation[1] = motion.matches ? 0 : rotation[1] + (pitch - rotation[1]) * .065
  const cosY = Math.cos(rotation[0])
  const sinY = Math.sin(rotation[0])
  const cosX = Math.cos(rotation[1])
  const sinX = Math.sin(rotation[1])
  const [ox, oy] = origin

  nodes.forEach(({depth}, i) => {
    const u = positions[i][0] - hub[0]
    const v = positions[i][1] - hub[1]
    const depthOffset = (depth - .5) * 32
    const rotatedX = u * cosY + depthOffset * sinY
    const rotatedZ = depthOffset * cosY - u * sinY
    const rotatedY = v * cosX - rotatedZ * sinX
    const z = v * sinX + rotatedZ * cosX
    const perspective = 167 / (167 - z)
    const point = projection[i]
    point.x = ox + (hub[0] + rotatedX * perspective) * scale
    point.y = oy + (hub[1] + rotatedY * perspective) * scale
    point.z = z
    point.perspective = perspective
  })
  drawOrder.sort((a, b) => projection[a].z - projection[b].z)
}

function linkControl(from: Point, to: Projection): Point {
  const [x, y] = from
  const dx = to.x - x
  const dy = to.y - y
  const curl = .11 * Math.sin(Math.atan2(dy, dx) * 2)
  return [x + dx * .44 - dy * curl, y + dy * .44 + dx * curl]
}

function tracePulse(context: CanvasRenderingContext2D, from: Point, to: Projection, progress: number, time: number) {
  const [x, y] = from
  const [cx, cy] = linkControl(from, to)
  const tail = Math.max(0, progress - .24)
  const head = Math.min(1, progress)
  if (tail >= head) return
  const dx = to.x - x
  const dy = to.y - y
  const length = Math.hypot(dx, dy) || 1
  for (let i = 0; i <= 16; i++) {
    const mix = i / 16
    const t = tail + (head - tail) * mix
    const inverse = 1 - t
    const envelope = Math.sin(mix * Math.PI)
    const flicker = Math.sin(t * length * .36 - time * .032)
    const kink = (i % 2 ? -1 : 1) * (.55 + Math.sin(i * 4.7 + time * .018) * .42)
    const twitch = (flicker * 2 + kink * 2.1) * envelope
    const px = inverse ** 2 * x + 2 * inverse * t * cx + t ** 2 * to.x - dy / length * twitch
    const py = inverse ** 2 * y + 2 * inverse * t * cy + t ** 2 * to.y + dx / length * twitch
    if (i === 0) context.moveTo(px, py)
    else context.lineTo(px, py)
    if (i === 9 && length > 100 && progress > .27 && progress < .96) {
      const spur = 5 + envelope * 5
      context.lineTo(px + dx / length * 5 - dy / length * spur, py + dy / length * 5 + dx / length * spur)
      context.moveTo(px, py)
    }
  }
}

function createSoftNode() {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 32
  const painter = sprite.getContext('2d')
  if (!painter) return sprite
  const gradient = painter.createRadialGradient(16, 16, 0, 16, 16, 16)
  gradient.addColorStop(0, '#253d3c')
  gradient.addColorStop(.36, '#253d3cba')
  gradient.addColorStop(1, '#253d3c00')
  painter.fillStyle = gradient
  painter.fillRect(0, 0, 32, 32)
  return sprite
}
const softNode = createSoftNode()

function drawResultConnectors(context: CanvasRenderingContext2D, anchors: Point[], center?: Point) {
  const engaged = hoveredResult >= 0 ? hoveredResult : focusedResult
  const revealTime = performance.now() - resultsShownAt
  for (const [i, nodeIndex] of matchNodes.entries()) {
    const port = resultPorts[i]
    if (!port || resultButtons[i].hasAttribute('data-pending')) continue
    const node = projection[nodeIndex]
    const mx = port.left + port.width / 2
    const my = port.top + port.height / 2
    const dx = node.x - mx
    const dy = node.y - my
    const distance = Math.max(1, Math.abs(dx) / (port.width / 2), Math.abs(dy) / (port.height / 2))
    const x = center
      ? Math.max(port.left + 12, Math.min(port.left + port.width - 12, node.x))
      : mx + dx / distance
    const y = center ? port.top + port.height : my + dy / distance
    const active = engaged === i || selected === i
    if (isometricNetwork && center) continue
    if (center) {
      const progress = motion.matches ? 1 : Math.max(0, Math.min(1, (revealTime - (860 + i * 90)) / 700))
      const t = 1 - (1 - progress) ** 2
      const gx = (1 - t) ** 2 * x + 2 * (1 - t) * t * x + t ** 2 * node.x
      const gy = (1 - t) ** 2 * y + 2 * (1 - t) * t * node.y + t ** 2 * node.y
      const radius = 10 + (1 - t) * Math.min(54, port.width * .27)
      const glow = context.createRadialGradient(gx, gy, 0, gx, gy, radius)
      glow.addColorStop(0, active ? '#ff8d35b9' : '#f28b4086')
      glow.addColorStop(.5, '#f3904449')
      glow.addColorStop(1, '#f3904400')
      context.fillStyle = glow
      context.fillRect(gx - radius, gy - radius, radius * 2, radius * 2)
    }
    context.beginPath()
    context.moveTo(node.x, node.y)
    context.quadraticCurveTo(x, node.y, x, y)
    context.strokeStyle = center ? (active ? '#a94719' : '#bd5c26cf') : (active ? '#ba6328c9' : '#b0794c78')
    context.lineWidth = center ? (active ? 2.3 : 1.65) : (active ? 1.15 : .65)
    context.stroke()
    if (active && !center) {
      const anchor = anchors[nodes[nodeIndex].group]
      const [cx, cy] = linkControl(anchor, node)
      context.beginPath()
      context.moveTo(...anchor)
      context.quadraticCurveTo(cx, cy, node.x, node.y)
      context.strokeStyle = '#c9713bac'
      context.lineWidth = 1.15
      context.stroke()
    }
  }
}

function drawV2Network(context: CanvasRenderingContext2D, center: Point, elapsed: number, searching: boolean, resolved: boolean) {
  const [x, y] = center
  let extent = 1
  for (const point of projection) extent = Math.max(extent, Math.hypot(point.x - x, point.y - y))

  const glow = context.createRadialGradient(x, y, 0, x, y, scale * 21)
  glow.addColorStop(0, '#f9fff7bd')
  glow.addColorStop(.42, '#d8f0e493')
  glow.addColorStop(1, '#d8f0e400')
  if (!isIsometric) {
    context.fillStyle = glow
    context.fillRect(x - scale * 21, y - scale * 21, scale * 42, scale * 42)
  }

  const fade = context.createRadialGradient(x, y, 0, x, y, extent)
  fade.addColorStop(0, '#171b1e00')
  fade.addColorStop(Math.min(.42, logoWidth / 2 / extent), '#171b1e00')
  fade.addColorStop(.52, '#171b1e28')
  fade.addColorStop(1, '#171b1e45')
  const cycle = searching && elapsed >= deliveryDuration
    ? (elapsed - deliveryDuration) * waveCounts.length / (searchDuration - deliveryDuration)
    : -1
  const wave = Math.floor(cycle)
  const progress = cycle - wave
  const front = extent * progress * 1.22
  const band = extent * .1
  const priorCount = resolved ? matchNodes.length : wave > 0 ? waveCounts[wave - 1] : nodes.length
  const cutoff = wave === waveCounts.length - 1 ? matchNodes.length : wave >= 0 ? waveCounts[wave] : priorCount

  if (wave >= 0 && wave !== announcedWave) {
    announcedWave = wave
    status.textContent = 'Scoring wave ' + (wave + 1) + ' of 4. ' + cutoff + ' candidates.'
  }
  scoringAspects.forEach((marker, i) => {
    const active = wave >= 0 && i % 4 === wave
    marker.hidden = !active
    if (!active) return
    const pulse = Math.sin(Math.PI * progress) ** 2
    marker.style.opacity = String(.3 + pulse * .7)
    marker.style.scale = String(1.1 + pulse * 1.02)
  })

  context.strokeStyle = fade
  context.lineWidth = .62
  context.beginPath()
  for (const [i, point] of projection.entries()) {
    const rank = candidateRanks[i]
    const distance = Math.hypot(point.x - x, point.y - y)
    const arrival = wave >= 0 ? Math.max(0, Math.min(1, (front - distance) / band)) : 0
    const pulse = wave >= 0 ? 1 - Math.min(1, Math.abs(front - distance) / band) : 0
    const before = wave > 0 && rank < priorCount ? 1 : 0
    const after = rank < cutoff ? 1 : 0
    nodeEmphasis[i] = resolved ? after : wave < 0 ? 0 : before + (after - before) * arrival
    nodePulse[i] = pulse
    if (!isIsometric) {
      context.moveTo(x, y)
      context.lineTo(point.x, point.y)
    }
  }
  context.stroke()

  if (!isIsometric && wave >= 0 && front > logoWidth * .36) {
    context.beginPath()
    context.arc(x, y, front, 0, circle)
    const glowStrength = Math.sin(progress * Math.PI)
    context.strokeStyle = 'rgba(230, 109, 46, ' + .16 * glowStrength + ')'
    context.lineWidth = Math.max(2, scale * .5)
    context.stroke()
    context.strokeStyle = 'rgba(217, 109, 49, ' + .26 * glowStrength + ')'
    context.lineWidth = 1
    context.stroke()
  }

  if (resolved) drawResultConnectors(context, [], center)
  const dotRadius = Math.max(1.05, Math.min(1.85, scale * .218))
  for (const i of drawOrder) {
    const point = projection[i]
    const emphasis = nodeEmphasis[i]
    const pulse = nodePulse[i]
    const finalist = resolved && emphasis > 0
    const radius = dotRadius * (1 + Number(finalist) * .98 + .14 * pulse)
    if (pulse > 0 || finalist) {
      context.beginPath()
      context.arc(point.x, point.y, radius + (finalist ? 5 : 3 * pulse), 0, circle)
      context.fillStyle = 'rgba(243, 120, 50, ' + (finalist ? .25 : pulse * .24) + ')'
      context.fill()
    }
    context.beginPath()
    context.arc(point.x, point.y, radius, 0, circle)
    context.fillStyle = isIsometric && finalist ? '#25a876'
      : finalist || pulse > .55 ? '#f5a347' : emphasis > .35 ? '#458068' : '#28483d'
    context.fill()
  }
  context.globalAlpha = 1

  if (searching && elapsed < deliveryDuration) {
    const fraction = elapsed / deliveryDuration
    context.beginPath()
    context.arc(source[0] + (x - source[0]) * fraction, source[1] + (y - source[1]) * fraction, 3, 0, circle)
    context.fillStyle = '#df7d41'
    context.fill()
  }
}

function draw(now: number) {
  if (!ctx || !canvas.clientWidth || !canvas.clientHeight) return
  const density = canvas.width / canvas.clientWidth
  ctx.resetTransform()
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.setTransform(density, 0, 0, density, 0, 0)
  const [ox, oy] = origin
  const x = ox + hub[0] * scale + offset[0]
  const y = oy + hub[1] * scale + offset[1]
  const elapsed = now - phaseStart
  const searching = phase === 'searching' && !motion.matches
  const resolved = phase === 'results'

  if (isDesktopGraph() && network) {
    const cycle = searching
      ? elapsed * waveCounts.length / searchDuration
      : -1
    const wave = Math.floor(cycle)
    const progress = cycle - wave
    const previous = wave > 0 ? waveCounts[wave - 1] : 0
    const cutoff = wave === waveCounts.length - 1 ? matchNodes.length : wave >= 0 ? waveCounts[wave] : 0
    if (wave >= 0 && wave !== announcedWave) {
      announcedWave = wave
      status.textContent = 'Scoring wave ' + (wave + 1) + ' of 4. ' + cutoff + ' candidates.'
    }
    const front = isIsometric ? progress * (scanExtent + 14) - 4 : progress * 65
    for (const [i, distance] of scanDistances.entries()) {
      const rank = candidateRanks[i]
      const arrival = Math.max(0, Math.min(1, (front - distance) / 6))
      const before = rank < previous ? 1 : 0
      const after = rank < cutoff ? 1 : 0
      nodeEmphasis[i] = resolved ? Number(rank < matchNodes.length)
        : searching ? before + (after - before) * arrival : 0
    }
    const hit = network.render(now, scenePointer, {
      progress: searching ? progress : -1,
      emphasis: nodeEmphasis, finalists: resolved ? matchNodes : [], reduced: motion.matches,
      scores: nodeScores, ranks: candidateRanks, priorCutoff: wave > 0 ? previous : nodes.length,
    }, projection)
    if (resolved) drawResultConnectors(ctx, [], [x, y])
    const match = resolved ? matchNodes.indexOf(hit) : -1
    updateTooltip(match)
    return
  }
  projectNodes()

  if (isDesktopGraph()) {
    anchorPulse.hidden = true
    drawV2Network(ctx, [x, y], elapsed, searching, resolved)
    return
  }

  const anchors = logoAnchors.map(([ax, ay]): Point => [x + ax * logoWidth, y + ay * logoWidth])
  const aura = ctx.createRadialGradient(x, y, 0, x, y, Math.min(260, scale * 27))
  aura.addColorStop(0, '#fffffff2')
  aura.addColorStop(.32, '#cdffe4a8')
  aura.addColorStop(1, '#dcf3e500')
  ctx.fillStyle = aura
  ctx.fillRect(x - scale * 28, y - scale * 28, scale * 56, scale * 56)

  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath()
    nodes.forEach(({group, depth}, i) => {
      if (Math.min(2, Math.floor(depth * 3)) !== layer) return
      const anchor = anchors[group]
      const point = projection[i]
      const [cx, cy] = linkControl(anchor, point)
      ctx.moveTo(...anchor)
      ctx.quadraticCurveTo(cx, cy, point.x, point.y)
    })
    const filament = ctx.createRadialGradient(x, y, 5, x, y, scale * 70)
    filament.addColorStop(0, '#315a4a34')
    filament.addColorStop(.49, ['#38594b14', '#38594b24', '#2e564548'][layer])
    filament.addColorStop(1, '#38695600')
    ctx.strokeStyle = filament
    ctx.lineWidth = [.44, .58, .74][layer]
    ctx.globalAlpha = motion.matches ? 1 : .82 + .17 * Math.sin(now / 1150 + layer * 1.8)
    ctx.stroke()
    ctx.globalAlpha = 1
  }

  ctx.beginPath()
  for (const [i, j] of neighbors) {
    ctx.moveTo(projection[i].x, projection[i].y)
    ctx.lineTo(projection[j].x, projection[j].y)
  }
  ctx.strokeStyle = '#41465445'
  ctx.lineWidth = .7
  ctx.stroke()

  const pulseWindow = 1.75
  const scan = searching && elapsed >= deliveryDuration
    ? (elapsed - deliveryDuration) * (logoAnchors.length - 1 + pulseWindow) / (searchDuration - deliveryDuration)
    : -1
  const activeGroup = Math.min(logoAnchors.length - 1, Math.floor(scan))
  anchorPulse.hidden = activeGroup < 0
  if (activeGroup >= 0) {
    const [ax, ay] = logoAnchors[activeGroup]
    anchorPulse.style.left = (ax + .5) * 100 + '%'
    anchorPulse.style.top = (ay + .5) * 100 + '%'
    const radius = activeGroup === 0 ? 79.4821 : 52.988
    const flash = Math.sin(Math.min(1, scan - activeGroup) * Math.PI) ** 2
    anchorPulse.style.width = (radius * 2 / logoSize * 100) + '%'
    anchorPulse.style.scale = String(1 + .42 * flash)
  }

  ctx.lineCap = 'round'
  for (let group = Math.max(0, activeGroup - 1); group <= activeGroup; group++) {
    const progress = (scan - group) / pulseWindow
    if (progress <= 0 || progress >= 1) continue
    const strength = Math.sin(progress * Math.PI) ** 2
    const start = anchors[group]
    ctx.beginPath()
    for (const i of pulsePaths[group]) tracePulse(ctx, start, projection[i], progress * 1.17, now)
    for (const i of matchNodes) {
      if (nodes[i].group === group) tracePulse(ctx, start, projection[i], progress * 1.17, now)
    }
    ctx.strokeStyle = 'rgba(249, 119, 35, ' + strength * .22 + ')'
    ctx.lineWidth = 6
    ctx.stroke()
    ctx.strokeStyle = 'rgba(204, 79, 17, ' + strength * .86 + ')'
    ctx.lineWidth = 1.65
    ctx.stroke()
    ctx.strokeStyle = 'rgba(255, 244, 204, ' + strength * .95 + ')'
    ctx.lineWidth = .65
    ctx.stroke()
  }

  if (!searching && !motion.matches) {
    ctx.beginPath()
    for (const [group, paths] of pulsePaths.entries()) {
      if (group % 2 !== 0 || !paths.length) continue
      const cycle = ((now / 4300 + group * .19) % 1)
      const progress = Math.max(0, Math.min(1, cycle * 1.44 - .18))
      if (progress > 0 && progress < 1) tracePulse(ctx, anchors[group], projection[paths[1]], progress, now * .35)
    }
    ctx.strokeStyle = '#5c96843c'
    ctx.lineWidth = .65
    ctx.stroke()
  }

  if (resolved) drawResultConnectors(ctx, anchors)

  for (const i of drawOrder) {
    const {x: px, y: py, z, perspective} = projection[i]
    const rank = matchNodes.indexOf(i)
    const isMatch = resolved && rank >= 0
    const isSelected = isMatch && rank === selected
    const depth = nodes[i].depth
    const energyPhase = Math.max(0, Math.min(1, (scan - nodes[i].group) / pulseWindow))
    const energy = Math.sin(Math.PI * energyPhase) ** 2
    const onRim = rimSet.has(nodes[i])
    const baseRadius = 1.17 + depth ** 2 * 2.65 + energy * .8 + (onRim ? .42 : 0)
    const radius = (isMatch ? (isSelected ? 6.7 : 5.5) : baseRadius) * perspective

    if (isMatch) {
      const glowRadius = radius * 3.15
      const glow = ctx.createRadialGradient(px, py, radius * .3, px, py, glowRadius)
      glow.addColorStop(0, '#55cfa579')
      glow.addColorStop(.5, '#54c69c38')
      glow.addColorStop(1, '#54c69c00')
      ctx.fillStyle = glow
      ctx.fillRect(px - glowRadius, py - glowRadius, glowRadius * 2, glowRadius * 2)
    }
    if (!isMatch && z < -3) {
      const softness = radius * (1.8 + Math.min(1, -z / 28))
      ctx.globalAlpha = Math.max(.25, .59 + z * .013 + energy * .15)
      ctx.drawImage(softNode, px - softness, py - softness, softness * 2, softness * 2)
      ctx.globalAlpha = 1
      continue
    }
    ctx.globalAlpha = isMatch ? 1 : Math.max(.3, Math.min(.98, .61 + z * .014 + energy * .14 + (onRim ? .12 : 0)))
    ctx.beginPath()
    ctx.arc(px, py, radius, 0, circle)
    ctx.fillStyle = isMatch ? '#08764d' : '#29413a'
    ctx.fill()
    ctx.globalAlpha = 1
  }

  if (searching && elapsed < deliveryDuration) {
    const fraction = elapsed / deliveryDuration
    ctx.beginPath()
    ctx.arc(source[0] + (x - source[0]) * fraction, source[1] + (y - source[1]) * fraction, 3, 0, circle)
    ctx.fillStyle = '#d8813ba0'
    ctx.fill()
  }
}

function updateTooltip(match: number) {
  tooltip.hidden = match < 0
  scene.classList.toggle('node-hover', match >= 0)
  if (match < 0) return
  const scenario = scenarios[index]
  const [name, , type, score] = scenario.tenders[match]
  const heading = regions[scenario.regionOrder[match]].name + ' · ' + type
  if (tooltip.lastElementChild!.textContent !== name) {
    tooltip.firstElementChild!.textContent = heading + ' · ' + score.toFixed(1) + '/10'
    tooltip.lastElementChild!.textContent = name
  }
  const point = projection[matchNodes[match]]
  tooltip.style.left = Math.max(12, Math.min(point.x + 15, canvas.clientWidth - tooltip.offsetWidth - 12)) + 'px'
  tooltip.style.top = Math.max(12, Math.min(point.y + 13, canvas.clientHeight - tooltip.offsetHeight - 12)) + 'px'
}

function updateIsometricMetrics(now: number) {
  const searching = phase === 'searching'
  const done = phase === 'results'
  const duration = searchDuration / scanSteps.length
  const elapsed = done ? searchDuration : searching ? Math.max(0, now - scanAt) : 0
  let remaining = nodes.length
  scanSteps.forEach(({element, bar, value}, i) => {
    const start = i === 0 ? nodes.length : waveCounts[i - 1]
    const target = i === scanSteps.length - 1 ? matchNodes.length : waveCounts[i]
    const fraction = Math.max(0, Math.min(1, (elapsed - i * duration) / duration))
    const current = Math.round(start + (target - start) * fraction)
    const started = fraction > 0
    if (started) remaining = current
    const label = started ? numberFormat.format(current) : '–'
    if (value.textContent !== label) {
      value.textContent = label
      bar.value = started ? current : 0
    }
    const active = fraction > 0 && fraction < 1
    if (active !== element.hasAttribute('data-active')) element.toggleAttribute('data-active', active)
    const complete = fraction === 1
    if (complete !== element.hasAttribute('data-complete')) element.toggleAttribute('data-complete', complete)
  })
  const tenders = scenarios[index].tenders
  const average = done ? tenders.reduce((sum, tender) => sum + tender[3], 0) / tenders.length : 0
  const total = numberFormat.format(nodes.length)
  const values = [remaining === nodes.length ? total : total + ' → ' + numberFormat.format(remaining),
    done ? String(matchNodes.length) : '–', done ? average.toFixed(1) + ' / 10' : '–']
  metricValues.forEach((value, i) => {
    if (value.nodeValue !== values[i]) value.nodeValue = values[i]
  })
}

function updateMetrics(now: number) {
  if (!isDesktopGraph()) return
  if (isIsometric) {
    updateIsometricMetrics(now)
    return
  }
  const inProgress = phase === 'searching'
  const progress = inProgress ? Math.min(1, (now - scanAt) / searchDuration) : 1
  const revealed = phase === 'results' && !motion.matches
    ? Math.round(matchNodes.length * Math.min(1, (now - resultsShownAt) / 420))
    : matchNodes.length
  const values = [Math.round(nodes.length * (1 - (1 - progress) ** 1.3)), Math.round(4 * progress), inProgress ? 0 : revealed]
  metricValues.forEach((value, i) => {
    const label = String(values[i])
    if (value.nodeValue !== label) value.nodeValue = label
  })
}

let introPlaying = false

function tick(now: number) {
  frame = 0
  if (!introPlaying && handoffAt === undefined) advance(now)
  updateMetrics(handoffAt ?? now)
  if (isDesktopGraph() && network) {
    draw(handoffAt ?? now)
    if (visible && !document.hidden) frame = requestAnimationFrame(tick)
    return
  }
  for (const axis of [0, 1]) {
    velocity[axis] = (velocity[axis] + (target[axis] - offset[axis]) * .16) * .7
    offset[axis] = motion.matches ? target[axis] : offset[axis] + velocity[axis]
  }
  orb.style.translate = offset[0] + 'px ' + offset[1] + 'px'
  moveNodes()
  draw(now)
  if (visible && !document.hidden) frame = requestAnimationFrame(tick)
}

function wake() {
  if (!frame) frame = requestAnimationFrame(tick)
}

function resizeScene() {
  const bounds = canvas.getBoundingClientRect()
  const area = field.getBoundingClientRect()
  const box = composer.getBoundingClientRect()
  const density = Math.min(devicePixelRatio, 2)
  canvas.width = Math.round(bounds.width * density)
  canvas.height = Math.round(bounds.height * density)
  const logo = orb.getBoundingClientRect()
  const centerX = logo.left - bounds.left + logo.width / 2 - offset[0]
  const centerY = logo.top - bounds.top + logo.height / 2 - offset[1]
  const desiredScale = Math.min(area.width * 1.5, area.height * 1.48) / 100
  // Allow for the projected cloud reaching past its footprint during a turn.
  const edgeRoom = Math.min(centerX, bounds.width - centerX) - 16
  const layoutScale = Number.parseFloat(getComputedStyle(field).getPropertyValue('--network-scale')) || 1
  scale = Math.max(.01, Math.min(desiredScale, edgeRoom / 58) * layoutScale)
  logoWidth = orb.clientWidth
  origin = [centerX - hub[0] * scale, centerY - hub[1] * scale]
  source = [box.right - bounds.left, box.top + box.height / 2 - bounds.top]
  if (isDesktopGraph() && network && bounds.width && bounds.height) {
    const lowerMap = isIsometric && (bounds.width <= 1250 || bounds.height <= 850)
    const sceneX = bounds.width * (isIsometric ? .674 : .675)
    const sceneY = (area.top + area.height * (lowerMap ? .69 : isIsometric ? .575 : .53)) - bounds.top
    const sceneScale = Math.max(.1, Math.min(bounds.width * (isIsometric ? .00650 : .00512),
      area.height * (isIsometric ? .0145 : .0116)))
    network.resize(bounds.width, bounds.height, [sceneX, sceneY], sceneScale)
    prepareIsometricResults()
    if (!results.hidden) draw(performance.now())
  }
  if (usesDesktopLayout && !results.hidden) {
    if (!network || !isDesktopGraph()) projectNodes()
    positionDesktopCards()
  }
  measureResultPorts()
  wake()
}
const resize = new ResizeObserver(resizeScene)
for (const element of [canvas, field, composer, orb, cards]) resize.observe(element)
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  if (visible) wake()
}).observe(canvas)
document.addEventListener('visibilitychange', wake)

field.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch') return
  const bounds = canvas.getBoundingClientRect()
  pointer = [(event.clientX - bounds.left - origin[0]) / scale,
    (event.clientY - bounds.top - origin[1]) / scale]
})
field.addEventListener('pointerleave', () => { pointer = undefined })
window.addEventListener('blur', () => { pointer = scenePointer = undefined })
scene.addEventListener('pointermove', event => {
  if (!network || !isDesktopGraph() || event.pointerType === 'touch') return
  const bounds = canvas.getBoundingClientRect()
  const blocked = event.target instanceof Element && event.target.closest(
    isIsometric ? '.masthead, .hero-footer' : '.intro, .masthead, .hero-footer, .tender')
  scenePointer = blocked ? undefined : [event.clientX - bounds.left, event.clientY - bounds.top]
})
scene.addEventListener('pointerleave', () => { scenePointer = undefined })

const webglCanvas = document.querySelector<HTMLCanvasElement>('#network-webgl')!
async function initNetwork() {
  if (!isDesktopGraph() || network || webglCanvas.dataset.initializing) return
  webglCanvas.dataset.initializing = 'true'
  try {
    if (isIsometric) {
      const { createIsometricNetwork } = await import('./network-isometric')
      if (!isDesktopGraph()) return
      isometricNetwork = createIsometricNetwork(webglCanvas, nodes, hub)
      network = isometricNetwork
    } else {
      const { createTenderNetwork } = await import('./network-three')
      if (!isDesktopGraph()) return
      network = createTenderNetwork(webglCanvas, nodes, hub)
    }
    scene.dataset.webgl = ''
    resizeScene()
  } catch (error) {
    console.warn('The 3D tender network is unavailable. Using Canvas 2D.', error)
  } finally {
    delete webglCanvas.dataset.initializing
  }
}
webglCanvas.addEventListener('webglcontextlost', event => {
  event.preventDefault()
  delete scene.dataset.webgl
  network?.dispose()
  network = undefined
  isometricNetwork = undefined
  tooltip.hidden = true
  scene.classList.remove('node-hover')
})
webglCanvas.addEventListener('webglcontextrestored', initNetwork)
desktopLayout.addEventListener('change', () => {
  tooltip.hidden = true
  scene.classList.remove('node-hover')
  scenePointer = undefined
  if (isDesktopGraph()) void initNetwork()
})

orb.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return
  orb.setPointerCapture(event.pointerId)
  drag = { id: event.pointerId, x: event.clientX - offset[0], y: event.clientY - offset[1] }
})
orb.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return
  if (event.pointerType === 'mouse' && event.buttons === 0) {
    finishDrag(event)
    return
  }
  target = [event.clientX - drag.x, event.clientY - drag.y]
})

function finishDrag(event: PointerEvent) {
  if (drag?.id !== event.pointerId) return
  drag = undefined
  target = [0, 0]
}

orb.addEventListener('pointerup', finishDrag)
orb.addEventListener('pointercancel', finishDrag)
orb.addEventListener('lostpointercapture', finishDrag)
orb.addEventListener('keydown', event => {
  const moves: Record<string, Point> = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }
  const delta = moves[event.key]
  if (!delta) return
  event.preventDefault()
  target = [target[0] + delta[0], target[1] + delta[1]]
})
orb.addEventListener('click', event => {
  if (event.detail === 0) target = [0, 0]
})
orb.addEventListener('blur', () => { if (!drag) target = [0, 0] })

function setPaused(value: boolean) {
  paused = value
  autoplay.setAttribute('aria-pressed', String(value))
  autoplay.textContent = value ? 'Play demo' : 'Pause demo'
}

autoplay.addEventListener('click', () => {
  setPaused(!paused)
  if (phase === 'typing') {
    if (paused) {
      query.classList.remove('typing')
      status.textContent = 'Demo paused'
    } else startScenario(index, performance.now())
  } else if (phase === 'results') phaseStart = performance.now()
})
window.addEventListener('resize', finishFlights)
motion.addEventListener('change', finishFlights)
query.addEventListener('focus', () => {
  if (!isDesktopGraph() || phase === 'searching') return
  setPaused(true)
  query.classList.remove('typing')
})
query.addEventListener('input', () => { if (isDesktopGraph()) draft = query.textContent ?? '' })
query.addEventListener('keydown', event => {
  if (!isDesktopGraph() || event.key !== 'Enter' || event.shiftKey || event.isComposing) return
  event.preventDefault()
  startSearch(performance.now(), true)
})
function closeInlineAuth() {
  authTween?.kill()
  auth.hidden = true
  delete composer.dataset.auth
  send.setAttribute('aria-expanded', 'false')
}

if (isIsometric) {
  const promptPanel = composer.querySelector<HTMLElement>('.composer-inner')!
  send.setAttribute('aria-label', 'Log in or create an account to search')
  send.setAttribute('aria-expanded', 'false')
  send.setAttribute('aria-controls', auth.id)
  composer.addEventListener('click', () => {
    if (!auth.hidden) return
    const restoreKeyboardFocus = promptPanel.contains(document.activeElement)
    auth.hidden = false
    composer.dataset.auth = ''
    send.setAttribute('aria-expanded', 'true')
    if (restoreKeyboardFocus) auth.querySelector('a')!.focus({ preventScroll: true })
    authMessage.textContent = motion.matches ? authCopy : ''
    authTyping.length = 0
    if (!motion.matches) {
      authTween = gsap.to(authTyping, {
        length: authCopy.length, duration: .65, ease: 'none',
        onUpdate: () => { authMessage.textContent = authCopy.slice(0, Math.ceil(authTyping.length)) },
      })
    }
  })
  composer.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || auth.hidden) return
    event.preventDefault()
    closeInlineAuth()
    send.focus()
  })
} else {
  send.addEventListener('click', () => startSearch(performance.now(), true))
}
document.querySelector('#demo')!.addEventListener('click', () => {
  if (isIsometric) closeInlineAuth()
  setPaused(false)
  startScenario(0, performance.now())
})
motion.addEventListener('change', () => {
  if (!motion.matches) return
  setPaused(true)
  if (phase === 'typing') startScenario(index, performance.now())
})

const heroMotion = gsap.matchMedia()
heroMotion.add('(prefers-reduced-motion: no-preference)', () => {
  gsap.timeline({defaults: {ease: 'power3.out'}})
    .from('.headline-line > span', {yPercent: 105, duration: .7, stagger: .085, clearProps: 'transform'}, 0)
    .from('.lede', {opacity: .35, y: 9, duration: .45, clearProps: 'opacity,transform'}, .25)
    .from('.metrics > div', {opacity: .2, y: 7, duration: .52, stagger: .065, clearProps: 'opacity,transform'}, .37)
    .from('.dock', {opacity: .3, y: 11, duration: .65, clearProps: 'opacity,transform'}, .5)
})

setPaused(motion.matches)
startScenario(0, performance.now())
const networkReady = initNetwork()
if (isV4 && !motion.matches && isDesktopGraph() && scrollY < 3 && !location.hash) {
  introPlaying = true
  playSiteIntro({
    anchors: logoAnchors, groups: nodes.map(node => node.group), projection, map: canvas,
    ready: networkReady, reduced: motion,
    onFinish: () => {
      introPlaying = false
      if (phase === 'typing') phaseStart = performance.now()
    },
  })
}
if (isIsometric) void import('./workflow').then(({initWorkflow}) => initWorkflow(isV4 ? {holdDemo} : undefined))
wake()

export {}
