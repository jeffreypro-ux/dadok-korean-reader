import { useState } from 'react'
import { ArrowRight, BookOpen, Check, Eye, Layers3, LoaderCircle, RotateCcw, Volume2 } from 'lucide-react'
import { Link } from 'react-router'
import { useKoreanSpeech } from '@/hooks/use-korean-speech'
import { useStudy } from '@/hooks/use-study'
import { highlightVocabulary } from '@/lib/text'
import type { ReviewRating } from '@/types'

export default function ReviewPage() {
  const { dueWords, articles, settings, reviewWord } = useStudy()
  const [revealed, setRevealed] = useState(false)
  const [reviewedCount, setReviewedCount] = useState(0)
  const [sessionTotal] = useState(() => Math.min(dueWords.length, settings.dailyLimit))
  const { speak, activeText, loadingText } = useKoreanSpeech()
  const current = dueWords[0]
  const article = current ? articles.find((item) => item.id === current.articleId) : undefined
  const finished = sessionTotal > 0 && (reviewedCount >= sessionTotal || !current)

  const rate = (rating: ReviewRating) => {
    if (!current || !revealed) return
    reviewWord(current.lemma, rating)
    setReviewedCount((count) => count + 1)
    setRevealed(false)
  }

  if (!sessionTotal) {
    return (
      <div className="page-container">
        <header className="page-header"><div><h1 className="page-title">今日复习</h1><p className="page-description">复习来自文章的词句，而不是另一套孤立词书。</p></div></header>
        <div className="empty-state mt-10">
          <Layers3 size={30} aria-hidden="true" />
          <h2>现在没有到期的复习</h2>
          <p>去读一篇短文，点击生词并选择“加入手机复习”，它就会带着原句出现在这里。</p>
          <Link to="/library" className="button-primary">去读一篇文章<ArrowRight size={17} /></Link>
          <Link to="/words" className="text-link">查看我的词汇</Link>
        </div>
      </div>
    )
  }

  if (finished) {
    return (
      <div className="page-container">
        <div className="empty-state mt-10">
          <span className="finish-check"><Check size={28} aria-hidden="true" /></span>
          <h1 className="font-serif text-3xl font-semibold">完成今天的 {reviewedCount} 次复习</h1>
          <p>不必继续堆数量。回到文章里再读一次，效果会更好。</p>
          <Link to={article ? `/read/${article.id}` : '/library'} className="button-primary"><BookOpen size={17} />回到文章重读</Link>
          <Link to="/" className="text-link">返回学习首页</Link>
        </div>
      </div>
    )
  }

  const vocab = article?.vocab.filter((item) => item.lemma === current.lemma) ?? []
  const reviewVocab = vocab.length || !current ? vocab : [{
    lemma: current.lemma,
    meaningZh: current.meaningZh,
    pos: current.pos,
    forms: [current.lemma],
  }]

  return (
    <div className="page-container review-page">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">今日复习</h1>
          <p className="page-description">先读整句，再回忆标粗词的意思。</p>
        </div>
        <div className="text-right">
          <strong className="font-serif text-3xl font-semibold tabular-nums">{reviewedCount + 1}<span className="text-lg text-muted-foreground"> / {sessionTotal}</span></strong>
          <div className="review-progress mt-2"><span style={{ width: `${reviewedCount / sessionTotal * 100}%` }} /></div>
        </div>
      </header>

      <section className="review-card" aria-live="polite">
        <div className="flex items-center justify-between gap-4 border-b border-border pb-4 text-xs text-muted-foreground">
          <span>{article?.titleKo ?? '文章原句'} · {article?.titleZh}</span>
          <button type="button" className="icon-button" onClick={() => speak(current.sentenceKo)} aria-label={activeText === current.sentenceKo ? '停止朗读原句' : '朗读原句'}>{loadingText === current.sentenceKo ? <LoaderCircle size={19} className="animate-spin" /> : <Volume2 size={19} />}</button>
        </div>
        <div className="py-10 md:py-14">
          <p lang="ko" className="review-sentence">
            {highlightVocabulary(current.sentenceKo, reviewVocab).map((part, index) => part.vocab
              ? <mark key={index}>{part.text}</mark>
              : <span key={index}>{part.text}</span>)}
          </p>
          {revealed ? (
            <div className="answer-panel">
              <p className="text-base leading-7 text-muted-foreground">{current.sentenceZh}</p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <strong lang="ko" className="font-serif text-3xl">{current.lemma}</strong>
                <button type="button" className="sentence-action" onClick={() => speak(current.lemma)} aria-label={`朗读单词 ${current.lemma}`}>{loadingText === current.lemma ? <LoaderCircle size={17} className="animate-spin" /> : <Volume2 size={17} />}</button>
                <span className="text-sm text-muted-foreground">{current.pos}</span>
              </div>
              <p className="mt-2 text-xl font-semibold text-[var(--brand-accent)]">{current.meaningZh}</p>
            </div>
          ) : (
            <button type="button" className="button-primary mx-auto mt-10 flex" onClick={() => setRevealed(true)}><Eye size={18} />显示释义</button>
          )}
        </div>
        <div className="border-t border-border pt-5">
          <p className="mb-4 text-center text-xs text-muted-foreground">{revealed ? '根据真实的理解程度选择，不用猜得太严格。' : '不需要默写，先检查自己能否理解。'}</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button type="button" disabled={!revealed} onClick={() => rate('again')} className="rating-button rating-again"><RotateCcw size={18} /><span><strong>不认识</strong><small>10 分钟后</small></span></button>
            <button type="button" disabled={!revealed} onClick={() => rate('hard')} className="rating-button"><Layers3 size={18} /><span><strong>有点印象</strong><small>明天复习</small></span></button>
            <button type="button" disabled={!revealed} onClick={() => rate('good')} className="rating-button rating-good"><Check size={18} /><span><strong>认识</strong><small>延长间隔</small></span></button>
          </div>
        </div>
      </section>
      <p className="mt-5 text-center text-xs text-muted-foreground">连续掌握 4 次后，这个词会转入“已认识”。阅读时再次查词，会重新进入复习。</p>
    </div>
  )
}
