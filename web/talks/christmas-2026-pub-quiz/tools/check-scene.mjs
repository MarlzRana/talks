// Type-checks one question scene, measures its sounds and takes screenshots.
// Usage: node check-scene.mjs <question-id>   (needs the dev server on port 5199)
import { execFile, spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)
const id = process.argv[2]
const talk = path.resolve(import.meta.dirname, '..')
const web = path.resolve(talk, '../..')
const file = path.join(talk, 'scenes/questions', `${id}.tsx`)
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const page = 'http://localhost:5199/talks/christmas-2026-pub-quiz/tools/scene.html'

if (!/^[a-z0-9-]+$/.test(id ?? '') || !existsSync(file)) {
  console.error(`No scene file at ${file}`)
  process.exit(1)
}

if (!(await fetch(page).catch(() => null))?.ok) {
  console.error('FAIL the dev server on port 5199 is not running. Report that you are stuck.')
  process.exit(1)
}

let failed = false
const fail = (text) => {
  failed = true
  console.log(`FAIL ${text}`)
}

const allowed = /^(react|d3|motion\/react|\.\.\/\.\.\/lib\/(cues|useFrame)|\.\.\/index|\.\.\/scenes\.module\.css)$/
for (const [, from] of readFileSync(file, 'utf8').matchAll(/from '([^']+)'/g)) if (!allowed.test(from)) fail(`import not allowed: ${from}`)

const typeCheck = run('npx', ['tsc', '-b'], { cwd: web }).then(() => '', (e) => e.stdout).then((types) => {
  const own = types.split('\n').filter((l) => l.includes(`questions/${id}.tsx`))
  own.length ? fail(`types:\n${own.join('\n')}`) : console.log('OK types')
})

// Drives Chrome in real time: its fast-forwarded headless clock doesn't advance animations or sound
const profile = mkdtempSync(path.join(tmpdir(), 'scene-'))
const browser = spawn(chrome, ['--headless=new', '--no-first-run', '--hide-scrollbars', '--remote-debugging-port=0', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', `--user-data-dir=${profile}`, '--window-size=1600,900', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
const sleep = (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000))

try {
  const port = await new Promise((resolve, reject) => {
    let log = ''
    browser.stderr.on('data', (chunk) => {
      log += chunk
      const match = log.match(/ws:\/\/127\.0\.0\.1:(\d+)/)
      if (match) resolve(match[1])
    })
    browser.on('exit', () => reject(new Error('Chrome did not start')))
  })
  async function openTab(query, selector) {
    const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json()
    const socket = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((resolve) => socket.addEventListener('open', resolve))
    const waiting = new Map()
    const errors = []
    let calls = 0
    socket.addEventListener('message', ({ data }) => {
      const m = JSON.parse(data)
      if (m.id) return waiting.get(m.id)?.(m.result)
      if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text)
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '))
    })
    const call = (method, params = {}) => new Promise((resolve) => {
      waiting.set(++calls, resolve)
      socket.send(JSON.stringify({ id: calls, method, params }))
    })
    const evaluate = async (expression) => (await call('Runtime.evaluate', { expression })).result?.value
    await call('Runtime.enable')
    await call('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false })
    await call('Page.navigate', { url: `${page}?id=${id}&${query}` })
    let found = false
    for (let i = 0; i < 300 && !found; i++) {
      found = await evaluate(`!!document.querySelector('${selector}')`)
      if (!found) await sleep(0.05)
    }
    return { found, errors, call, evaluate }
  }

  async function checkSound() {
    const tab = await openTab('audio', '#audio')
    const sound = tab.found ? await tab.evaluate(`document.querySelector('#audio').textContent`) : 'SOUND ERROR nothing measured'
    sound.includes('ERROR') ? fail(sound) : console.log(sound)
  }

  const out = path.join('/tmp/quiz-scenes', id)
  mkdirSync(out, { recursive: true })
  async function checkSlide(phase, times) {
    const tab = await openTab(`phase=${phase}`, 'h1')
    if (!tab.found) fail(`${phase} slide did not appear`)
    const start = Date.now()
    for (const seconds of times) {
      await sleep(seconds - (Date.now() - start) / 1000)
      const { data } = await tab.call('Page.captureScreenshot', { format: 'png' })
      const shot = path.join(out, `${phase}-${seconds}s.png`)
      writeFileSync(shot, Buffer.from(data, 'base64'))
      console.log(shot)
    }
    if (tab.errors.length) fail(`${phase} errors:\n${[...new Set(tab.errors)].slice(0, 4).join('\n').slice(0, 1500)}`)
  }
  await Promise.all([typeCheck, checkSound(), checkSlide('question', [2, 5]), checkSlide('answer', [1.2, 5])])
} catch (e) {
  fail(String(e))
} finally {
  browser.removeAllListeners('exit')
  browser.kill()
  await sleep(0.3)
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
process.exit(failed ? 1 : 0)
