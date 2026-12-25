import type { ReactNode } from 'react'
import type { SlideModule } from '@/types'
import FreezeDance from './components/FreezeDance'
import { GameIntro, TitleSlide } from './components/IntroSlides'
import SetupSlide from './components/SetupSlide'
import TreatSlide from './components/TreatSlide'
import TreeSlide from './components/TreeSlide'
import WhatsMissing from './components/WhatsMissing'
import WhosHiding from './components/WhosHiding'
import type { GameId } from './lib/party-store'

function slide(render: (props: { live: boolean; step: number }) => ReactNode, extra: Partial<SlideModule> = {}): SlideModule {
  return {
    // The presenter's "next slide" thumbnail renders slides without a substep
    default: ({ activeSubstep }) => render({ live: activeSubstep !== undefined, step: activeSubstep ?? 0 }),
    fullbleed: true,
    ...extra,
  }
}

const treats = (game: GameId) =>
  slide(({ live, step }) => <TreatSlide game={game} step={step} live={live} />, { substeps: 2, notes: 'The winner picks first, then everyone gets one. Tap a child to change who won.' })

export const slides: SlideModule[] = [
  slide(({ live }) => <TitleSlide live={live} />),
  slide(({ live }) => <SetupSlide live={live} />, { notes: 'Tap an animal to change it. Use Sit Out for anyone who wanders off, and Join In when they come back.' }),
  slide(({ live }) => <GameIntro live={live} title="Freeze Dance" tagline="Dance until the music stops, then don’t move a muscle!" cast={['penguin', 'bear', 'rabbit']} />),
  slide(({ live }) => <FreezeDance live={live} />, { notes: 'The music stops by itself at a surprise moment. Tap wobblers to make them judges. Press ↑ to skip.' }),
  treats('freeze'),
  slide(({ live }) => <GameIntro live={live} title="Who’s Hiding?" tagline="Someone is behind the snow. Guess who in the fewest peeks!" cast={['owl', 'hedgehog', 'fox']} />),
  slide(({ live }) => <WhosHiding live={live} />, { notes: 'Space shows more of the animal. Click Got It! when the child guesses. Fewest peeks wins. Press ↑ to skip.' }),
  treats('hiding'),
  slide(({ live }) => <GameIntro live={live} title="What’s Missing?" tagline="Look hard at the shelf. When the lights go out, something will vanish!" cast={['raccoon', 'cat', 'panda']} />),
  slide(({ live }) => <WhatsMissing live={live} />, { notes: 'Ask for whispered answers. After the reveal, tap everyone who got it right. Press ↑ to skip.' }),
  treats('missing'),
  slide(({ live, step }) => <TreeSlide step={step} live={live} />, { substeps: 3, notes: 'First press hangs a bauble for every child. Count down together, then press again to light the tree.' }),
]
