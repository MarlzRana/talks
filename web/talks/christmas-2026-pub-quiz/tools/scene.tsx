import type { CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import '@/styles/globals.css'
import QuestionSlide from '../components/QuestionSlide'
import RoundIntroSlide from '../components/RoundIntroSlide'
import { createMixer } from '../lib/sound'
import { rounds } from '../quiz'
import { questionScenes } from '../scenes'

// Shows one slide on its own: scene.html?id=big-ben&phase=answer (add &audio to measure its sounds), or ?intro=london
const params = new URLSearchParams(location.search)
const id = params.get('id')
const intro = rounds.findIndex((r) => r.id === params.get('intro'))
const round = rounds[intro] ?? rounds.find((r) => r.questions.some((q) => q.id === id))
const root = createRoot(document.getElementById('root')!)

async function measureCues() {
  const lines: string[] = []
  for (const phase of ['question', 'answer'] as const) {
    const ctx = new OfflineAudioContext(1, 48000 * 9, 48000)
    questionScenes[id!]!.cues[phase]({ ctx, out: createMixer(ctx), now: 0.02 })
    const data = (await ctx.startRendering()).getChannelData(0)
    let peak = 0
    let end = 0
    data.forEach((x, i) => {
      peak = Math.max(peak, Math.abs(x))
      if (Math.abs(x) > 0.004) end = i
    })
    lines.push(`${phase} sound: peak ${Math.round(20 * Math.log10(peak || 1e-6))}dB, lasts ${(end / 48000).toFixed(1)}s`)
  }
  return lines.join('\n')
}

if (!round) root.render(<pre>No question with id {id}</pre>)
else if (params.has('audio')) measureCues().then((text) => root.render(<pre id="audio">{text}</pre>), (e) => root.render(<pre id="audio">SOUND ERROR {String(e)}</pre>))
else {
  const vars = { '--talk-paper': '#271a4a', '--talk-ink': '#fff4df', '--talk-ink-muted': '#cdbfe6', '--talk-accent': '#ffb443', background: '#271a4a', height: '100vh' } as CSSProperties
  root.render(
    <div style={vars}>
      {intro >= 0 ? <RoundIntroSlide round={round} number={intro + 1} live /> : <QuestionSlide round={round} index={round.questions.findIndex((q) => q.id === id)} phase={params.get('phase') === 'answer' ? 'answer' : 'question'} live />}
    </div>,
  )
}
