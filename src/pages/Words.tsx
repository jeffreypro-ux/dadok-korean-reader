import { useMemo, useState } from 'react'
import { BookA, Check, ExternalLink, RotateCcw, Search, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { useStudy } from '@/hooks/use-study'
import { formatDue } from '@/lib/text'

type Filter = 'all' | 'learning' | 'known'

export default function WordsPage() {
  const { userWords, articles, deleteWord, markWordKnown, reviewWord } = useStudy()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)
  const words = useMemo(() => Object.values(userWords)
    .filter((word) => filter === 'all' || word.status === filter)
    .filter((word) => `${word.lemma} ${word.meaningZh} ${word.sentenceKo}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt)), [filter, query, userWords])

  return (
    <div className="page-container">
      <header className="page-header">
        <div><h1 className="page-title">我的词汇</h1><p className="page-description">每个词都保留第一次相遇的文章原句。</p></div>
        <div className="flex gap-5 text-sm text-muted-foreground"><span>共 {Object.keys(userWords).length} 个</span><span>已认识 {Object.values(userWords).filter((word) => word.status === 'known').length}</span></div>
      </header>

      <section className="mt-8 grid gap-4 border-y border-border py-5 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <label htmlFor="word-search" className="form-label">搜索词汇或原句</label>
          <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} /><input id="word-search" className="text-input pl-10" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="输入韩文或中文" /></div>
        </div>
        <div>
          <span className="form-label">掌握状态</span>
          <div className="filter-group" role="group" aria-label="词汇掌握状态">
            {([['all', '全部'], ['learning', '在学'], ['known', '已认识']] as const).map(([value, label]) => <button key={value} type="button" className={`filter-button ${filter === value ? 'filter-active' : ''}`} onClick={() => setFilter(value)} aria-pressed={filter === value}>{label}</button>)}
          </div>
        </div>
      </section>

      {words.length ? (
        <div className="mt-6 divide-y divide-border border-y border-border">
          {words.map((word) => {
            const article = articles.find((item) => item.id === word.articleId)
            return (
              <article key={word.lemma} className="word-row">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 lang="ko" className="font-serif text-2xl font-semibold">{word.lemma}</h2>
                    <span className={word.status === 'known' ? 'status-known' : 'status-learning'}>{word.status === 'known' ? '已认识' : formatDue(word.dueAt)}</span>
                  </div>
                  <p className="mt-1 text-base font-medium">{word.meaningZh}<span className="ml-2 text-xs font-normal text-muted-foreground">{word.pos}</span></p>
                  <blockquote className="mt-4">
                    <p lang="ko" className="text-base leading-7">{word.sentenceKo}</p>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{word.sentenceZh}</p>
                  </blockquote>
                  {article && <Link to={`/read/${article.id}`} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">来自《{article.titleZh}》<ExternalLink size={14} /></Link>}
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-1 lg:flex-col lg:items-stretch">
                  {word.status === 'learning' ? (
                    <button type="button" className="control-button" onClick={() => markWordKnown(word.lemma)}><Check size={16} />标为认识</button>
                  ) : (
                    <button type="button" className="control-button" onClick={() => reviewWord(word.lemma, 'again')}><RotateCcw size={16} />重新复习</button>
                  )}
                  {pendingDelete === word.lemma ? (
                    <div className="flex items-center gap-1">
                      <button type="button" className="control-button text-[var(--destructive-text)]" onClick={() => { deleteWord(word.lemma); setPendingDelete(null) }}>确认删除</button>
                      <button type="button" className="control-button" onClick={() => setPendingDelete(null)}>取消</button>
                    </div>
                  ) : (
                    <button type="button" className="control-button" onClick={() => setPendingDelete(word.lemma)} aria-label={`删除 ${word.lemma}`}><Trash2 size={16} />删除</button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="empty-state mt-8">
          <BookA size={30} aria-hidden="true" />
          <h2>{Object.keys(userWords).length ? '没有匹配的词汇' : '还没有收藏词汇'}</h2>
          <p>{Object.keys(userWords).length ? '换个关键词或清除状态筛选。' : '阅读时点击带下划线的词，把有用的词加入复习。'}</p>
          {Object.keys(userWords).length ? <button type="button" className="button-secondary" onClick={() => { setQuery(''); setFilter('all') }}>清除筛选</button> : <Link to="/library" className="button-primary">开始阅读</Link>}
        </div>
      )}
    </div>
  )
}
