import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, BookmarkPlus, Check, ExternalLink, Eye, EyeOff, Languages, LoaderCircle, Minus, Plus, Volume2, X } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import { useKoreanSpeech } from '@/hooks/use-korean-speech'
import { useStudy } from '@/hooks/use-study'
import { sentencePairs, tokenizeKoreanWords } from '@/lib/text'
import type { VocabItem } from '@/types'

type ActiveWord = {
  key: string
  surface: string
  vocab: VocabItem
  annotated: boolean
  sentenceKo: string
  sentenceZh: string
}

function ReaderContent() {
  const { articleId } = useParams()
  const { articles, progress, userWords, saveWord, incrementLookup, markRead } = useStudy()
  const article = articles.find((item) => item.id === articleId)
  const [independent, setIndependent] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [translations, setTranslations] = useState<Set<string>>(new Set())
  const [activeWord, setActiveWord] = useState<ActiveWord | null>(null)
  const [fontSize, setFontSize] = useState(21)
  const [completedNow, setCompletedNow] = useState(false)
  const { speak, activeText, loadingText } = useKoreanSpeech()

  const nextArticle = useMemo(() => {
    if (!article) return undefined
    const index = articles.findIndex((item) => item.id === article.id)
    return articles[(index + 1) % articles.length]
  }, [article, articles])

  if (!article) {
    return <div className="page-container"><div className="empty-state"><h1>没有找到这篇文章</h1><p>它可能已经被删除。</p><Link to="/library" className="button-primary">返回文章库</Link></div></div>
  }

  const currentProgress = progress[article.id]
  const fullText = article.blocks.map((block) => block.ko).join(' ')

  const toggleTranslation = (key: string) => {
    setTranslations((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const openWord = (key: string, surface: string, vocab: VocabItem | undefined, sentenceKo: string, sentenceZh: string) => {
    const resolvedVocab = vocab ?? {
      lemma: surface,
      meaningZh: '暂未添加中文释义',
      pos: '未注释',
      forms: [surface],
    }
    setActiveWord({ key, surface, vocab: resolvedVocab, annotated: Boolean(vocab), sentenceKo, sentenceZh })
    void speak(surface)
    incrementLookup(article.id)
  }

  const addCurrentWord = () => {
    if (!activeWord) return
    saveWord(article, activeWord.vocab, activeWord.sentenceKo, activeWord.sentenceZh)
    toast.success(`已把 ${activeWord.vocab.lemma} 加入复习`)
  }

  const finishReading = () => {
    markRead(article.id, independent)
    setCompletedNow(true)
    toast.success(independent ? '已记录：独立读懂' : '已记录：辅助读懂')
  }

  return (
    <div className="reader-page">
      <div className="reader-topbar">
        <Link to="/library" className="icon-button" aria-label="返回文章库"><ArrowLeft size={21} aria-hidden="true" /></Link>
        <div className="min-w-0 flex-1 text-center">
          <span className="block truncate text-sm font-medium">{article.titleKo}</span>
          <span className="block text-xs text-muted-foreground">Level {article.level} · 约 {article.minutes} 分钟</span>
        </div>
        {article.sourceUrl ? <a href={article.sourceUrl} target="_blank" rel="noreferrer" className="icon-button" aria-label="打开文章来源"><ExternalLink size={19} aria-hidden="true" /></a> : <span className="w-11" aria-hidden="true" />}
      </div>

      <div className="reader-layout">
        <article className="reader-main">
          <header className="reader-header">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="level-pill">Level {article.level}</span>
              {article.topics.map((topic) => <span key={topic}>{topic}</span>)}
              {currentProgress && <span>· 已读 {currentProgress.readCount} 次</span>}
            </div>
            <h1 className="mt-5 font-serif text-4xl font-semibold leading-tight md:text-5xl">{article.titleKo}</h1>
            <p className="mt-2 text-lg text-muted-foreground">{article.titleZh}</p>
            <p className="mt-5 max-w-prose text-base leading-7 text-muted-foreground">{article.summaryZh}</p>
          </header>

          <div className="reader-controls" aria-label="阅读设置">
            <div className="mode-switch" role="group" aria-label="阅读模式">
              <button type="button" className={!independent ? 'mode-active' : ''} onClick={() => { setIndependent(false); setCompletedNow(false) }} aria-pressed={!independent}><Eye size={17} aria-hidden="true" />辅助阅读</button>
              <button type="button" className={independent ? 'mode-active' : ''} onClick={() => { setIndependent(true); setShowAll(false); setTranslations(new Set()); setCompletedNow(false) }} aria-pressed={independent}><EyeOff size={17} aria-hidden="true" />独立阅读</button>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {!independent && <button type="button" className={`control-button ${showAll ? 'control-active' : ''}`} onClick={() => setShowAll((value) => !value)} aria-pressed={showAll}><Languages size={17} aria-hidden="true" />全文翻译</button>}
              <button type="button" className="control-button" onClick={() => speak(fullText)}>{loadingText === fullText ? <LoaderCircle size={17} className="animate-spin" aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}{loadingText === fullText ? '加载语音' : activeText === fullText ? '停止朗读' : '朗读全文'}</button>
              <div className="flex items-center" role="group" aria-label="正文字号">
                <button type="button" className="icon-button" onClick={() => setFontSize((size) => Math.max(18, size - 1))} disabled={fontSize <= 18} aria-label="减小正文字号"><Minus size={17} /></button>
                <span className="w-8 text-center text-sm" aria-live="polite">{fontSize}</span>
                <button type="button" className="icon-button" onClick={() => setFontSize((size) => Math.min(25, size + 1))} disabled={fontSize >= 25} aria-label="增大正文字号"><Plus size={17} /></button>
              </div>
            </div>
          </div>

          <div className="reader-notice">
            {independent ? <><EyeOff size={17} aria-hidden="true" /><span>翻译与词汇高亮已关闭。每个韩语词仍可点击，卡住时也可逐句查看。</span></> : <><Eye size={17} aria-hidden="true" /><span>每个韩语词都能点击。珊瑚色下划线表示已有中文注释，其余词可听发音并加入复习。</span></>}
          </div>

          <div className="reader-text" style={{ fontSize: `${fontSize}px` }}>
            {article.blocks.map((block, blockIndex) => (
              <div className="reader-paragraph" key={`${article.id}-${blockIndex}`}>
                {sentencePairs(block.ko, block.zh).map((sentence, sentenceIndex) => {
                  const key = `${blockIndex}-${sentenceIndex}`
                  const translationVisible = Boolean(sentence.zh) && ((!independent && showAll) || translations.has(key))
                  return (
                    <div className="sentence-block" key={key}>
                      <div className="sentence-line">
                        <p lang="ko" className="sentence-ko">
                          {tokenizeKoreanWords(sentence.ko, article.vocab).map((part, partIndex) => part.isWord ? (
                            <button
                              type="button"
                              key={`${part.text}-${partIndex}`}
                              className={`word-button ${independent ? 'word-button-plain' : ''} ${part.vocab ? '' : 'word-button-unlisted'} ${userWords[part.vocab?.lemma ?? part.text] ? 'word-saved' : ''}`}
                              onClick={() => openWord(key, part.text, part.vocab, sentence.ko, sentence.zh)}
                              aria-label={part.vocab ? `查看 ${part.vocab.lemma} 的中文释义` : `打开 ${part.text} 词卡并朗读`}
                            >{part.text}</button>
                          ) : <span key={`${part.text}-${partIndex}`}>{part.text}</span>)}
                        </p>
                        <div className="sentence-actions">
                          <button type="button" className="sentence-action" onClick={() => speak(sentence.ko)} aria-label={activeText === sentence.ko ? '停止朗读这句话' : '朗读这句话'}>{loadingText === sentence.ko ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}</button>
                          <button type="button" className={`sentence-action ${translationVisible ? 'sentence-action-active' : ''}`} onClick={() => toggleTranslation(key)} disabled={!sentence.zh} aria-label={!sentence.zh ? '这句话暂无逐句翻译' : translationVisible ? '隐藏这句话翻译' : '查看这句话翻译'} aria-expanded={translationVisible}><Languages size={16} aria-hidden="true" /></button>
                        </div>
                      </div>
                      {translationVisible && <p className="sentence-translation">{sentence.isParagraph && <span className="paragraph-translation-label">本段翻译 · 句数未逐句对齐</span>}{sentence.zh}</p>}
                      {activeWord?.key === key && (
                        <div className="word-detail" role="region" aria-label={`${activeWord.vocab.lemma} 词汇详情`}>
                          <button type="button" className="icon-button absolute right-2 top-2" onClick={() => setActiveWord(null)} aria-label="关闭词汇详情"><X size={17} /></button>
                          <div className="flex flex-wrap items-center gap-2 pr-10">
                            <strong lang="ko" className="font-serif text-2xl">{activeWord.vocab.lemma}</strong>
                            <button type="button" className="sentence-action" onClick={() => speak(activeWord.vocab.lemma)} aria-label={`${activeWord.annotated ? '朗读原形' : '朗读单词'} ${activeWord.vocab.lemma}`}>{loadingText === activeWord.vocab.lemma ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}</button>
                            <span className="text-xs text-muted-foreground">{activeWord.vocab.pos}</span>
                          </div>
                          <p className="mt-2 text-lg font-medium">{activeWord.annotated ? activeWord.vocab.meaningZh : '暂未添加中文释义。可以先听发音，再结合整句理解。'}</p>
                          {activeWord.surface !== activeWord.vocab.lemma && <button type="button" className="control-button mt-4" onClick={() => speak(activeWord.surface)}>{loadingText === activeWord.surface ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}朗读句中形式：{activeWord.surface}</button>}
                          <p lang="ko" className="mt-4 text-sm leading-6 text-muted-foreground">{activeWord.sentenceKo}</p>
                          {!activeWord.annotated && activeWord.sentenceZh && <p className="mt-2 text-sm leading-6 text-muted-foreground">整句：{activeWord.sentenceZh}</p>}
                          <button type="button" className={userWords[activeWord.vocab.lemma] ? 'button-secondary mt-4' : 'button-primary mt-4'} onClick={addCurrentWord}>
                            {userWords[activeWord.vocab.lemma] ? <Check size={17} aria-hidden="true" /> : <BookmarkPlus size={17} aria-hidden="true" />}
                            {userWords[activeWord.vocab.lemma] ? '更新复习原句' : '加入手机复习'}
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>

          {!article.vocab.length && <p className="mt-6 rounded-lg bg-muted p-4 text-sm leading-6 text-muted-foreground">这篇文章尚未添加词汇注释，但每个韩语词仍可点击、朗读并加入复习。下次导入时可按“原形｜释义｜句中形式”补充词汇。</p>}

          <section className="finish-section">
            {completedNow ? (
              <div>
                <span className="finish-check"><Check size={28} aria-hidden="true" /></span>
                <h2 className="mt-4 font-serif text-3xl font-semibold">{independent ? '这次，不看翻译也读懂了。' : '第一遍读懂了，明天再来一次。'}</h2>
                <p className="mt-3 text-muted-foreground">已保存阅读记录。接下来可以复习文中词汇，或继续下一篇。</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link to="/review" className="button-primary">复习文中词汇<ArrowRight size={17} /></Link>
                  {nextArticle && <Link to={`/read/${nextArticle.id}`} className="button-secondary">下一篇：{nextArticle.titleZh}</Link>}
                </div>
              </div>
            ) : (
              <div>
                <h2 className="font-serif text-2xl font-semibold">读完了吗？</h2>
                <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground">{independent ? '如果你能不看全文翻译说出故事大意，就记录为“独立读懂”。' : '先记录第一遍理解。之后切换独立阅读，再验证一次。'}</p>
                <button type="button" className="button-primary mt-6" onClick={finishReading}><Check size={18} aria-hidden="true" />{independent ? '记录为独立读懂' : '完成辅助阅读'}</button>
                {!independent && <button type="button" className="ml-0 mt-3 inline-flex min-h-11 items-center px-4 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline sm:ml-2 sm:mt-0" onClick={() => { setIndependent(true); setShowAll(false); setTranslations(new Set()); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>切换到独立阅读</button>}
              </div>
            )}
          </section>
        </article>
      </div>
    </div>
  )
}

export default function ReaderPage() {
  const { articleId } = useParams()
  return <ReaderContent key={articleId} />
}
