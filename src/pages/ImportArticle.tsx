import { useState, type FormEvent } from 'react'
import { BookOpen, FileText, Import, Pencil, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useStudy } from '@/hooks/use-study'
import type { Article, VocabItem } from '@/types'

const emptyForm = {
  titleKo: '',
  titleZh: '',
  sourceName: '',
  sourceUrl: '',
  level: '1',
  topics: '日常',
  summaryZh: '',
  korean: '',
  chinese: '',
  vocab: '',
}

function blocks(text: string) {
  return text.split(/\n\s*\n/).map((item) => item.replace(/\n/g, ' ').trim()).filter(Boolean)
}

export default function ImportArticlePage() {
  const { importedArticles, saveImportedArticle, deleteImportedArticle } = useStudy()
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [errors, setErrors] = useState<string[]>([])
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)
  const koreanBlocks = blocks(form.korean)
  const chineseBlocks = blocks(form.chinese)

  const update = (field: keyof typeof emptyForm, value: string) => setForm((current) => ({ ...current, [field]: value }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const nextErrors: string[] = []
    if (!form.titleKo.trim() || !form.titleZh.trim()) nextErrors.push('请填写韩文和中文标题。')
    if (!koreanBlocks.length) nextErrors.push('请粘贴韩文原文。')
    if (!chineseBlocks.length) nextErrors.push('请粘贴中文翻译。')
    if (koreanBlocks.length !== chineseBlocks.length) nextErrors.push(`韩文有 ${koreanBlocks.length} 段，中文有 ${chineseBlocks.length} 段，请调整为一一对应。`)
    if (form.sourceUrl && !/^https?:\/\//.test(form.sourceUrl)) nextErrors.push('来源链接需要以 http:// 或 https:// 开头。')
    const vocab: VocabItem[] = []
    form.vocab.split('\n').map((line) => line.trim()).filter(Boolean).forEach((line, index) => {
      const [lemma, meaningZh, forms] = line.split('|').map((part) => part?.trim())
      if (!lemma || !meaningZh) nextErrors.push(`第 ${index + 1} 行词汇格式不完整，应至少包含“原形｜中文释义”。`)
      else vocab.push({ lemma, meaningZh, pos: '导入词汇', forms: forms ? forms.split(/[,，]/).map((item) => item.trim()).filter(Boolean) : [lemma] })
    })
    setErrors(nextErrors)
    if (nextErrors.length) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const id = editingId ?? `custom-${Date.now()}`
    const article: Article = {
      id,
      titleKo: form.titleKo.trim(),
      titleZh: form.titleZh.trim(),
      sourceName: form.sourceName.trim() || '个人导入',
      sourceUrl: form.sourceUrl.trim(),
      level: Number(form.level),
      topics: form.topics.split(/[,，]/).map((item) => item.trim()).filter(Boolean),
      minutes: Math.max(1, Math.ceil(form.korean.length / 350)),
      summaryZh: form.summaryZh.trim() || '个人导入的阅读文章。',
      blocks: koreanBlocks.map((ko, index) => ({ ko, zh: chineseBlocks[index] })),
      vocab,
      imported: true,
    }
    saveImportedArticle(article)
    toast.success(editingId ? '文章已更新' : '文章已导入')
    navigate(`/read/${id}`)
  }

  const edit = (article: Article) => {
    setEditingId(article.id)
    setForm({
      titleKo: article.titleKo,
      titleZh: article.titleZh,
      sourceName: article.sourceName === '个人导入' ? '' : article.sourceName,
      sourceUrl: article.sourceUrl,
      level: String(article.level),
      topics: article.topics.join('，'),
      summaryZh: article.summaryZh,
      korean: article.blocks.map((block) => block.ko).join('\n\n'),
      chinese: article.blocks.map((block) => block.zh).join('\n\n'),
      vocab: article.vocab.map((word) => `${word.lemma}|${word.meaningZh}|${word.forms.join(',')}`).join('\n'),
    })
    setErrors([])
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div><h1 className="page-title">{editingId ? '编辑文章' : '导入文章'}</h1><p className="page-description">粘贴现成短文，按空行对齐韩文与中文段落。</p></div>
        {editingId && <button type="button" className="button-secondary" onClick={() => { setEditingId(null); setForm(emptyForm); setErrors([]) }}>取消编辑</button>}
      </header>

      {errors.length > 0 && <div className="form-errors" role="alert"><strong>还不能保存，请检查：</strong><ul className="mt-2 list-disc pl-5">{errors.map((error) => <li key={error}>{error}</li>)}</ul></div>}

      <form onSubmit={submit} className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-6">
          <div className="grid gap-5 md:grid-cols-2">
            <div><label htmlFor="title-ko" className="form-label">韩文标题 *</label><input id="title-ko" className="text-input" value={form.titleKo} onChange={(event) => update('titleKo', event.target.value)} placeholder="例如：우리 가족" /></div>
            <div><label htmlFor="title-zh" className="form-label">中文标题 *</label><input id="title-zh" className="text-input" value={form.titleZh} onChange={(event) => update('titleZh', event.target.value)} placeholder="例如：我的家人" /></div>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <div><label htmlFor="level" className="form-label">难度</label><select id="level" className="select-input w-full" value={form.level} onChange={(event) => update('level', event.target.value)}>{[1, 2, 3, 4, 5, 6].map((level) => <option key={level} value={level}>Level {level}</option>)}</select></div>
            <div className="md:col-span-2"><label htmlFor="topics" className="form-label">主题（用逗号分隔）</label><input id="topics" className="text-input" value={form.topics} onChange={(event) => update('topics', event.target.value)} placeholder="日常，家庭" /></div>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div><label htmlFor="source-name" className="form-label">来源名称</label><input id="source-name" className="text-input" value={form.sourceName} onChange={(event) => update('sourceName', event.target.value)} placeholder="例如：TOPIK GUIDE" /></div>
            <div><label htmlFor="source-url" className="form-label">来源链接</label><input id="source-url" className="text-input" value={form.sourceUrl} onChange={(event) => update('sourceUrl', event.target.value)} placeholder="https://…" type="url" /></div>
          </div>
          <div><label htmlFor="summary" className="form-label">内容摘要</label><input id="summary" className="text-input" value={form.summaryZh} onChange={(event) => update('summaryZh', event.target.value)} placeholder="用一两句话说明这篇文章讲了什么" /></div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <label htmlFor="korean" className="form-label">韩文原文 *</label>
              <textarea id="korean" className="textarea-input min-h-72" value={form.korean} onChange={(event) => update('korean', event.target.value)} placeholder={'第一段韩文……\n\n第二段韩文……'} />
              <p className="form-hint">当前 {koreanBlocks.length} 段。段落之间使用空行。</p>
            </div>
            <div>
              <label htmlFor="chinese" className="form-label">中文翻译 *</label>
              <textarea id="chinese" className="textarea-input min-h-72" value={form.chinese} onChange={(event) => update('chinese', event.target.value)} placeholder={'第一段中文……\n\n第二段中文……'} />
              <p className="form-hint">当前 {chineseBlocks.length} 段，需要与韩文段数一致。</p>
            </div>
          </div>
          <div>
            <label htmlFor="vocab" className="form-label">词汇注释（每行一个，可选）</label>
            <textarea id="vocab" className="textarea-input min-h-40 font-mono text-sm" value={form.vocab} onChange={(event) => update('vocab', event.target.value)} placeholder={'고양이|猫|고양이가,고양이예요\n마시다|喝|마셔요'} />
            <p className="form-hint">格式：词典原形｜中文释义｜句中形式。多个句中形式用逗号隔开；不写第三部分则只匹配原形。</p>
          </div>
          <button type="submit" className="button-primary"><Import size={18} />{editingId ? '保存修改并阅读' : '导入并开始阅读'}</button>
        </div>

        <aside className="import-guide">
          <FileText size={23} aria-hidden="true" />
          <h2 className="mt-4 font-serif text-xl font-semibold">导入后会发生什么</h2>
          <ol className="mt-4 space-y-4 text-sm leading-6 text-muted-foreground">
            <li><strong className="text-foreground">01 · 逐句拆分</strong><br />韩文按句末标点拆分，点击可查看对应段落翻译。</li>
            <li><strong className="text-foreground">02 · 词汇匹配</strong><br />句中形式会成为可点击的生词入口。</li>
            <li><strong className="text-foreground">03 · 原句复习</strong><br />收藏后，词汇与来源原句一起进入复习。</li>
          </ol>
          <p className="mt-6 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">静态版本不自动抓取网页。请只导入你有权使用的内容，并保留来源。</p>
        </aside>
      </form>

      {importedArticles.length > 0 && <section className="mt-12">
        <h2 className="font-serif text-2xl font-semibold">已导入的文章</h2>
        <div className="mt-5 divide-y divide-border border-y border-border">
          {importedArticles.map((article) => <div key={article.id} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1"><h3 lang="ko" className="font-serif text-xl font-semibold">{article.titleKo}</h3><p className="mt-1 text-sm text-muted-foreground">{article.titleZh} · Level {article.level} · {article.blocks.length} 段</p></div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="control-button" onClick={() => navigate(`/read/${article.id}`)}><BookOpen size={16} />阅读</button>
              <button type="button" className="control-button" onClick={() => edit(article)}><Pencil size={16} />编辑</button>
              {pendingDelete === article.id ? <><button type="button" className="control-button text-[var(--destructive-text)]" onClick={() => { deleteImportedArticle(article.id); setPendingDelete(null); if (editingId === article.id) { setEditingId(null); setForm(emptyForm) } }}>确认删除</button><button type="button" className="control-button" onClick={() => setPendingDelete(null)}>取消</button></> : <button type="button" className="control-button" onClick={() => setPendingDelete(article.id)}><Trash2 size={16} />删除</button>}
            </div>
          </div>)}
        </div>
      </section>}
    </div>
  )
}
