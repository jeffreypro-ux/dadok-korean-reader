export type ArticleBlock = {
  ko: string
  zh: string
}

export type VocabItem = {
  lemma: string
  meaningZh: string
  pos: string
  forms: string[]
}

export type Article = {
  id: string
  titleKo: string
  titleZh: string
  sourceName: string
  sourceUrl: string
  level: number
  topics: string[]
  minutes: number
  summaryZh: string
  blocks: ArticleBlock[]
  vocab: VocabItem[]
  imported?: boolean
}

export type ReadingStatus = 'assisted' | 'independent' | 'review'

export type ReadingProgress = {
  articleId: string
  status: ReadingStatus
  readCount: number
  independentReads: number
  lookupCount: number
  lastReadAt: string
}

export type UserWord = {
  lemma: string
  meaningZh: string
  pos: string
  articleId: string
  sentenceKo: string
  sentenceZh: string
  status: 'learning' | 'known'
  dueAt: string
  intervalDays: number
  streak: number
  createdAt: string
  reviewedAt?: string
}

export type ReviewRating = 'again' | 'hard' | 'good'

export type Settings = {
  dailyLimit: number
}

export type StudyState = {
  userWords: Record<string, UserWord>
  progress: Record<string, ReadingProgress>
  importedArticles: Article[]
  settings: Settings
}
