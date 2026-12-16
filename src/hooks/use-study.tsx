import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { seedArticles } from '@/data/articles'
import type { Article, ReadingProgress, ReviewRating, Settings, StudyState, UserWord, VocabItem } from '@/types'

const STORAGE_KEY = 'dadok-study-v1'
const initialState: StudyState = {
  userWords: {},
  progress: {},
  importedArticles: [],
  settings: { dailyLimit: 30 },
}

function loadState(): StudyState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState
    const saved = JSON.parse(raw) as Partial<StudyState>
    return {
      userWords: saved.userWords ?? {},
      progress: saved.progress ?? {},
      importedArticles: saved.importedArticles ?? [],
      settings: { ...initialState.settings, ...saved.settings },
    }
  } catch {
    return initialState
  }
}

type StudyContextValue = StudyState & {
  articles: Article[]
  dueWords: UserWord[]
  saveWord: (article: Article, vocab: VocabItem, sentenceKo: string, sentenceZh: string) => void
  deleteWord: (lemma: string) => void
  markWordKnown: (lemma: string) => void
  reviewWord: (lemma: string, rating: ReviewRating) => void
  markRead: (articleId: string, independent: boolean) => void
  incrementLookup: (articleId: string) => void
  saveImportedArticle: (article: Article) => void
  deleteImportedArticle: (articleId: string) => void
  updateSettings: (settings: Partial<Settings>) => void
  restoreState: (state: StudyState) => void
  resetState: () => void
}

const StudyContext = createContext<StudyContextValue | null>(null)

export function StudyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StudyState>(loadState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const value = useMemo<StudyContextValue>(() => {
    const articles = [...seedArticles, ...state.importedArticles]
    const dueWords = Object.values(state.userWords)
      // Review due dates intentionally depend on the current wall-clock time.
      // eslint-disable-next-line react-hooks/purity
      .filter((word) => word.status === 'learning' && new Date(word.dueAt).getTime() <= Date.now())
      .sort((a, b) => a.dueAt.localeCompare(b.dueAt))

    return {
      ...state,
      articles,
      dueWords,
      saveWord: (article, vocab, sentenceKo, sentenceZh) => {
        setState((current) => {
          const previous = current.userWords[vocab.lemma]
          const next: UserWord = previous && previous.status === 'learning'
            ? { ...previous, sentenceKo, sentenceZh, articleId: article.id }
            : {
                lemma: vocab.lemma,
                meaningZh: vocab.meaningZh,
                pos: vocab.pos,
                articleId: article.id,
                sentenceKo,
                sentenceZh,
                status: 'learning',
                dueAt: new Date().toISOString(),
                intervalDays: 0,
                streak: 0,
                createdAt: previous?.createdAt ?? new Date().toISOString(),
              }
          return { ...current, userWords: { ...current.userWords, [vocab.lemma]: next } }
        })
      },
      deleteWord: (lemma) => setState((current) => {
        const userWords = { ...current.userWords }
        delete userWords[lemma]
        return { ...current, userWords }
      }),
      markWordKnown: (lemma) => setState((current) => {
        const word = current.userWords[lemma]
        if (!word) return current
        return { ...current, userWords: { ...current.userWords, [lemma]: { ...word, status: 'known' } } }
      }),
      reviewWord: (lemma, rating) => setState((current) => {
        const word = current.userWords[lemma]
        if (!word) return current
        const now = new Date()
        let intervalDays = 0
        let streak = word.streak
        let status: UserWord['status'] = 'learning'
        if (rating === 'again') {
          now.setMinutes(now.getMinutes() + 10)
          streak = 0
        } else if (rating === 'hard') {
          intervalDays = 1
          now.setDate(now.getDate() + 1)
        } else {
          streak += 1
          intervalDays = [1, 3, 7, 14, 30, 60][Math.min(streak - 1, 5)]
          now.setDate(now.getDate() + intervalDays)
          if (streak >= 4) status = 'known'
        }
        const next: UserWord = {
          ...word,
          dueAt: now.toISOString(),
          reviewedAt: new Date().toISOString(),
          intervalDays,
          streak,
          status,
        }
        return { ...current, userWords: { ...current.userWords, [lemma]: next } }
      }),
      markRead: (articleId, independent) => setState((current) => {
        const previous = current.progress[articleId]
        const next: ReadingProgress = {
          articleId,
          status: independent ? 'independent' : previous?.status === 'independent' ? 'independent' : 'assisted',
          readCount: (previous?.readCount ?? 0) + 1,
          independentReads: (previous?.independentReads ?? 0) + (independent ? 1 : 0),
          lookupCount: previous?.lookupCount ?? 0,
          lastReadAt: new Date().toISOString(),
        }
        return { ...current, progress: { ...current.progress, [articleId]: next } }
      }),
      incrementLookup: (articleId) => setState((current) => {
        const previous = current.progress[articleId]
        const next: ReadingProgress = previous
          ? { ...previous, lookupCount: previous.lookupCount + 1, lastReadAt: new Date().toISOString() }
          : { articleId, status: 'assisted', readCount: 0, independentReads: 0, lookupCount: 1, lastReadAt: new Date().toISOString() }
        return { ...current, progress: { ...current.progress, [articleId]: next } }
      }),
      saveImportedArticle: (article) => setState((current) => {
        const exists = current.importedArticles.some((item) => item.id === article.id)
        return {
          ...current,
          importedArticles: exists
            ? current.importedArticles.map((item) => item.id === article.id ? article : item)
            : [...current.importedArticles, article],
        }
      }),
      deleteImportedArticle: (articleId) => setState((current) => ({
        ...current,
        importedArticles: current.importedArticles.filter((article) => article.id !== articleId),
      })),
      updateSettings: (settings) => setState((current) => ({
        ...current,
        settings: { ...current.settings, ...settings },
      })),
      restoreState: (restored) => setState({
        userWords: restored.userWords ?? {},
        progress: restored.progress ?? {},
        importedArticles: restored.importedArticles ?? [],
        settings: { ...initialState.settings, ...restored.settings },
      }),
      resetState: () => setState(initialState),
    }
  }, [state])

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>
}

// Provider and hook intentionally share one module to keep the study API cohesive.
// eslint-disable-next-line react-refresh/only-export-components
export function useStudy() {
  const context = useContext(StudyContext)
  if (!context) throw new Error('useStudy must be used inside StudyProvider')
  return context
}
