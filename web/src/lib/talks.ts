import christmasPubQuiz from '@talks/christmas-2026-pub-quiz'
import demo from '@talks/demo'
import snowDayParty from '@talks/snow-day-party'
import underHoodCodingAgent from '@talks/under-hood-coding-agent'

export const talks = [christmasPubQuiz, demo, snowDayParty, underHoodCodingAgent].sort((a, b) => a.title.localeCompare(b.title))
