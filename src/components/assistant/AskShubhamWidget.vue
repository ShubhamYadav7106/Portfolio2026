<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  ArrowPathIcon, ArrowUpIcon, BriefcaseIcon, BugAntIcon, ChatBubbleLeftRightIcon,
  CodeBracketIcon, CubeIcon, FolderIcon, LightBulbIcon, StopIcon, TrashIcon, UserIcon, XMarkIcon,
} from '@heroicons/vue/24/outline'
import { onIntersect } from '../../composables/onIntersect'
import { MAX_MESSAGE_LENGTH, useChat } from '../../composables/useChat'
import { respondToChat, isMockDevelopment } from '../../services/assistant/chatProvider'
import { MODES } from '../../services/assistant/modes'
import AssistantMark from './AssistantMark.vue'
import AssistantRobot from './AssistantRobot.vue'
import ChatMessage from './ChatMessage.vue'
import ModeSelector from './ModeSelector.vue'

const { activeMode, messages, isLoading, isWaitingForResponse, error, notice, canRetry, hasHistory, setMode, send, retry, stop, clear } = useChat(respondToChat)
const animateModeSwitch = ref(false)
const mode = computed(() => MODES[activeMode.value])
const isOpen = ref(false)
const projecting = ref(false)
const projection = ref(null)
const eating = ref(false)
const thanking = ref(false)
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const isMobile = ref(false)
const drafts = ref({ recruiter: '', general: '' })
const draft = computed({ get: () => drafts.value[activeMode.value], set: value => { drafts.value[activeMode.value] = value } })
const launcher = ref(null)
const launcherInView = onIntersect(launcher, false, { threshold: 0.01 })
const pageVisible = ref(!document.hidden)
const launcherHidden = computed(() => isOpen.value && !projecting.value)
const launcherPaused = computed(() => isOpen.value || !pageVisible.value || !launcherInView.value)
const greetingFinished = ref(false)
const panel = ref(null)
const composer = ref(null)
const transcript = ref(null)
const viewport = ref({})
const isKeyboardOpen = ref(false)
const unread = ref(false)
const hasConversation = computed(() => messages.value.length > 0)
const canSend = computed(() => draft.value.trim().length > 0 && draft.value.length <= MAX_MESSAGE_LENGTH && !isLoading.value)
const selectedSuggestions = ref({ recruiter: [], general: [] })
// FAQ and quick actions use this same catalog and selectedSuggestions state.
const recruiterSuggestions = [
  ...[
    ['Why should we hire Shubham?', 'Why hire Shubham?', 'fit', 'hiring-fit'],
    ['Why should we hire him?', 'Why hire him?', 'fit', 'hiring-fit'],
    ['What are his strengths?', 'Strengths', 'strengths'],
    ['What is his weakness?', 'Growth areas', 'growth'],
    ['Tell me about Shubham.', 'About Shubham', 'profile'],
    ['What is his internship experience?', 'Internship experience', 'experience'],
    ['What projects has he built?', 'His projects', 'projects', 'projects-overview'],
    ['How does he handle challenges?', 'Challenges', 'growth'],
    ['Is he willing to relocate?', 'Relocation', 'availability'],
    ['When can he join?', 'Joining', 'availability', 'joining'],
  ].map(([question, quick, topic, displayGroup]) => ({ question, quick, topic, displayGroup, hr: true, match: /hir(?:e|ing)|strength|weakness|challenge|background/i, related: ['skills', 'experience', 'projects'] })),
  { topic: 'skills', quick: 'Skills', label: 'What does Shubham work with?', detail: 'Core languages & technologies', question: 'What are Shubham’s main technical skills?', match: /skill|tech|stack|react|javascript/i, related: ['projects', 'experience'] },
  { topic: 'experience', quick: 'Internships', label: 'Tell me about his experience', detail: 'Roles & contributions', question: 'What experience does Shubham have?', match: /intern|experience|company|role|indux/i, related: ['projects', 'skills'] },
  { topic: 'skills', quick: 'Full Tech Stack', label: 'Full Tech Stack', detail: 'All skills, organized by category', question: 'What is Shubham’s full tech stack?', match: /skill|tech|stack/i, related: ['projects', 'experience'] },
  { topic: 'projects', displayGroup: 'projects-overview', quick: 'Featured Projects', label: 'Which projects should I explore?', detail: 'Portfolio projects & company work', question: 'What projects has Shubham worked on?', match: /project|built|crm|eventverse/i, related: ['experience', 'skills', 'github'] },
  { topic: 'projects', quick: 'Real-World Project', label: 'What real-world project has Shubham worked on?', detail: 'Practical internship & company work', question: 'What real-world project has Shubham worked on?', match: /real.world|crm/i, related: ['experience', 'skills'] },
  { topic: 'contact', quick: 'Contact', label: 'How can I get in touch?', detail: 'Email & LinkedIn', question: 'How can I contact Shubham?', match: /contact|email|reach/i, related: ['resume', 'availability', 'linkedin'] },
  { topic: 'education', quick: 'Education', label: 'Where is he studying?', detail: 'Degree & university', question: 'What is Shubham studying, and at which university?', match: /educat|college|degree|course|university/i, related: ['achievements', 'skills'] },
  { topic: 'achievements', quick: 'Achievements', label: 'What has he achieved?', detail: 'Awards & recognition', question: 'What awards has Shubham received?', match: /award|achiev|certif|hackathon/i, related: ['projects', 'education'] },
  { topic: 'resume', quick: 'Resume', label: 'Where can I view his résumé?', detail: 'View his professional background', question: 'Where can I view Shubham’s résumé?', match: /resume|résumé|\bcv\b/i, related: ['experience', 'contact'] },
  { topic: 'availability', displayGroup: 'joining', quick: 'Availability', label: 'When can he join?', detail: 'Joining & opportunities', question: 'When can Shubham join a job or internship?', match: /availab|join|hiring|relocat/i, related: ['contact', 'resume'] },
  { topic: 'experience', quick: 'Training', label: 'Explore his training experience', question: 'What training experience does Shubham have?', match: /train(?:ing|ee)/i, related: ['skills', 'projects'] },
  { topic: 'experience', quick: 'Internship Timeline', label: 'Explore his internship and training timeline', question: 'Show Shubham’s internship and training timeline with roles, companies, dates and durations.', match: /timeline|chronolog|dates|duration/i, related: ['resume', 'skills', 'projects'] },
  { topic: 'github', quick: 'GitHub', label: 'Explore his GitHub profile', detail: 'His public developer profile', question: 'What is Shubham’s GitHub profile link?', match: /github|repositori/i, related: ['projects', 'skills', 'linkedin'] },
  { topic: 'linkedin', quick: 'LinkedIn', label: 'Connect with him on LinkedIn', detail: 'His professional profile', question: 'What is Shubham’s LinkedIn profile link?', match: /linkedin|linkdin/i, related: ['resume', 'experience', 'contact'] },
]
const suggestionKey = question => question.trim().toLowerCase().replace(/[?.!]+$/, '')
// Equivalence groups affect display/rotation only; submitted question text and
// the complete catalog stay intact. Distinct scopes (core/full skills, training/
// internships, and personal/company projects) remain separate suggestions.
const displaySuggestionKey = (question, selectedMode = activeMode.value) => selectedMode === 'recruiter'
  ? recruiterSuggestions.find(item => suggestionKey(item.question) === suggestionKey(question))?.displayGroup || suggestionKey(question)
  : suggestionKey(question)
const suggestionPool = computed(() => {
  const options = activeMode.value === 'recruiter'
    ? [...recruiterSuggestions.filter(item => !item.hr), ...recruiterSuggestions.filter(item => item.hr)]
    : [...mode.value.suggestions, ...mode.value.followups]
  if (activeMode.value !== 'recruiter') return [...new Map(options.map(item => [suggestionKey(item.question), item])).values()]
  // Prefer existing descriptive questions, then the first clearly named HR
  // version, without moving or duplicating the original starter FAQs.
  const unique = new Map()
  for (const item of options) {
    const key = displaySuggestionKey(item.question)
    if (!unique.has(key)) unique.set(key, item)
  }
  return [...unique.values()]
})
const unusedSuggestions = computed(() => suggestionPool.value.filter(item => !selectedSuggestions.value[activeMode.value].includes(displaySuggestionKey(item.question))))
const welcomeScreens = {
  recruiter: {
    heading: 'Meet Shubham, through AI.',
    description: 'Explore my skills, experience and the things I build.',
    section: 'Explore my profile',
    placeholder: 'Ask me about Shubham...',
    cards: [
      { icon: CubeIcon, label: 'Tech Stack', detail: 'Skills & technologies', question: 'What are Shubham’s main technical skills?' },
      { icon: BriefcaseIcon, label: 'Experience', detail: 'Roles & contributions', question: 'What experience does Shubham have?' },
      { icon: FolderIcon, label: 'My Projects', detail: 'Explore my work', question: 'What projects has Shubham worked on?' },
      { icon: UserIcon, label: 'About Shubham', detail: 'Get to know me', question: 'Tell me about Shubham.' },
    ],
  },
  general: {
    heading: 'Curiosity starts here.',
    description: 'Ask questions, explore ideas and learn something new.',
    section: 'What would you like to explore?',
    placeholder: 'Ask me anything...',
    cards: [
      { icon: CodeBracketIcon, label: 'Programming', detail: 'Quick coding questions', question: 'When should I use ref instead of reactive in Vue? Answer in two sentences.' },
      { icon: BugAntIcon, label: 'Debug a problem', detail: 'Find a quick fix', question: 'My JavaScript array is undefined when I call .map(). What is one quick fix? Answer in two sentences.' },
      { icon: LightBulbIcon, label: 'Learn a concept', detail: 'Simple explanations', question: 'What does the JavaScript event loop do? Explain it in two plain-language sentences.' },
      { icon: ChatBubbleLeftRightIcon, label: 'Quick Questions', detail: 'Everyday questions & facts', question: 'Why does salt help melt ice on roads? Answer in one sentence.' },
    ],
  },
}
const welcome = computed(() => welcomeScreens[activeMode.value])
const quickActions = computed(() => {
  if (activeMode.value !== 'recruiter') return unusedSuggestions.value.filter(item => !item.detail).slice(0, 2)
  const questions = messages.value.filter(item => item.role === 'user').map(item => item.text)
  const latest = questions.at(-1) || ''
  const currentTopics = recruiterSuggestions.filter(item => item.match.test(latest))
  const related = new Set(currentTopics.flatMap(item => item.related))
  const score = item => (related.has(item.topic) ? 2 : 0) - (questions.some(question => item.match.test(question)) ? 3 : 0)
  const available = [...unusedSuggestions.value].sort((a, b) => score(b) - score(a))
  // Offer every remaining unused question before wrapping to the next cycle.
  // Fill the final row without duplicate meanings or the just-selected question.
  if (available.length < 4) {
    const remaining = new Set(available.map(item => displaySuggestionKey(item.question)))
    const latestUsed = selectedSuggestions.value.recruiter.at(-1)
    available.push(...suggestionPool.value.filter(item => !remaining.has(displaySuggestionKey(item.question)) && displaySuggestionKey(item.question) !== latestUsed).sort((a, b) => score(b) - score(a)))
  }
  return available.slice(0, 4)
})

function chooseSuggestion(item) {
  if (!submit(item.question)) return
  void nextTick(() => (isMobile.value ? panel.value : composer.value)?.focus())
}
let mobileQuery
let panelMotion
let retargetFrame

function panelFrame(rect, radius) {
  return {
    left: `${rect.left}px`, top: `${rect.top}px`, right: 'auto', bottom: 'auto',
    width: `${rect.width}px`, height: `${rect.height}px`, maxWidth: 'none',
    borderRadius: radius,
  }
}

function freezePanel(element) {
  const rect = element.getBoundingClientRect()
  Object.assign(element.style, panelFrame(rect, getComputedStyle(element).borderRadius))
  return rect
}

function cancelPanelMotion(interrupted) {
  const motion = panelMotion
  if (interrupted && motion?.element === interrupted && projecting.value) {
    interrupted.dataset.launcherOpacity = getComputedStyle(launcher.value.parentElement).opacity
    interrupted.style.opacity = getComputedStyle(interrupted).opacity
    freezePanel(interrupted)
  }
  panelMotion = undefined
  cancelAnimationFrame(retargetFrame)
  retargetFrame = undefined
  motion?.animations.forEach(animation => animation.cancel())
  if (motion && projecting.value) {
    motion.element.style.removeProperty('transform-origin')
    projecting.value = false
  }
  eating.value = false
}

function playPanelMotion(element, animations, done, retarget) {
  const motion = { element, animations, retarget }
  panelMotion = motion
  void Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
    if (panelMotion !== motion) return
    const atePanel = eating.value
    cancelPanelMotion()
    done()
    if (atePanel && !isOpen.value && !reducedMotion.matches) thanking.value = true
  })
}

function enterPanel(element, done) {
  const robot = launcher.value
  const core = robot?.querySelector('.robot-core')
  const beam = projection.value
  const scan = element.querySelector('.projection-scan')
  if (!core || !beam || !scan || !element.animate || reducedMotion.matches) {
    projecting.value = false
    done()
    return
  }

  // Fixed offsets describe the final panel even while its transform is animated.
  function alignProjection() {
    const source = core.getBoundingClientRect()
    const x = source.left + source.width / 2
    const y = source.top + source.height / 2
    const left = element.offsetLeft
    const top = element.offsetTop
    const width = element.offsetWidth
    const edge = top + element.offsetHeight * .15
    const nearEdge = left + width * .08
    const farEdge = left + width * .92
    const beamLeft = Math.floor(Math.min(x - 2, nearEdge))
    const beamTop = Math.floor(Math.min(y, edge))
    const beamWidth = Math.ceil(Math.max(x + 2, farEdge)) - beamLeft
    const beamHeight = Math.ceil(Math.max(y, edge)) - beamTop
    const coreX = x - beamLeft
    const coreY = y - beamTop
    const edgeY = edge - beamTop
    element.style.transformOrigin = `${x - left}px ${y - top}px`
    Object.assign(beam.style, {
      left: `${beamLeft}px`, top: `${beamTop}px`,
      width: `${beamWidth}px`, height: `${beamHeight}px`,
      transformOrigin: `${coreX}px ${coreY}px`,
      clipPath: `polygon(${coreX - 2}px ${coreY}px, ${nearEdge - beamLeft}px ${edgeY}px,
        ${farEdge - beamLeft}px ${edgeY}px, ${coreX + 2}px ${coreY}px)`,
    })
    beam.style.background = `radial-gradient(ellipse ${width}px ${Math.max(1, y - edge)}px at ${coreX}px ${coreY}px,
      rgb(130 248 255 / .8), rgb(33 204 244 / .24) 38%, transparent 100%)`
  }
  alignProjection()
  const timing = { duration: 820, fill: 'both' }
  const surface = element.animate([
    { opacity: 0, transform: 'perspective(1100px) rotateX(22deg) scale(.12, .04)' },
    { opacity: 0, transform: 'perspective(1100px) rotateX(22deg) scale(.12, .04)', offset: .2, easing: 'cubic-bezier(.2,.65,.32,1)' },
    { opacity: .82, transform: 'perspective(1100px) rotateX(6deg) scale(.91,.88)', offset: .62, easing: 'ease-out' },
    { opacity: 1, transform: 'perspective(1100px) rotateX(0deg) scale(1)', offset: .83 },
    { opacity: 1, transform: 'none' },
  ], timing)
  const light = beam.animate([
    { opacity: 0, transform: 'scale(.01)' },
    { opacity: 0, transform: 'scale(.01)', offset: .12, easing: 'ease-out' },
    { opacity: 1, transform: 'scale(1)', offset: .5 },
    { opacity: .45, transform: 'scale(1)', offset: .83 },
    { opacity: 0, transform: 'scale(1)' },
  ], timing)
  const lines = scan.animate([
    { opacity: 0, transform: 'translateY(0)' },
    { opacity: 1, transform: 'translateY(-4px)', offset: .42 },
    { opacity: 0, transform: 'translateY(-12px)', offset: .83 },
    { opacity: 0, transform: 'translateY(-12px)' },
  ], timing)
  const fadeRobot = robot.parentElement.animate([
    { opacity: 1 }, { opacity: 1, offset: .83 }, { opacity: 0 },
  ], timing)
  playPanelMotion(element, [surface, light, lines, fadeRobot], done, alignProjection)
}

// The lower edge narrows first. Once it reaches the mouth, advance the
// clipping plane by the same distance the surface travels through it.
function suctionFrames(rect, target, mouthWidth) {
  const dx = target.x - rect.left - rect.width / 2
  const dy = target.y - rect.bottom
  const throat = mouthWidth * 1.4 / rect.width
  const lift = Math.min(116, rect.height * .23)
  function frame(offset, x, y, scaleX, scaleY, tilt, bend, swallowed = 0) {
    const edge = 100 - swallowed
    const waist = edge * .62
    const inset = bend
    const clipPath = `polygon(0 0, 100% 0, ${100 - inset * .36}% ${waist}%,
      ${100 - inset}% ${edge}%, ${inset}% ${edge}%, ${inset * .36}% ${waist}%)`
    return {
      offset, clipPath,
      transform: `translate(${x}px, ${y}px) perspective(900px) rotateZ(${tilt}deg)
        scale(${scaleX}, ${scaleY}) rotateX(${bend}deg) translateY(${swallowed}%)`,
    }
  }
  return [
    frame(0, 0, 0, 1, 1, 0, 0),
    frame(.08, 0, 0, 1, 1, 0, 0),
    frame(.24, dx * .08, -lift, .94, .84, -2, 5),
    frame(.48, dx * .49, dy * .45 - lift, .69, .62, 7, 16),
    frame(.66, dx * .88, dy - lift * .46, .32, .36, 13, 31),
    frame(.76, dx, dy, throat * 4, .24, 12, 38),
    frame(.89, dx, dy, throat * 2, .19, 6, 26, 44),
    frame(1, dx, dy, throat, .12, 0, 0, 100),
  ]
}

function leavePanel(element, done) {
  const robot = launcher.value
  const mouth = robot?.querySelector('.robot-mouth')
  element.inert = true
  element.style.pointerEvents = 'none'
  element.setAttribute('aria-hidden', 'true')
  if (!mouth || !element.animate || reducedMotion.matches || document.hidden) {
    done()
    return
  }

  const rect = freezePanel(element)
  const bounds = mouth.getBBox()
  const svg = mouth.ownerSVGElement
  if (!bounds.width || !rect.width || !svg.getScreenCTM()) {
    done()
    return
  }
  // Keep the target in the SVG's coordinate system while the jaw changes shape.
  const center = new DOMPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
  function trajectory() {
    const matrix = svg.getScreenCTM()
    return suctionFrames(rect, center.matrixTransform(matrix), bounds.width * matrix.a)
  }
  eating.value = true
  element.style.transformOrigin = '50% 100%'
  // Bring the launcher in front until the lifting panel clears its face.
  const reveal = robot.parentElement.animate([
    { opacity: Number(element.dataset.launcherOpacity ?? 0), zIndex: 42 },
    { opacity: 1, zIndex: 42, offset: .08 },
    { opacity: 1, zIndex: 42, offset: .24 },
    { opacity: 1, zIndex: 9, offset: .241 },
    { opacity: 1, zIndex: 9 },
  ], { duration: 850, fill: 'both' })
  const suction = element.animate(trajectory(), { duration: 850, fill: 'both' })
  const eyes = robot.querySelector('.robot-eyes')
  const body = robot.querySelector('#assistant-robot-figure')
  const timing = { duration: 1480, fill: 'both' }
  const smile = mouth.getAttribute('d')
  const wide = 'M41 34.4Q50 24 59 34.4Q50 44.8 41 34.4Z'
  const chew = 'M44 34.4Q50 29 56 34.4Q50 40 44 34.4Z'
  const canMorphPath = CSS.supports('d', `path("${wide}")`)
  function bite(offset, path) {
    const frame = { offset, easing: 'ease-in-out' }
    if (canMorphPath) return { ...frame, d: `path("${path}")` }
    // Scale the smile itself on browsers without CSS path interpolation.
    const scale = path === wide ? '2, 3' : path === chew ? '1.4, 1.7' : '1, 1'
    return { ...frame, transform: `scale(${scale})` }
  }
  const jaw = mouth.animate([
    bite(0, smile), bite(.22, wide), bite(.575, wide),
    bite(.63, smile), bite(.68, chew), bite(.73, smile), bite(.78, chew),
    bite(.83, smile), bite(1, smile),
  ], timing)
  const excitement = eyes.animate([
    { transform: 'scale(1)' },
    { offset: .19, transform: 'translateY(-2px) scale(1.14)' },
    { offset: .57, transform: 'translateY(-2px) scale(1.08)' },
    { offset: .65, transform: 'scaleY(.68)' },
    { offset: .83, transform: 'scaleY(.85)' },
    { offset: .9, transform: 'scaleY(.12)' },
    { transform: 'scale(1)' },
  ], timing)
  const swallow = body.animate([
    { transform: 'scale(1)' },
    { offset: .58, transform: 'scale(1)' },
    { offset: .63, transform: 'scale(1.035, .96)' },
    { offset: .68, transform: 'scale(1)' },
    { offset: .73, transform: 'scale(1.03, .96)' },
    { offset: .78, transform: 'scale(1)' },
    { offset: .83, transform: 'scale(1.025, .97)' },
    { offset: .9, transform: 'scale(.96, 1.055)' },
    { transform: 'scale(1)' },
  ], timing)
  playPanelMotion(element, [reveal, suction, jaw, excitement, swallow], done, () => {
    if (suction.playState === 'running' && svg.isConnected) suction.effect.setKeyframes(trajectory())
  })
}

function updateViewport() {
  if (panelMotion?.retarget && retargetFrame == null && !document.hidden) {
    retargetFrame = requestAnimationFrame(() => {
      retargetFrame = undefined
      panelMotion?.retarget?.()
    })
  }
  const visible = window.visualViewport
  const menu = document.querySelector('#navbar > div > button')?.getBoundingClientRect()
  isKeyboardOpen.value = Boolean(visible && visible.height < window.innerHeight * .75)
  viewport.value = {
    '--ask-viewport-height': `${visible?.height ?? window.innerHeight}px`,
    '--ask-viewport-top': `${visible?.offsetTop ?? 0}px`,
    '--ask-menu-top': `${Math.max(8, (menu?.bottom ?? 72) + 8 - (visible?.offsetTop ?? 0))}px`,
    '--ask-mobile-bottom-inset': isKeyboardOpen.value ? '0px' : 'env(safe-area-inset-bottom, 0px)',
  }
}

function updateMobile() {
  isMobile.value = mobileQuery.matches
  updateViewport()
}

async function open() {
  if (isOpen.value) return
  thanking.value = false
  cancelPanelMotion()
  updateViewport()
  projecting.value = !reducedMotion.matches && !document.hidden
  isOpen.value = true
  unread.value = false
  await nextTick()
  // Keep the phone keyboard closed until the visitor chooses to type.
  if (isMobile.value) panel.value?.focus({ preventScroll: true })
  else composer.value?.focus({ preventScroll: true })
  scrollToLatest()
}

async function close(restoreFocus = true) {
  if (!isOpen.value) return
  greetingFinished.value = true
  isOpen.value = false
  await nextTick()
  if (restoreFocus && !isOpen.value) launcher.value?.focus({ preventScroll: true })
}

function closeFromOutside(event) {
  if (!isOpen.value || event.composedPath().includes(panel.value)) return
  void close(false)
}

function resizeComposer() {
  if (!composer.value) return
  composer.value.style.height = 'auto'
  composer.value.style.height = `${Math.min(composer.value.scrollHeight, 112)}px`
}

function submit(question = draft.value) {
  const submittedMode = activeMode.value
  if (!send(question)) return false
  const key = displaySuggestionKey(question, submittedMode)
  if (suggestionPool.value.some(item => displaySuggestionKey(item.question, submittedMode) === key)) {
    // A wrapped quick reply starts the next cycle. General Mode retains its
    // existing session-only behavior.
    if (submittedMode === 'recruiter' && selectedSuggestions.value[submittedMode].includes(key)) selectedSuggestions.value[submittedMode] = []
    if (!selectedSuggestions.value[submittedMode].includes(key)) selectedSuggestions.value[submittedMode].push(key)
    if (submittedMode === 'recruiter' && !unusedSuggestions.value.length) selectedSuggestions.value[submittedMode] = [key]
  }
  drafts.value[submittedMode] = ''
  unread.value = false
  void nextTick(resizeComposer)
  return true
}

function onComposerKeydown(event) {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault()
    submit()
  }
}

function scrollToLatest(force = true) {
  const element = transcript.value
  if (!element) return
  if (force) element.scrollTop = hasConversation.value ? element.scrollHeight : 0
}

watch(() => [messages.value.length, messages.value.at(-1)?.text.length, isLoading.value, error.value, notice.value], async (current, previous) => {
  const element = transcript.value
  const nearBottom = !element || element.scrollHeight - element.scrollTop - element.clientHeight < 100
  const userSent = messages.value.at(-1)?.role === 'user'
  await nextTick()
  if (nearBottom || userSent || !hasConversation.value) scrollToLatest()
  else if (current[0] !== previous?.[0] || current[1] !== previous?.[1]) unread.value = true
})

function switchDashboardMode(nextMode) {
  if (nextMode === activeMode.value) return
  animateModeSwitch.value = true
  setMode(nextMode)
  void nextTick(() => { animateModeSwitch.value = false })
}

function removeModeContent(_element, done) {
  done()
}

watch(activeMode, async () => {
  unread.value = false
  await nextTick()
  resizeComposer()
  scrollToLatest()
})

function onDocumentKeydown(event) {
  if (!isOpen.value) return
  if (event.key === 'Escape') {
    event.preventDefault()
    void close()
    return
  }
}

function clearChat() {
  clear()
  selectedSuggestions.value = { recruiter: [], general: [] }
  drafts.value = { recruiter: '', general: '' }
  unread.value = false
  void nextTick(() => {
    resizeComposer()
    if (!isMobile.value) composer.value?.focus({ preventScroll: true })
  })
}

function followSource() {
  void close(false)
}

function updatePageVisibility() {
  pageVisible.value = !document.hidden
  for (const animation of panelMotion?.animations ?? []) {
    if (reducedMotion.matches) animation.finish()
    else if (document.hidden && animation.playState === 'running') animation.pause()
    else if (!document.hidden && animation.playState === 'paused') animation.play()
  }
  if (!document.hidden) updateViewport()
}

onMounted(() => {
  mobileQuery = window.matchMedia('(max-width: 639px)')
  updateMobile()
  mobileQuery.addEventListener('change', updateMobile)
  document.addEventListener('keydown', onDocumentKeydown)
  document.addEventListener('click', closeFromOutside, true)
  document.addEventListener('visibilitychange', updatePageVisibility)
  reducedMotion.addEventListener('change', updatePageVisibility)
  window.visualViewport?.addEventListener('resize', updateViewport)
  window.visualViewport?.addEventListener('scroll', updateViewport)
  window.addEventListener('resize', updateViewport)
})

onBeforeUnmount(() => {
  cancelPanelMotion()
  mobileQuery?.removeEventListener('change', updateMobile)
  document.removeEventListener('keydown', onDocumentKeydown)
  document.removeEventListener('click', closeFromOutside, true)
  document.removeEventListener('visibilitychange', updatePageVisibility)
  reducedMotion.removeEventListener('change', updatePageVisibility)
  window.visualViewport?.removeEventListener('resize', updateViewport)
  window.visualViewport?.removeEventListener('scroll', updateViewport)
  window.removeEventListener('resize', updateViewport)
})
</script>

<template>
  <Teleport to="body">
    <div class="ask-shubham" :class="{ 'ask-shubham--hidden-tab': !pageVisible }" :style="viewport">
      <div v-if="projecting" ref="projection" class="projection-beam" aria-hidden="true" />
      <Transition :css="false" @enter="enterPanel" @leave="leavePanel" @enter-cancelled="cancelPanelMotion" @leave-cancelled="cancelPanelMotion">
        <section
          v-if="isOpen"
          id="ask-shubham-panel"
          ref="panel"
          class="chat-panel"
          :class="{ 'chat-panel--keyboard': isMobile && isKeyboardOpen }"
          role="dialog"
          :aria-hidden="!isOpen ? 'true' : undefined"
          :inert="!isOpen || undefined"
          aria-labelledby="ask-shubham-title"
          :aria-describedby="isMockDevelopment ? 'ask-preview-description' : undefined"
          tabindex="-1"
        >
          <div v-if="projecting" class="projection-scan" aria-hidden="true" />
          <header class="chat-header">
            <div class="header-identity">
              <div class="header-avatar">
                <Transition name="mode-blink" :css="animateModeSwitch && hasConversation" :duration="240" @leave="removeModeContent">
                  <AssistantMark :key="activeMode" />
                </Transition>
              </div>
              <div>
                <h2 id="ask-shubham-title">S.Y. AI</h2>
                <p>Your intelligent companion</p>
              </div>
            </div>
            <div class="header-actions">
              <button class="icon-button" :disabled="!hasHistory" aria-label="Clear chat" title="Clear both conversations" @click="clearChat"><TrashIcon /></button>
              <button class="icon-button close-chat" aria-label="Close chat" title="Close chat (Escape)" @click="close()"><XMarkIcon /></button>
            </div>
            <ModeSelector :model-value="activeMode" @update:model-value="switchDashboardMode" />
          </header>

          <div v-if="isMockDevelopment" id="ask-preview-description" class="preview-bar">
            <span class="preview-badge">Mock</span>
            <span>Local preview. No messages are sent.</span>
          </div>

          <div ref="transcript" class="chat-transcript" role="log" tabindex="0" :aria-label="`${mode.label} conversation with S.Y. AI`" aria-live="polite" aria-relevant="additions text" :aria-busy="isLoading">
            <div v-if="!hasConversation" class="chat-welcome">
              <Transition name="mode-blink" :css="animateModeSwitch" :appear="animateModeSwitch" :duration="240" @leave="removeModeContent">
                <AssistantMark :key="activeMode" full class="welcome-robot" />
              </Transition>
              <Transition name="mode-welcome" :css="animateModeSwitch" :appear="animateModeSwitch" @leave="removeModeContent">
                <div :key="activeMode">
                  <h3>{{ welcome.heading }}</h3>
                  <p class="welcome-description">{{ welcome.description }}</p>
                  <h4>{{ welcome.section }}</h4>
                  <div class="suggested-questions">
                    <button v-for="card in welcome.cards" :key="card.label" type="button" class="suggestion" :disabled="isLoading" @click="chooseSuggestion(card)">
                      <component :is="card.icon" aria-hidden="true" />
                      <span class="suggestion-copy">{{ card.label }}<small>{{ card.detail }}</small></span>
                    </button>
                  </div>
                </div>
              </Transition>
            </div>

            <template v-else>
              <ChatMessage v-for="message in messages" :key="message.id" :message="message" @navigate="followSource" />
              <div v-if="isWaitingForResponse" class="loading-response" role="status" aria-atomic="true">
                <AssistantMark />
                <span>{{ isMockDevelopment ? 'Thinking (mock)' : 'Thinking' }}<span class="sr-only">...</span></span>
                <span class="loading-dots" aria-hidden="true"><i /><i /><i /></span>
              </div>
              <div v-if="error || (canRetry && !isLoading)" class="response-feedback">
                <p v-if="error" role="alert">{{ error }}</p>
                <p v-else>{{ notice }}</p>
                <button class="retry-button" @click="retry"><ArrowPathIcon aria-hidden="true" />Retry response</button>
              </div>
            </template>
          </div>

          <button v-if="unread" class="new-response" @click="scrollToLatest(); unread = false">New response ↓</button>

          <footer class="chat-footer">
            <div v-if="hasConversation && quickActions.length" class="followup-questions" :class="{ 'followup-questions--pending': isLoading }" :aria-hidden="isLoading ? 'true' : undefined" aria-label="More questions">
              <button v-for="followup in quickActions" :key="followup.question" :disabled="isLoading" @click="chooseSuggestion(followup)">{{ followup.quick || followup.label }}</button>
            </div>
            <form class="composer" @submit.prevent="submit()">
              <label class="sr-only" for="ask-shubham-input">{{ activeMode === 'recruiter' ? 'Ask about Shubham’s portfolio' : 'Ask a programming question' }}</label>
              <textarea
                id="ask-shubham-input"
                ref="composer"
                v-model="draft"
                name="question"
                rows="1"
                :maxlength="MAX_MESSAGE_LENGTH"
                :aria-describedby="draft.length > 500 ? 'ask-character-count' : undefined"
                :placeholder="welcome.placeholder"
                @input="resizeComposer"
                @keydown="onComposerKeydown"
              />
              <button v-if="isLoading" type="button" class="send-button" aria-label="Stop response" title="Stop response" @click="stop"><StopIcon /></button>
              <button v-else type="submit" class="send-button" :disabled="!canSend" aria-label="Send message" title="Send message"><ArrowUpIcon /></button>
            </form>
            <div v-if="draft.length > 500" class="composer-meta">
              <span id="ask-character-count">{{ draft.length }}/{{ MAX_MESSAGE_LENGTH }}</span>
            </div>
            <p class="disclaimer">AI responses can be mistaken.</p>
          </footer>
          <p class="sr-only" role="status">{{ !canRetry ? notice : '' }}</p>
        </section>
      </Transition>

      <div class="launcher-spot" :class="{ 'launcher-spot--projecting': projecting, 'launcher-spot--hidden': launcherHidden, 'launcher-spot--paused': launcherPaused }">
        <p v-if="!greetingFinished" v-show="!isOpen" class="launcher-greeting" aria-hidden="true" @animationend="greetingFinished = true">Hi! 👋 How are you?<br />Welcome to my portfolio.<br />Have any questions? Ask me!</p>
        <p v-if="thanking" class="launcher-greeting launcher-thanks" role="status" @animationend="thanking = false">Thank you! 😋</p>
        <button ref="launcher" type="button" class="chat-launcher" :aria-hidden="isOpen ? 'true' : undefined" :inert="isOpen || undefined" aria-label="Open Ask Shubham AI" aria-haspopup="dialog" :aria-controls="isOpen ? 'ask-shubham-panel' : undefined" :aria-expanded="isOpen" @click="open">
          <AssistantRobot :class="{ 'is-projecting': projecting, 'is-eating': eating, 'is-thanking': thanking }" />
        </button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* UI craft guided by unslop, Damir Sokolovsky (@heydamir), CC BY 4.0.
   https://heydamir.design/unslop */
.ask-shubham {
  --ask-accent-light: #227369;
  --ask-panel-right: 24px;
  --mascot-shadow: rgb(15 23 42 / .24);
  font-family: 'Source Code Pro', monospace;
  font-size: 14px;
  line-height: 1.5;
  --ask-text: #252927;
  color: var(--ask-text);
}
:global(html.dark .ask-shubham) {
  --ask-accent-light: #88bfb2;
  --ask-text: #eeefea;
  --mascot-shadow: rgb(0 0 0 / .55);
}
button, textarea, a { -webkit-tap-highlight-color: transparent; }
button { font: inherit; cursor: pointer; }
button:disabled { cursor: default; }
button:focus-visible, textarea:focus-visible { outline: 2px solid var(--ask-accent-light); outline-offset: 3px; }
.launcher-spot {
  --launcher-play-state: running;
  position: fixed; z-index: 9;
  right: var(--mascot-right);
  bottom: max(24px, calc(env(safe-area-inset-bottom) + 16px));
  pointer-events: none;
}
.launcher-spot::after {
  content: '';
  position: absolute;
  top: calc(100% + 4px); left: 42%;
  width: 64%; height: 9%;
  transform: translateX(-50%);
  background: radial-gradient(ellipse, var(--mascot-shadow), transparent 72%);
  pointer-events: none;
}
.launcher-spot--paused { --launcher-play-state: paused; }
.launcher-spot--hidden { opacity: 0; visibility: hidden; }
.chat-launcher {
  position: relative;
  display: block;
  width: var(--mascot-size); height: var(--mascot-size); padding: 0;
  border: 0; border-radius: 16px;
  background: transparent;
  pointer-events: auto;
}
.chat-launcher > .assistant-robot {
  /* Fit the painted figure and leave room for the hand to swing right. */
  position: absolute;
  top: -4px; left: 42%;
  width: 124%; height: 124%;
  transform: translateX(-50%);
}
.launcher-spot--hidden .chat-launcher { pointer-events: none; }
.launcher-greeting {
  --greeting-start-opacity: 0;
  --greeting-rise: 4px;
  position: absolute;
  right: 0; bottom: calc(100% + 4px);
  width: max-content;
  max-width: min(28ch, calc(100vw - var(--mascot-right) - 12px));
  overflow-wrap: normal;
  pointer-events: none;
  margin: 0;
  color: var(--ask-text);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
  text-align: right;
  animation: launcher-greeting 6s ease-out both;
  animation-play-state: var(--launcher-play-state);
}
.launcher-thanks { animation-duration: 3s; }
@keyframes launcher-greeting {
  0% { opacity: var(--greeting-start-opacity); transform: translateY(var(--greeting-rise)); }
  8%, 93% { opacity: 1; transform: translateY(0); }
  100% { opacity: 0; }
}
.chat-panel {
  --ask-bg: #fbfcfe;
  --ask-soft: #edf2f7;
  --ask-surface: #fff;
  --ask-text: #122238;
  --ask-muted: #52647a;
  --ask-border: #dce4ed;
  --ask-control-border: #aabacb;
  --ask-accent: #006e87;
  --ask-link: #006981;
  --ask-accent-light: #027991;
  --ask-tint: #def7fc;
  --ask-ring: #8cd6e6;
  color: var(--ask-text);
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  position: fixed; z-index: 40;
  right: max(var(--ask-panel-right), env(safe-area-inset-right));
  bottom: max(24px, calc(env(safe-area-inset-bottom) + 16px));
  width: 440px; height: min(704px, calc(100vh - 48px)); height: min(680px, calc(100dvh - 48px - env(safe-area-inset-top) - env(safe-area-inset-bottom)));
  display: flex; flex-direction: column; overflow: hidden;
  border: 1px solid var(--ask-border); border-radius: 20px;
  background: var(--ask-bg); box-shadow: 0 12px 36px #06183324;
  isolation: isolate; transform-origin: bottom right;
}
:global(html.dark .ask-shubham .chat-panel) {
  --ask-bg: #0b1425;
  --ask-soft: #101e33;
  --ask-surface: #152338;
  --ask-text: #f1f6fc;
  --ask-muted: #a9bbd1;
  --ask-border: #283951;
  --ask-control-border: #465d77;
  --ask-accent: #50def7;
  --ask-link: #75e7ff;
  --ask-accent-light: #55d6ef;
  --ask-tint: #103549;
  --ask-ring: #27758c;
}
.chat-panel:focus { outline: none; }
.projection-beam {
  position: fixed; z-index: 41;
  opacity: 0; pointer-events: none;
}
.ask-shubham--hidden-tab { --ask-animation-state: paused; }
.projection-scan {
  position: absolute; inset: 0 0 -12px; z-index: 2;
  background: repeating-linear-gradient(transparent 0 3px, rgb(68 218 255 / .14) 3px 4px);
  opacity: 0; pointer-events: none;
}
.launcher-spot--projecting { z-index: 42; }
.launcher-spot--projecting .chat-launcher { pointer-events: none; }
.chat-panel, .chat-panel * { box-sizing: border-box; }
.chat-panel { max-width: calc(100vw - 32px); }
.header-identity { flex: 1; }
.header-identity > div { min-width: 0; overflow-wrap: anywhere; }
.header-actions { flex-shrink: 0; }
.chat-header { display: flex; flex-wrap: wrap; flex-shrink: 0; align-items: center; justify-content: space-between; padding: 16px 20px 12px; gap: 0 8px; border-bottom: 1px solid var(--ask-border); }
.header-identity { display: flex; align-items: center; gap: 12px; min-width: 0; }
.header-avatar .assistant-mark { width: 40px; height: 34px; }
.header-identity h2 { margin: 0; font-size: 18px; line-height: 1.25; letter-spacing: -.025em; font-weight: 700; }
.header-identity p { margin: 2px 0 0; font-size: 12px; color: var(--ask-muted); }
.header-actions { display: flex; gap: 2px; }
.icon-button { display: grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: 8px; color: var(--ask-muted); background: transparent; transition: background .16s ease, color .16s ease; }
.icon-button svg { width: 20px; height: 20px; }
.icon-button:hover:not(:disabled) { background: var(--ask-soft); color: var(--ask-text); }
.icon-button:disabled { opacity: .4; }
.preview-bar { display: flex; align-items: center; gap: 12px; flex-shrink: 0; padding: 12px 20px; border-block: 1px solid var(--ask-border); font-size: 11px; color: var(--ask-muted); }
.preview-badge { color: var(--ask-link); font-weight: 600; }
.chat-transcript { flex: 1; min-height: 0; min-width: 0; padding: 16px 20px; overflow-y: auto; overflow-x: hidden; scrollbar-gutter: stable; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--ask-border) transparent; }
.chat-transcript:focus-visible { outline: 2px solid var(--ask-accent-light); outline-offset: -3px; }
.chat-transcript :deep(.chat-message--assistant) { animation: ask-answer-in .16s ease; }
.chat-welcome { text-align: center; container-type: inline-size; }
.mode-blink-enter-active { --dashboard-eye-blink: sy-dashboard-eye-blink 240ms ease-in-out; }
.mode-welcome-enter-active { animation: mode-welcome-in 250ms ease-out; }
@keyframes mode-welcome-in {
  from { opacity: .72; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}
.welcome-robot { --launcher-play-state: paused; width: 84px; height: 104px; margin: 6px auto 12px; }
.chat-welcome h3 { font-size: 23px; line-height: 1.25; letter-spacing: -.035em; font-weight: 700; }
.welcome-description { margin: 6px auto 0; font-size: 14px; line-height: 1.45; color: var(--ask-muted); text-wrap: balance; }
.chat-welcome h4 { margin: 26px 0 10px; text-align: left; font-size: 14px; font-weight: 600; }
.suggested-questions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.suggestion {
  display: flex; align-items: center; gap: 10px; min-height: 76px; padding: 12px;
  text-align: left; background: var(--ask-surface); border: 1px solid var(--ask-border);
  border-radius: 14px; transition: background .16s ease, border-color .16s ease;
}
.suggestion:hover { background: var(--ask-tint); border-color: var(--ask-ring); }
.suggestion svg { width: 21px; height: 21px; flex-shrink: 0; color: var(--ask-link); }
.suggestion-copy { font-size: 14px; font-weight: 600; line-height: 1.35; }
.suggestion-copy small { display: block; margin-top: 3px; color: var(--ask-muted); font-size: 12px; font-weight: 400; }
@container (max-width: 370px) {
  .suggested-questions { gap: 8px; }
  .suggestion { flex-direction: column; align-items: flex-start; gap: 5px; padding: 10px; }
  .suggestion-copy { font-size: 13px; }
  .suggestion-copy small { font-size: 11px; }
}
@container (max-width: 247px) {
  .suggested-questions { grid-template-columns: 1fr; }
  .suggestion { flex-direction: row; min-height: 54px; gap: 8px; }
}
.loading-response { display: flex; align-items: center; gap: 8px; padding-bottom: 12px; color: var(--ask-muted); font-size: 13px; }
.loading-response > .assistant-mark { width: 24px; height: 24px; }
.loading-dots { display: flex; gap: 4px; }
.loading-dots i { width: 4px; height: 4px; border-radius: 50%; background: currentColor; animation: ask-thinking 1.2s ease infinite; animation-play-state: var(--ask-animation-state, running); }
.loading-dots i:nth-child(2) { animation-delay: .16s; }
.loading-dots i:nth-child(3) { animation-delay: .32s; }
.response-feedback { padding: 16px; border: 1px solid var(--ask-border); border-radius: 8px; background: var(--ask-soft); }
.response-feedback p { overflow-wrap: anywhere; margin: 0 0 12px; font-size: 13px; line-height: 1.6; }
.retry-button { display: inline-flex; align-items: center; gap: 8px; min-height: 36px; padding: 4px 0; border: 0; background: transparent; color: var(--ask-link); font-size: 13px; }
.retry-button svg { height: 16px; width: 16px; }
.new-response { align-self: center; margin-top: -40px; margin-bottom: 8px; padding: 8px 12px; border: 1px solid var(--ask-border); border-radius: 8px; background: var(--ask-soft); color: var(--ask-link); font-size: 12px; z-index: 1; }
.chat-footer { flex-shrink: 0; padding: 16px 20px; border-top: 1px solid var(--ask-border); background: var(--ask-bg); }
.followup-questions { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); align-items: stretch; gap: 6px; margin-bottom: 12px; }
.followup-questions--pending { visibility: hidden; }
.followup-questions button { min-width: 0; min-height: 44px; padding: 6px; line-height: 1.35; overflow-wrap: anywhere; text-align: center; border: 1px solid var(--ask-border); border-radius: 8px; color: var(--ask-muted); background: transparent; font-size: 12px; transition: color .16s ease, background .16s ease; }
.followup-questions button:hover { color: var(--ask-link); background: var(--ask-soft); }
.composer { display: flex; align-items: flex-end; gap: 8px; padding: 8px; border: 1px solid var(--ask-control-border); border-radius: 18px; background: var(--ask-surface); transition: border-color .16s ease; }
.composer:focus-within { border-color: var(--ask-accent-light); outline: 1px solid var(--ask-accent-light); }
.composer textarea { display: block; flex: 1; min-width: 0; min-height: 40px; max-height: 112px; padding: 8px 4px; border: 0; outline: none; resize: none; background: transparent; color: var(--ask-text); font: inherit; font-size: 14px; line-height: 24px; scrollbar-width: thin; }
.composer textarea::placeholder { color: var(--ask-muted); opacity: 1; }
.composer textarea:focus-visible { outline: none; }
.send-button { display: grid; place-items: center; flex-shrink: 0; width: 40px; height: 40px; border: 0; border-radius: 13px; color: var(--ask-bg); background: var(--ask-accent); transition: opacity .16s ease; }
.send-button svg { width: 20px; height: 20px; }
.send-button:hover:not(:disabled) { opacity: .85; }
.send-button:disabled { opacity: .55; }
.disclaimer { margin: 7px 0 0; text-align: center; font-size: 11px; color: var(--ask-muted); }
.composer-meta { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 8px; margin-top: 8px; font-size: 11px; line-height: 1.5; color: var(--ask-muted); }
@keyframes ask-thinking { 0%, 60%, 100% { opacity: .35; } 30% { opacity: 1; } }
@keyframes ask-answer-in { from { opacity: .7; } to { opacity: 1; } }
/* Keep clear of the portfolio's vertical location label. */
@media (min-width: 768px) {
  .ask-shubham { --ask-panel-right: 88px; }
}
@media (max-width: 639px) {
  .ask-shubham { --ask-panel-right: 16px; }
  .launcher-spot { bottom: calc(16px + env(safe-area-inset-bottom, 0px)); }
  .chat-launcher { border-radius: 12px; }
  .launcher-greeting {
    top: 0; bottom: 0; right: calc(100% + 7px);
    height: max-content;
    max-width: min(190px, calc(100vw - var(--mascot-right) - var(--mascot-size) - 7px - max(12px, env(safe-area-inset-left, 0px))));
    margin-block: auto;
    overflow-wrap: normal;
    line-height: 1.4;
    letter-spacing: -.02em;
  }
  .chat-panel {
    --mobile-top-gap: max(var(--ask-menu-top, 80px), env(safe-area-inset-top));
    --mobile-bottom-gap: max(8px, var(--ask-mobile-bottom-inset, env(safe-area-inset-bottom)));
    --mobile-panel-right: max(12px, env(safe-area-inset-right));
    top: calc(var(--ask-viewport-top, 0px) + var(--mobile-top-gap));
    right: var(--mobile-panel-right); left: auto; bottom: auto;
    width: min(440px, calc(100vw - 24px));
    max-width: calc(100vw - var(--mobile-panel-right) - max(8px, env(safe-area-inset-left)));
    height: min(640px, max(0px, calc(var(--ask-viewport-height, 100dvh) - var(--mobile-top-gap) - var(--mobile-bottom-gap))));
    border-radius: 16px; transform-origin: top right;
  }
  .chat-panel--keyboard { --mobile-top-gap: max(8px, env(safe-area-inset-top)); }
  .chat-header { padding: 10px 12px 6px; }
  .header-identity { gap: 8px; }
  .header-avatar .assistant-mark { width: 32px; height: 28px; }
  .header-identity h2 { font-size: 14px; }
  .header-identity p { font-size: 11px; line-height: 1.25; }
  .header-actions { gap: 0; }
  .chat-header :deep(.mode-option > span) { gap: 4px; white-space: normal; text-align: center; line-height: 1.3; }
  .followup-questions { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .icon-button { width: 40px; height: 40px; }
  .preview-bar { padding: 8px 12px; }
  .chat-transcript { padding: 10px 12px; }
  .welcome-robot { width: 58px; height: 72px; margin: 0 auto 8px; }
  .chat-welcome h3 { font-size: 19px; }
  .welcome-description { font-size: 13px; margin-top: 4px; }
  .chat-welcome h4 { margin: 14px 0 8px; font-size: 13px; }
  .chat-footer { margin-top: auto; padding: 8px 12px; }
  .followup-questions { margin-bottom: 8px; }
  .composer { padding: 6px; }
  .composer-meta { margin-top: 4px; font-size: 10px; }
  .composer textarea { font-size: 16px; }
  .chat-panel--keyboard .chat-header { padding-block: 8px; max-height: 40%; overflow-y: auto; }
  .chat-panel--keyboard .header-identity p { display: none; }
  .chat-panel--keyboard .chat-footer { max-height: 50%; overflow-y: auto; }
  .chat-panel--keyboard .composer textarea { max-height: 64px; }
  .chat-panel--keyboard .followup-questions { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: max-content; overflow-x: auto; overscroll-behavior-x: contain; }
  .chat-panel--keyboard .followup-questions button { min-height: 36px; padding: 4px 8px; }
}
@media (max-width: 359px) {
  .header-identity { gap: 8px; }
  .header-identity h2 { font-size: 14px; }
  .chat-header { padding-inline: 12px; }
  .header-actions { gap: 0; }
  .icon-button { width: 36px; height: 40px; }
  .preview-bar { padding-inline: 12px; }
  .composer-meta { font-size: 10px; }
}
@media (max-height: 500px) {
  .chat-panel { --mobile-top-gap: max(8px, env(safe-area-inset-top)); }
  .welcome-robot { height: 48px; margin: 0 auto 4px; }
  .chat-welcome h4 { margin-top: 10px; }
  .composer textarea { max-height: 56px; }
  .chat-header { padding: 8px 12px; }
  .header-identity p { display: none; }
  .preview-bar { padding-block: 8px; }
  .chat-transcript { padding-block: 12px; }
  .chat-footer { padding: 8px 12px max(8px, env(safe-area-inset-bottom)); }
  .followup-questions { flex-wrap: wrap; gap: 4px; margin-bottom: 8px; }
  .followup-questions button { min-height: 32px; padding: 4px 8px; font-size: 11px; }
  .composer-meta { margin-top: 4px; font-size: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  *:not(.launcher-greeting), *::before, *::after { animation: none !important; transition: none !important; }
  .launcher-greeting { --greeting-start-opacity: 1; --greeting-rise: 0px; animation-timing-function: steps(1, end); }
  .chat-transcript :deep(.chat-message--assistant) { animation: none; }
}
</style>
