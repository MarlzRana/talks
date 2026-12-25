import type { CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import '@/styles/globals.css'
import QuestionSlide from '../components/QuestionSlide'
import RoundIntroSlide from '../components/RoundIntroSlide'
import { createMixer } from '../lib/sound'
import { addTeam, emptyState, setScore, update } from '../lib/score-store'
import { rounds } from '../quiz'
import { questionScenes } from '../scenes'
import { slides } from '../slides'

// Shows one slide on its own: scene.html?id=big-ben&phase=answer (add &audio to measure its sounds), ?intro=london,
// or any slide by number with ?slide=3&step=1&teams=8 (made-up teams and scores, only on this port)
const params = new URLSearchParams(location.search)
const id = params.get('id')
const intro = rounds.findIndex((r) => r.id === params.get('intro'))
const round = rounds[intro] ?? rounds.find((r) => r.questions.some((q) => q.id === id))
const slide = slides[Number(params.get('slide') ?? NaN)]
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

if (params.has('teams')) {
  const names = ['Team One Fine Day', 'Sprout Squad', 'The Mince Spies', 'Gravy Train', 'Elf and Safety', 'Yule Be Sorry', 'Tinsel Town', 'Sleigh Queens', 'Snow Idea', 'The Wise Guys', 'Pigs in Blankets', 'A Very Long Team Name Indeed']
  update(() => names.slice(0, Number(params.get('teams'))).reduce(addTeam, emptyState))
  update((s) => s.teams.reduce((next, team, i) => setScore(next, 'geography', team.id, params.has('tie') && i < 2 ? 12 : ((i * 5) % 12) + 0.5), s))
}

if (!round && !slide) root.render(<pre>No question with id {id}</pre>)
else if (round && params.has('audio')) measureCues().then((text) => root.render(<pre id="audio">{text}</pre>), (e) => root.render(<pre id="audio">SOUND ERROR {String(e)}</pre>))
else {
  const vars = { '--talk-paper': '#271a4a', '--talk-ink': '#fff4df', '--talk-ink-muted': '#cdbfe6', '--talk-accent': '#ffb443', background: '#271a4a', height: '100vh' } as CSSProperties
  root.render(
    <div style={vars}>
      {slide ? <slide.default activeSubstep={Number(params.get('step') ?? 0)} />
        : !round ? null
        : intro >= 0 ? <RoundIntroSlide round={round} number={intro + 1} live />
        : <QuestionSlide round={round} index={round.questions.findIndex((q) => q.id === id)} phase={params.get('phase') === 'answer' ? 'answer' : 'question'} live />}
    </div>,
  )
}
