// Public fallback and startup checks using installed Chrome and its CDP.
// Run `npm run build` first. CHROME_PATH can select another Chrome installation.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { preview } from 'vite'
import { once } from 'node:events'
import portfolio from '../src/portfolio.js'

const chromePath = process.env.CHROME_PATH || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  : '/usr/bin/google-chrome')
assert.ok(existsSync(chromePath), 'Install Chrome or set CHROME_PATH to run browser checks.')
const profile = await mkdtemp(join(tmpdir(), 'ask-shubham-chrome-'))
const artifacts = await mkdtemp(join(tmpdir(), 'ask-shubham-preview-'))
let browser
let site
let socket
let commandId = 0
const pending = new Map()
const exceptions = []
const requests = []
const chatPattern = { urlPattern: 'https://*.workers.dev/api/chat*', requestStage: 'Request' }
let pausedEntry
let checks = 0

const pause = ms => new Promise(resolve => setTimeout(resolve, ms))
async function until(read, description, timeout = 10000) {
  const deadline = Date.now() + timeout
  while (Date.now() < deadline) {
    const value = await read()
    if (value) return value
    await pause(50)
  }
  throw new Error(`Timed out: ${description}`)
}

function cdp(method, params = {}) {
  const id = ++commandId
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timed out: ${method}`)) }, 10000)
    pending.set(id, { resolve, reject, timeout })
    socket.send(JSON.stringify({ id, method, params }))
  })
}

async function evaluate(expression) {
  const result = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text)
  return result.result.value
}

async function click(selector) {
  await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`)
  await pause(60)
}

async function key(key, modifiers = 0) {
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key, modifiers })
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, modifiers })
  await pause(60)
}

async function screenshot(name) {
  await pause(300)
  const { data } = await cdp('Page.captureScreenshot', { format: 'png' })
  await writeFile(join(artifacts, name), Buffer.from(data, 'base64'))
}

function passed(description) {
  checks++
  console.log(`✓ ${description}`)
}

const fixtureRequests = []
async function interceptChat({ requestId, request }) {
  const headers = [
    { name: 'Content-Type', value: 'application/x-ndjson' },
    { name: 'Access-Control-Allow-Origin', value: '*' },
    { name: 'Access-Control-Allow-Methods', value: 'POST, OPTIONS' },
    { name: 'Access-Control-Allow-Headers', value: 'Content-Type, Accept' },
  ]
  if (request.method === 'OPTIONS') {
    await cdp('Fetch.fulfillRequest', { requestId, responseCode: 204, responseHeaders: headers })
    return
  }
  const input = JSON.parse(request.postData)
  fixtureRequests.push(input)
  const text = `Synthetic ${input.mode} browser check response.`
  const frames = [
    { type: 'start', provider: 'groq', mode: input.mode },
    { type: 'delta', text },
    { type: 'done', provider: 'groq', mode: input.mode, verification: input.mode === 'general' ? 'not_applicable' : 'not_available' },
  ]
  await cdp('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: headers, body: Buffer.from(frames.map(frame => JSON.stringify(frame)).join('\n') + '\n').toString('base64') })
}

try {
  console.log('Chat responses are synthetic CDP fixtures; no Worker or private knowledge is accessed.')
  site = await preview({ preview: { host: '127.0.0.1', port: 0, open: false }, logLevel: 'error' })
  const port = site.httpServer.address().port
  browser = spawn(chromePath, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-extensions', '--disable-sync', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' })
  let launchError
  browser.on('error', error => { launchError = error })
  const debugPort = await until(async () => {
    if (launchError) throw launchError
    if (browser.exitCode !== null) throw new Error(`Chrome exited with code ${browser.exitCode}`)
    try { return (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0] } catch { return null }
  }, 'Chrome launch', 15000)
  const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json()
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }) })
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data)
    if (message.id && pending.has(message.id)) {
      const request = pending.get(message.id)
      clearTimeout(request.timeout)
      pending.delete(message.id)
      if (message.error) request.reject(new Error(message.error.message))
      else request.resolve(message.result)
    }
    if (message.method === 'Fetch.requestPaused') {
      if (message.params.resourceType === 'Script') pausedEntry = message.params.requestId
      else void interceptChat(message.params).catch(error => exceptions.push({ text: error.message }))
    }
    if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails)
    if (message.method === 'Network.requestWillBeSent') requests.push(message.params.request.url)
  })
  await cdp('Page.enable')
  await cdp('Runtime.enable')
  await cdp('Network.enable')
  await cdp('Fetch.enable', { patterns: [chatPattern] })
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] })

  const publicText = [
    portfolio.greeting.name, portfolio.greeting.message, portfolio.education.field,
    ...portfolio.about.autobiography, ...portfolio.about.techStack,
    ...portfolio.experiences.flatMap(item => [item.position, item.company.name, item.duration, ...item.content.flatMap(section => section.bulletPoints)]),
    ...portfolio.works.flatMap(item => [item.projectName, item.description, item.techStack]),
  ]
  const rawHtml = await (await fetch(`http://127.0.0.1:${port}`)).text()
  assert.equal(await (await fetch(`http://127.0.0.1:${port}`, { headers: { 'User-Agent': 'OAI-SearchBot' } })).text(), rawHtml)
  passed('Users and crawlers receive identical production HTML')

  await cdp('Emulation.setScriptExecutionDisabled', { value: true })
  await cdp('Page.navigate', { url: `http://127.0.0.1:${port}` })
  await until(() => evaluate('document.readyState === "complete"'), 'HTML without JavaScript')
  const fallbackText = await evaluate('document.getElementById("portfolio-fallback").innerText')
  for (const text of publicText) assert.ok(fallbackText.includes(text), `Missing public text: ${text}`)
  assert.equal(await evaluate('document.querySelectorAll("#work-section article").length'), 4)
  assert.equal(await evaluate('getComputedStyle(document.getElementById("portfolio-fallback")).display'), 'block')
  const fallbackLinks = await evaluate('[...document.querySelectorAll("#portfolio-fallback a")].map(link => link.getAttribute("href"))')
  for (const url of [portfolio.greeting.resumeLink, portfolio.archiveLink, ...Object.values(portfolio.socialMediaLinks).filter(Boolean), ...portfolio.experiences.map(item => item.company.link), ...portfolio.works.flatMap(item => (item.links ?? []).map(link => link.url).filter(Boolean)), `mailto:${portfolio.contact.externalLink.link.email}`]) {
    assert.ok(fallbackLinks.includes(url), `Missing public link: ${url}`)
  }
  await screenshot('portfolio-without-javascript.png')
  passed('JavaScript-disabled HTML visibly includes public biography, education, skills, experience, all four projects and professional links')

  await cdp('Emulation.setScriptExecutionDisabled', { value: false })
  await cdp('Network.setBlockedURLs', { urls: ['*.js'] })
  await cdp('Page.navigate', { url: `http://127.0.0.1:${port}` })
  await until(() => evaluate('document.readyState === "complete"'), 'HTML before Vue startup')
  assert.equal(await evaluate('document.querySelector("#portfolio-fallback #landing-page h1").innerText'), portfolio.greeting.name)
  assert.equal(await evaluate('document.querySelector("#portfolio-fallback #landing-page h1").getBoundingClientRect().height > 0'), true)
  assert.equal(await evaluate('document.getElementById("app").hasAttribute("data-v-app")'), false)
  assert.equal(await evaluate('getComputedStyle(document.getElementById("portfolio-fallback")).visibility'), 'visible')
  passed('The public hero is visible when the Vue modules fail to load')
  await cdp('Network.setBlockedURLs', { urls: [] })
  const entryPattern = { urlPattern: `http://127.0.0.1:${port}/assets/index-*.js`, requestStage: 'Request' }
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await cdp('Fetch.enable', { patterns: [chatPattern, entryPattern] })
  await cdp('Page.navigate', { url: `http://127.0.0.1:${port}?motion=reduce` })
  await until(() => pausedEntry, 'paused Vue entry request with reduced motion')
  await until(() => evaluate('Boolean(document.getElementById("portfolio-fallback"))'), 'public HTML with reduced motion')
  assert.equal(await evaluate('getComputedStyle(document.documentElement, "::before").content'), 'none')
  assert.equal(await evaluate('getComputedStyle(document.getElementById("portfolio-fallback")).visibility'), 'visible')
  await cdp('Fetch.continueRequest', { requestId: pausedEntry })
  await until(() => evaluate('document.getElementById("app").hasAttribute("data-v-app")'), 'app mount with reduced motion')
  assert.equal(await evaluate('document.querySelector(".neural-splash")'), null)
  assert.equal(await evaluate('Boolean(document.querySelector("#landing-page").closest("[inert]"))'), false)
  passed('Reduced-motion users get the pre-rendered homepage immediately and skip the particle animation')

  pausedEntry = undefined
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] })
  await cdp('Fetch.enable', { patterns: [chatPattern, entryPattern] })
  await cdp('Page.navigate', { url: `http://127.0.0.1:${port}` })
  await until(() => pausedEntry, 'paused Vue entry request')
  await until(() => evaluate('performance.getEntriesByName("first-paint").length > 0'), 'first paint before Vue')
  assert.equal(await evaluate('document.getElementById("app").hasAttribute("data-v-app")'), false)
  assert.equal(await evaluate('getComputedStyle(document.documentElement, "::before").backgroundColor'), 'rgb(255, 255, 255)')
  assert.equal(await evaluate('getComputedStyle(document.getElementById("portfolio-fallback")).visibility'), 'hidden')
  await until(() => evaluate('document.querySelector("#portfolio-fallback img")?.naturalWidth > 0'), 'preloaded portrait before Vue')
  await screenshot('portfolio-before-vue.png')
  passed('The first paint shows the splash background while the public portrait preloads')

  await cdp('Fetch.continueRequest', { requestId: pausedEntry })
  await cdp('Fetch.enable', { patterns: [chatPattern] })
  await until(() => evaluate('document.getElementById("app").hasAttribute("data-v-app")'), 'app mount')
  assert.equal(await evaluate('document.getElementById("portfolio-fallback")'), null)
  assert.equal(await evaluate('document.documentElement.classList.contains("portfolio-booting")'), false)
  assert.equal(await evaluate('document.elementFromPoint(0, 0)?.classList.contains("neural-splash")'), true)
  assert.equal(await evaluate('Boolean(document.querySelector("#landing-page").closest("[inert]"))'), true)
  assert.equal(await evaluate('getComputedStyle(document.querySelector("#landing-page h1")).opacity'), '1')
  assert.equal(await evaluate('Boolean(document.querySelector(".chat-launcher"))'), false)
  const fade = await evaluate(`new Promise(resolve => {
    const splash = document.querySelector('.neural-splash')
    splash.addEventListener('transitionrun', event => resolve({
      property: event.propertyName,
      duration: getComputedStyle(splash).transitionDuration,
    }), { once: true })
  })`)
  assert.deepEqual(fade, { property: 'opacity', duration: '0.2s' })
  await until(() => evaluate('!document.querySelector(".neural-splash")'), 'splash fade-out')
  await until(() => evaluate('Boolean(document.querySelector(".chat-launcher"))'), 'launcher after splash')
  assert.equal(await evaluate('Boolean(document.querySelector("#landing-page").closest("[inert]"))'), false)
  passed('Vue keeps the homepage inert behind the particle splash and preserves the 200 ms fade-out')

  const launcherPlayState = () => evaluate('getComputedStyle(document.querySelector(".robot-arm--wave")).animationPlayState')
  await until(async () => await launcherPlayState() === 'running', 'visible robot starts waving')
  const wave = await evaluate(`(() => {
    const arm = document.querySelector('.robot-arm--wave').getAnimations()[0].effect
    const hand = document.querySelector('.robot-arm--wave .robot-hand').getAnimations()[0].effect
    const armFrames = arm.getKeyframes()
    const wristTurns = hand.getKeyframes().map(frame => Math.sign(parseFloat(frame.transform.slice(7)))).filter(Boolean)
    return { duration: arm.getTiming().duration, repeat: arm.getTiming().iterations === Infinity,
      idle: armFrames.filter(frame => frame.computedOffset >= 0.5).every(frame => frame.transform === armFrames[0].transform),
      wristTurns }
  })()`)
  assert.deepEqual(wave, { duration: 6000, repeat: true, idle: true, wristTurns: [-1, 1, -1, 1] })
  const greeting = await evaluate(`(() => {
    const text = document.querySelector('.launcher-greeting')
    const style = getComputedStyle(text)
    const rect = text.getBoundingClientRect()
    const button = document.querySelector('.chat-launcher').getBoundingClientRect()
    return { text: text.innerText, duration: style.animationDuration, background: style.backgroundColor,
      border: style.borderTopWidth, shadow: style.boxShadow, pointerEvents: style.pointerEvents,
      x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, aboveRobot: rect.bottom <= button.top }
  })()`)
  assert.equal(greeting.text, 'Hi! 👋 How are you?\nWelcome to my portfolio.\nHave any questions? Ask me!')
  assert.equal(greeting.duration, '6s')
  assert.equal(greeting.background, 'rgba(0, 0, 0, 0)')
  assert.equal(greeting.border, '0px')
  assert.equal(greeting.shadow, 'none')
  assert.equal(greeting.pointerEvents, 'none')
  assert.equal(greeting.aboveRobot, true)
  assert.equal(await evaluate('document.querySelectorAll(\'[aria-haspopup="dialog"]\').length'), 1)
  await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, x: greeting.x, y: greeting.y })
  await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, x: greeting.x, y: greeting.y })
  assert.equal(await evaluate('document.querySelector(".chat-panel")'), null)
  await screenshot('robot-greeting-light.png')
  for (const [width, height, size] of [[1440, 1000, 96], [1024, 768, 96], [768, 1024, 80], [640, 800, 80], [390, 844, 70], [320, 568, 70]]) {
    await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 640 })
    const bounds = await evaluate(`(() => {
      const button = document.querySelector('.chat-launcher').getBoundingClientRect()
      const greeting = document.querySelector('.launcher-greeting').getBoundingClientRect()
      const content = document.querySelector('#landing-page').parentElement.getBoundingClientRect()
      const location = document.querySelector('.portfolio-main > div > div:last-child > p').getBoundingClientRect()
      const wavingHand = document.querySelector('.robot-arm--wave .robot-hand')
      const wave = [...wavingHand.getAnimations(), ...wavingHand.parentElement.getAnimations()]
      const playheads = wave.map(animation => animation.currentTime)
      const handOverhang = Math.max(...[0, 1200, 1500, 1800, 2100, 3000].map(time => {
        wave.forEach(animation => { animation.currentTime = time })
        const hand = wavingHand.getBoundingClientRect()
        return Math.max(0, button.left - hand.left, hand.right - button.right, button.top - hand.top, hand.bottom - button.bottom)
      }))
      wave.forEach((animation, index) => { animation.currentTime = playheads[index] })
      function pseudoEdge(selector, pseudo, bottom = false) {
        const element = document.querySelector(selector)
        const style = getComputedStyle(element, pseudo)
        return element.getBoundingClientRect().top + parseFloat(getComputedStyle(element).borderTopWidth)
          + parseFloat(style.top) + (bottom ? parseFloat(style.height) : 0)
      }
      return {
        size: button.height,
        visibleHeight: pseudoEdge('.robot-body', '::after', true) - pseudoEdge('.robot-head', '::after'),
        clearOfContent: Math.min(button.left, greeting.left) >= content.right,
        clearOfSidebar: location.width === 0 || button.right <= location.left,
        inViewport: button.bottom <= innerHeight && greeting.top >= 0 && document.documentElement.scrollWidth <= innerWidth,
        handOverhang,
      }
    })()`)
    const { visibleHeight, ...layout } = bounds
    assert.ok(Math.abs(visibleHeight - size) <= 2, JSON.stringify({ width, bounds }))
    assert.deepEqual(layout, { size, clearOfContent: true, clearOfSidebar: true, inViewport: true, handOverhang: 0 }, `Mascot layout at ${width}px`)
  }
  passed('Visible mascot sizes match desktop, tablet, and phone targets and clear the page content and location label')
  await cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 568, deviceScaleFactor: 1, mobile: true })
  await evaluate('document.documentElement.classList.add("dark")')
  assert.equal(await evaluate(`(() => {
    const greeting = document.querySelector('.launcher-greeting')
    const rect = greeting.getBoundingClientRect()
    return rect.left >= 0 && rect.right <= innerWidth && getComputedStyle(greeting).color === 'rgb(238, 239, 234)'
  })()`), true)
  await screenshot('robot-greeting-dark-mobile.png')
  await evaluate('document.documentElement.classList.remove("dark")')
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
  passed('The unstyled greeting sits above the robot and leaves the robot as the only dashboard launcher')

  await evaluate('document.querySelector(".launcher-spot").style.transform = "translateX(200vw)"')
  await until(async () => await launcherPlayState() === 'paused', 'offscreen robot pauses')
  await evaluate('document.querySelector(".launcher-spot").style.transform = ""')
  await until(async () => await launcherPlayState() === 'running', 'robot returns to view')
  await evaluate('Object.defineProperty(document, "hidden", { configurable: true, value: true }); document.dispatchEvent(new Event("visibilitychange"))')
  await until(async () => await launcherPlayState() === 'paused', 'hidden tab pauses robot')
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".launcher-greeting")).animationPlayState'), 'paused')
  await evaluate('delete document.hidden; document.dispatchEvent(new Event("visibilitychange"))')
  await until(async () => await launcherPlayState() === 'running', 'visible tab resumes robot')
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".robot-arm--wave")).animationName'), 'none')
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".launcher-greeting")).opacity'), '1')
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] })
  await click('.chat-launcher')
  assert.equal(await launcherPlayState(), 'paused')
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".launcher-greeting")).animationPlayState'), 'paused')
  await key('Escape')
  await until(() => evaluate('!document.querySelector(".chat-panel")'), 'dashboard closes')
  await until(async () => await launcherPlayState() === 'running', 'closed dashboard resumes robot')
  await evaluate('document.querySelector(".launcher-greeting").getAnimations()[0].finish()')
  await until(() => evaluate('!document.querySelector(".launcher-greeting")'), 'greeting removed after its animation')
  passed('The launcher pauses offscreen, in hidden tabs, and during chat, and reduced motion keeps the greeting static')

  await evaluate('Promise.all([...document.querySelectorAll("#app img")].map(image => { image.loading = "eager"; return image.decode().catch(() => null) }))')
  assert.deepEqual(await evaluate('[...document.querySelectorAll("#app img")].filter(image => !image.complete || !image.naturalWidth).map(image => image.getAttribute("src"))'), [])
  passed('Portfolio portrait, about photos and project images load in the production build')

  await click('#navbar-default a[href="/#work-section"]')
  await until(() => evaluate('location.hash === "#work-section"'), 'work hash navigation')
  assert.equal(await evaluate('document.querySelectorAll("#work-section h3").length'), 3)
  await click('#work-section > div > button')
  assert.equal(await evaluate('document.querySelectorAll("#work-section h3").length'), 4)
  await click('#work-section > div > button')
  assert.equal(await evaluate('document.querySelectorAll("#work-section h3").length'), 3)
  await evaluate('window.scrollTo(0, 0)')
  passed('Existing hash navigation and Show More/Show Less behavior are preserved')

  await click('.chat-launcher')
  await until(() => evaluate('document.activeElement?.id === "ask-shubham-input"'), 'chat focus')
  await cdp('Input.insertText', { text: 'Synthetic recruiter browser check' })
  await key('Enter')
  await until(() => evaluate('document.querySelector(".chat-message--assistant")?.textContent.includes("Synthetic recruiter")'), 'recruiter response')
  await click('input[name="assistant-mode"][value="general"]')
  assert.equal(await evaluate('document.querySelectorAll(".chat-message").length'), 0)
  await evaluate('document.getElementById("ask-shubham-input").focus()')
  await cdp('Input.insertText', { text: 'Synthetic general browser check' })
  await key('Enter')
  await until(() => evaluate('document.querySelector(".chat-message--assistant")?.textContent.includes("Synthetic general")'), 'general response')
  await click('input[name="assistant-mode"][value="recruiter"]')
  assert.equal(await evaluate('document.querySelectorAll(".chat-message").length'), 2)
  assert.deepEqual(fixtureRequests.map(input => input.mode), ['recruiter', 'general'])
  passed('Chatbot opens, sends and renders responses in both modes, with isolated histories and synthetic transport fixtures')

  await key('Escape')
  await click('.theme-toggle')
  await until(() => evaluate('document.documentElement.classList.contains("dark")'), 'theme toggle')
  await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await click('.chat-launcher')
  await until(() => evaluate('document.querySelector(".chat-panel")?.getAttribute("aria-modal") === "true"'), 'mobile chat')
  assert.equal(await evaluate('document.getElementById("app").inert'), true)
  await key('Escape')
  assert.equal(await evaluate('document.getElementById("app").inert'), false)
  assert.equal(await evaluate('document.body.style.overflow'), '')
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await click('.chat-launcher')
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".chat-panel")).transitionDuration'), '0s')
  assert.equal(exceptions.length, 0, JSON.stringify(exceptions))
  passed('Theme switching, mobile modal cleanup and reduced-motion behavior remain functional without runtime exceptions')
  console.log(`\n${checks} browser checks passed. Screenshots: ${artifacts}`)
} finally {
  socket?.close()
  for (const request of pending.values()) clearTimeout(request.timeout)
  if (browser && browser.exitCode === null) {
    const stopped = new Promise(resolve => browser.once('exit', resolve))
    browser.kill('SIGTERM')
    await Promise.race([stopped, pause(3000)])
    if (browser.exitCode === null) browser.kill('SIGKILL')
  }
  if (site) await new Promise(resolve => site.httpServer.close(resolve))
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
}
