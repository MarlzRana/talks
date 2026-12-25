// Type-checks one question scene, measures its sounds and takes screenshots.
// Usage: node check-scene.mjs <question-id>, or intro-<round-id> for just the pictures (needs the dev server on port 5199)
import { execFile, spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)
const id = process.argv[2]
const intro = id?.match(/^intro-(.+)/)?.[1]
const talk = path.resolve(import.meta.dirname, '..')
const web = path.resolve(talk, '../..')
const file = path.join(talk, 'scenes/questions', `${id}.tsx`)
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const page = 'http://localhost:5199/talks/christmas-2026-pub-quiz/tools/scene.html'

if (!/^[a-z0-9-]+$/.test(id ?? '') || (!intro && !existsSync(file))) {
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
for (const [, from] of (intro ? '' : readFileSync(file, 'utf8')).matchAll(/from '([^']+)'/g)) if (!allowed.test(from)) fail(`import not allowed: ${from}`)

const typeCheck = () => run('npx', ['tsc', '-b'], { cwd: web }).then(() => '', (e) => e.stdout).then((types) => {
  const own = types.split('\n').filter((l) => l.includes(`questions/${id}.tsx`))
  own.length ? fail(`types:\n${own.join('\n')}`) : console.log('OK types')
})

const sleep = (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000))

// Only two checks run at once: with more, the browsers starve each other and screenshots lag behind the clock
const slots = '/tmp/quiz-scenes/.slots'
mkdirSync(slots, { recursive: true })
async function takeSlot() {
  for (;;) {
    for (const n of [1, 2]) {
      const slot = path.join(slots, String(n))
      try {
        writeFileSync(slot, String(process.pid), { flag: 'wx' })
        process.on('exit', () => rmSync(slot, { force: true }))
        return
      } catch {
        try {
          process.kill(Number(readFileSync(slot, 'utf8')), 0)
        } catch (e) {
          if (e.code === 'ESRCH') rmSync(slot, { force: true })
        }
      }
    }
    await sleep(0.5)
  }
}
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1))

// Real time, and one Chrome per slide: animations stand still under its fast-forwarded clock and in background tabs
async function withPage(query, selector, use) {
  const profile = mkdtempSync(path.join(tmpdir(), 'scene-'))
  const browser = spawn(chrome, ['--headless=new', '--no-first-run', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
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
    const target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page')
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
    await call('Page.navigate', { url: `${page}?${query}` })
    for (let i = 0; i < 400 && !(await evaluate(`!!document.querySelector('${selector}')`)); i++) await sleep(0.05)
    await use({ errors, call, evaluate })
  } catch (e) {
    fail(String(e))
  } finally {
    browser.removeAllListeners('exit')
    browser.kill()
    await sleep(0.3)
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
}

const out = path.join('/tmp/quiz-scenes', id)
mkdirSync(out, { recursive: true })

const checkSlide = (name, query, times) => withPage(query, 'h1', async (tab) => {
  const start = Date.now()
  for (const seconds of times) {
    await sleep(seconds - (Date.now() - start) / 1000)
    const { data } = await tab.call('Page.captureScreenshot', { format: 'png' })
    const shot = path.join(out, `${name}-${seconds}s.png`)
    writeFileSync(shot, Buffer.from(data, 'base64'))
    console.log(shot)
  }
  if (tab.errors.length) fail(`${name} errors:\n${[...new Set(tab.errors)].slice(0, 4).join('\n').slice(0, 1500)}`)
})

await takeSlot()
if (intro) await checkSlide('intro', `intro=${intro}`, [1.2, 5])
else {
  await Promise.all([
    typeCheck(),
    withPage(`id=${id}&audio`, '#audio', async (tab) => {
      const sound = (await tab.evaluate(`document.querySelector('#audio')?.textContent`)) ?? 'SOUND ERROR nothing measured'
      sound.includes('ERROR') ? fail(sound) : console.log(sound)
    }),
    checkSlide('question', `id=${id}&phase=question`, [2, 5]),
    checkSlide('answer', `id=${id}&phase=answer`, [1.2, 5]),
  ])
}
process.exit(failed ? 1 : 0)
