import { Import, Search, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import ArticleCard from '@/components/ArticleCard'
import { useStudy } from '@/hooks/use-study'

type StatusFilter = 'all' | 'unread' | 'completed'

export default function LibraryPage() {
  const { articles, progress } = useStudy()
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const levels = [...new Set(articles.map((article) => article.level))].sort()
  const filtered = articles.filter((article) => {
    const matchesQuery = `${article.titleKo} ${article.titleZh} ${article.topics.join(' ')}`.toLowerCase().includes(query.toLowerCase())
    const matchesLevel = level === 'all' || article.level === Number(level)
    const matchesStatus = status === 'all'
      || (status === 'unread' && !progress[article.id])
      || (status === 'completed' && progress[article.id]?.status === 'independent')
    return matchesQuery && matchesLevel && matchesStatus
  })

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">文章库</h1>
          <p className="page-description">先选一篇不太难、愿意再读一次的短文。</p>
        </div>
        <Link to="/import" className="button-primary"><Import size={18} aria-hidden="true" />导入新文章</Link>
      </header>

      <section className="mt-8 border-y border-border py-5" aria-label="文章筛选">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto_auto] lg:items-end">
          <div>
            <label htmlFor="article-search" className="form-label">搜索文章</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} aria-hidden="true" />
              <input id="article-search" className="text-input pl-10" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="输入韩文、中文标题或主题" />
            </div>
          </div>
          <div>
            <label htmlFor="level-filter" className="form-label">难度</label>
            <select id="level-filter" className="select-input" value={level} onChange={(event) => setLevel(event.target.value)}>
              <option value="all">全部级别</option>
              {levels.map((item) => <option key={item} value={item}>Level {item}</option>)}
            </select>
          </div>
          <div>
            <span className="form-label">阅读状态</span>
            <div className="filter-group" role="group" aria-label="阅读状态">
              {([['all', '全部'], ['unread', '未读'], ['completed', '已读懂']] as const).map(([value, label]) => (
                <button key={value} type="button" onClick={() => setStatus(value)} className={`filter-button ${status === value ? 'filter-active' : ''}`} aria-pressed={status === value}>{label}</button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><SlidersHorizontal size={16} aria-hidden="true" />找到 {filtered.length} 篇文章</div>
      {filtered.length ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
          {filtered.map((article) => <ArticleCard key={article.id} article={article} />)}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={28} aria-hidden="true" />
          <h2>没有符合条件的文章</h2>
          <p>清除筛选后再看看，或者导入一篇新短文。</p>
          <button type="button" className="button-secondary" onClick={() => { setQuery(''); setLevel('all'); setStatus('all') }}>清除筛选</button>
        </div>
      )}
    </div>
  )
}
