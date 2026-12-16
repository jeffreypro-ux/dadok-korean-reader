import { ArrowUpRight, Clock3 } from 'lucide-react'
import { Link } from 'react-router'
import { useStudy } from '@/hooks/use-study'
import type { Article } from '@/types'

const statusLabels = {
  assisted: '辅助读懂',
  independent: '独立读懂',
  review: '建议重读',
}

export default function ArticleCard({ article }: { article: Article }) {
  const { progress, userWords } = useStudy()
  const current = progress[article.id]
  const known = article.vocab.length
    ? Math.round(article.vocab.filter((word) => userWords[word.lemma]?.status === 'known').length / article.vocab.length * 100)
    : 0

  return (
    <Link to={`/read/${article.id}`} className="article-card group">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="level-pill">Level {article.level}</span>
            {article.topics.map((topic) => <span key={topic}>{topic}</span>)}
          </div>
          <h3 className="font-serif text-2xl font-semibold leading-tight text-foreground">{article.titleKo}</h3>
          <p className="mt-1 text-base text-muted-foreground">{article.titleZh}</p>
        </div>
        <ArrowUpRight className="mt-1 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" size={21} aria-hidden="true" />
      </div>
      <p className="mt-5 line-clamp-2 max-w-prose text-sm leading-6 text-muted-foreground">{article.summaryZh}</p>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><Clock3 size={15} aria-hidden="true" />约 {article.minutes} 分钟 · {article.vocab.length} 个注释词</span>
        <span>{current ? statusLabels[current.status] : known ? `已认识 ${known}%` : '尚未阅读'}</span>
      </div>
    </Link>
  )
}
