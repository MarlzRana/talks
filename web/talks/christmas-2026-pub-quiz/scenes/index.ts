import type { ComponentType } from 'react'
import type { Cue } from '../lib/sound'
import type { ChallengeSceneName, IntroSceneName } from '../quiz'
import CluesScene from './CluesScene'
import GlobeScene from './GlobeScene'
import LabScene from './LabScene'
import PinsScene from './PinsScene'
import StageScene from './StageScene'
import StreetScene from './StreetScene'
import ThinkerScene from './ThinkerScene'
import TreeScene from './TreeScene'

export interface SceneProps {
  phase: 'question' | 'answer'
}

export interface QuestionScene {
  default: ComponentType<SceneProps>
  cues: Record<SceneProps['phase'], Cue>
  /** Seconds into the answer slide when the answer appears */
  revealAt: number
}

const files = import.meta.glob<QuestionScene>('./questions/*.tsx', { eager: true })

export const questionScenes: Record<string, QuestionScene | undefined> = Object.fromEntries(
  Object.entries(files).map(([path, scene]) => [path.slice('./questions/'.length, -'.tsx'.length), scene]),
)

export const introScenes: Record<IntroSceneName, ComponentType> = {
  globe: GlobeScene,
  stage: StageScene,
  lab: LabScene,
  street: StreetScene,
  tree: TreeScene,
}

export const challengeScenes: Record<ChallengeSceneName, ComponentType<{ revealed?: boolean }>> = {
  thinker: ThinkerScene,
  pins: PinsScene,
  clues: CluesScene,
}
