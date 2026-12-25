import christmasPubQuiz from '@talks/christmas-2026-pub-quiz'
import demo from '@talks/demo'
import underHoodCodingAgent from '@talks/under-hood-coding-agent'

export const talks = [christmasPubQuiz, demo, underHoodCodingAgent].sort((a, b) => a.title.localeCompare(b.title))
