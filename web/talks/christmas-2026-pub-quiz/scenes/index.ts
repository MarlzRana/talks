import type { ComponentType } from 'react'
import type { Cue } from '../lib/sound'
import type { IntroSceneName } from '../quiz'
import GlobeScene from './GlobeScene'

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
}
