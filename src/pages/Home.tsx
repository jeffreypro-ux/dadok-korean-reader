import { ArrowRight, BookOpen, Check, Clock3, Layers3, Library, RotateCcw } from 'lucide-react'
import { Link } from 'react-router'
import ArticleCard from '@/components/ArticleCard'
import ReadingIllustration from '@/components/ReadingIllustration'
import { useStudy } from '@/hooks/use-study'

export default function Home() {
  const { articles, progress, dueWords, userWords } = useStudy()
  const latest = articles
    .filter((article) => progress[article.id])
    .sort((a, b) => progress[b.id].lastReadAt.localeCompare(progress[a.id].lastReadAt))[0] ?? articles[0]
  const recommended = [...articles]
    .sort((a, b) => {
      const aLearning = a.vocab.filter((word) => userWords[word.lemma]?.status === 'learning').length
      const bLearning = b.vocab.filter((word) => userWords[word.lemma]?.status === 'learning').length
      return bLearning - aLearning || Number(Boolean(progress[a.id])) - Number(Boolean(progress[b.id]))
    })
    .filter((article) => article.id !== latest.id)
    .slice(0, 2)
  const completed = Object.values(progress).filter((item) => item.status === 'independent').length
  const learning = Object.values(userWords).filter((word) => word.status === 'learning').length

  return (
    <div className="page-container">
      <section className="home-hero">
        <div className="hero-copy">
          <p className="hero-kicker">읽기에서 시작하는 한국어</p>
          <h1 className="text-balance text-4xl font-bold leading-[1.12] tracking-tight text-foreground md:text-6xl">今天，<br />读懂一小段。</h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground md:text-lg">不求背下整篇，先把一篇文章从“借助翻译读懂”，读到“不看翻译也懂”。</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link to={`/read/${latest.id}`} className="button-accent">
              {progress[latest.id] ? '继续阅读' : '开始第一篇'}<ArrowRight size={18} aria-hidden="true" />
            </Link>
            <span className="text-sm font-medium text-foreground">{latest.titleKo} · {latest.titleZh}</span>
          </div>
        </div>
        <ReadingIllustration />
        <div className="hero-plan" aria-label="每天 30 分钟学习安排">
          <div className="hero-plan-heading">
            <span className="text-sm font-bold">每天 30 分钟，读懂比读完更重要</span>
            <Clock3 size={20} aria-hidden="true" />
          </div>
          <div className="plan-row"><span>15</span><div><strong>辅助阅读</strong><small>点词与逐句翻译</small></div><em>分钟</em></div>
          <div className="plan-row"><span>05</span><div><strong>独立重读</strong><small>关掉提示再读一遍</small></div><em>分钟</em></div>
          <div className="plan-row"><span>10</span><div><strong>语境复习</strong><small>记住文章里的词</small></div><em>分钟</em></div>
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Link to={dueWords.length ? '/review' : '/words'} className="review-banner group">
          <span className="review-icon"><Layers3 size={24} aria-hidden="true" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm text-muted-foreground">今日语境复习</span>
            <strong className="mt-1 block text-2xl font-bold">{dueWords.length ? `${dueWords.length} 个词句等待复习` : '今天没有到期复习'}</strong>
            <span className="mt-2 block text-sm leading-6 text-muted-foreground">{dueWords.length ? '先看原句，再回忆标粗词的意思。' : '读文章时点击生词，把它加入复习。'}</span>
          </span>
          <ArrowRight className="shrink-0 transition-transform duration-150 group-hover:translate-x-1" size={22} aria-hidden="true" />
        </Link>
        <div className="home-stats">
          <div><strong className="stat-number">{articles.length}</strong><span className="stat-label">可读文章</span></div>
          <div><strong className="stat-number">{learning}</strong><span className="stat-label">在学词汇</span></div>
          <div><strong className="stat-number">{completed}</strong><span className="stat-label">独立读懂</span></div>
        </div>
      </section>

      <section className="mt-14">
        <div className="section-heading">
          <div>
            <p className="section-kicker">YOUR NEXT STORY</p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight">接着读</h2>
            <p className="mt-2 text-sm text-muted-foreground">优先出现与正在学习词汇有关的文章。</p>
          </div>
          <Link to="/library" className="text-link">查看文章库<Library size={17} aria-hidden="true" /></Link>
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {recommended.map((article) => <ArticleCard key={article.id} article={article} />)}
        </div>
      </section>

      <section className="method-strip mt-14">
        <div className="flex items-center gap-3"><BookOpen size={21} aria-hidden="true" /><strong>辅助读懂</strong><span>允许查看帮助</span></div>
        <ArrowRight className="method-arrow" size={19} aria-hidden="true" />
        <div className="flex items-center gap-3"><RotateCcw size={21} aria-hidden="true" /><strong>隐藏翻译重读</strong><span>确认真正理解</span></div>
        <ArrowRight className="method-arrow" size={19} aria-hidden="true" />
        <div className="flex items-center gap-3"><Check size={21} aria-hidden="true" /><strong>隔天再见</strong><span>把理解留下来</span></div>
      </section>
    </div>
  )
}
