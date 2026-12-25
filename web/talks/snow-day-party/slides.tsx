import type { ReactNode } from 'react'
import type { SlideModule } from '@/types'
import FreezeDance from './components/FreezeDance'
import GuessSound from './components/GuessSound'
import { GameIntro, TitleSlide } from './components/IntroSlides'
import MoveLike from './components/MoveLike'
import PrizeSlide from './components/PrizeSlide'
import SetupSlide from './components/SetupSlide'
import SnowmanSays from './components/SnowmanSays'
import TreeSlide from './components/TreeSlide'
import WhatsMissing from './components/WhatsMissing'
import WhosHiding from './components/WhosHiding'
import { MYSTERIES } from './lib/mystery-sounds'
import type { GameId } from './lib/party-store'

function slide(render: (props: { live: boolean; step: number }) => ReactNode, extra: Partial<SlideModule> = {}): SlideModule {
  return {
    // The presenter's "next slide" thumbnail renders slides without a substep
    default: ({ activeSubstep }) => render({ live: activeSubstep !== undefined, step: activeSubstep ?? 0 }),
    fullbleed: true,
    ...extra,
  }
}

const prize = (game: GameId) =>
  slide(({ live }) => <PrizeSlide game={game} live={live} />, { notes: 'One candy cane for the winner. Tap a child to settle a tie or change who won.' })

export const slides: SlideModule[] = [
  slide(({ live }) => <TitleSlide live={live} />),
  slide(({ live }) => <SetupSlide live={live} />, { notes: 'Each child picks their own animal. Tap it later to change it. Use Sit Out for anyone who wanders off, and Join In when they come back.' }),
  slide(({ live }) => <GameIntro live={live} title="Freeze Dance" tagline="Dance until the music stops, then don’t move a muscle!" cast={['penguin', 'bear', 'rabbit']} />),
  slide(({ live }) => <FreezeDance live={live} />, { notes: 'The music stops by itself at a surprise moment. Tap wobblers to make them judges. Press ↑ to skip.' }),
  prize('freeze'),
  slide(({ live }) => <GameIntro live={live} title="Who’s Hiding?" tagline="Someone is behind the snow. Guess who in the fewest peeks!" cast={['owl', 'hedgehog', 'fox']} />),
  slide(({ live }) => <WhosHiding live={live} />, { notes: 'Space shows more of the animal. Click Got It! when the child guesses. Fewest peeks wins. Press ↑ to skip.' }),
  prize('hiding'),
  slide(({ live }) => <GameIntro live={live} title={'Move Like\u00a0a…'} tagline="Watch the animal, then copy how it moves. The sillier the better!" cast={['duck', 'lion', 'frog']} />),
  slide(({ live }) => <MoveLike live={live} />, { notes: 'Tap your favourite performer each time to give them a star. Most stars wins. Press ↑ to skip.' }),
  prize('move'),
  slide(({ live }) => <GameIntro live={live} title="What’s Missing?" tagline="Look hard at the shelf. When the lights go out, something will vanish!" cast={['raccoon', 'cat', 'panda']} />),
  slide(({ live }) => <WhatsMissing live={live} />, { notes: 'Ask for whispered answers. After the reveal, tap everyone who got it right. Press ↑ to skip.' }),
  prize('missing'),
  slide(({ live }) => <GameIntro live={live} title="Guess the Sound" tagline="Something is making a noise in the box. Can you tell what it is?" cast={['dog', 'owl', 'koala']} />),
  slide(({ live }) => <GuessSound live={live} />, { notes: `Click Hear It Again to repeat a sound. In order: ${MYSTERIES.map((m) => m.name).join(', ')}. Press ↑ to skip.` }),
  prize('sound'),
  slide(({ live }) => <GameIntro live={live} title="Snowman Says" tagline="Do what the snowman says, but only if he says “Snowman says” first!" cast={['bear', 'pig', 'squirrel']} />),
  slide(({ live }) => <SnowmanSays live={live} />, { notes: 'Read each order aloud exactly as written. Tap anyone caught out to make them a judge. Last one in wins. Press ↑ to skip.' }),
  prize('says'),
  slide(({ live, step }) => <TreeSlide step={step} live={live} />, { substeps: 3, notes: 'First press hangs a bauble for every child. Count down together, then press again to light the tree.' }),
]
