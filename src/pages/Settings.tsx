import { useRef, useState } from 'react'
import { Database, Download, HardDrive, RotateCcw, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { useStudy } from '@/hooks/use-study'
import type { StudyState } from '@/types'

export default function SettingsPage() {
  const study = useStudy()
  const fileRef = useRef<HTMLInputElement>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const data: StudyState = {
    userWords: study.userWords,
    progress: study.progress,
    importedArticles: study.importedArticles,
    settings: study.settings,
  }
  const size = Math.ceil(new Blob([JSON.stringify(data)]).size / 1024)

  const exportData = () => {
    const payload = { version: 1, exportedAt: new Date().toISOString(), ...data }
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `dadok-backup-${new Date().toISOString().slice(0, 10)}.json`
    anchor.click()
    URL.revokeObjectURL(url)
    toast.success('备份文件已导出')
  }

  const importData = async (file?: File) => {
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text()) as Partial<StudyState>
      if (!parsed.userWords || !parsed.progress || !Array.isArray(parsed.importedArticles)) throw new Error('invalid')
      study.restoreState({
        userWords: parsed.userWords,
        progress: parsed.progress,
        importedArticles: parsed.importedArticles,
        settings: { dailyLimit: Number(parsed.settings?.dailyLimit) || 30 },
      })
      toast.success('备份已恢复')
    } catch {
      toast.error('无法读取这个备份，请选择本网站导出的 JSON 文件')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="page-container narrow-container">
      <header className="page-header"><div><h1 className="page-title">设置与备份</h1><p className="page-description">管理复习节奏，并保管好你的学习数据。</p></div></header>

      <section className="settings-section">
        <div className="settings-icon"><Database size={22} aria-hidden="true" /></div>
        <div className="flex-1">
          <h2>每日复习上限</h2>
          <p>达到数量后结束当天复习，避免卡片越积越多。</p>
          <div className="mt-5 flex items-center gap-3">
            <label htmlFor="daily-limit" className="text-sm font-medium">每天最多</label>
            <input id="daily-limit" type="number" min={5} max={100} step={5} className="text-input w-24" value={study.settings.dailyLimit} onChange={(event) => study.updateSettings({ dailyLimit: Math.min(100, Math.max(5, Number(event.target.value) || 5)) })} />
            <span className="text-sm text-muted-foreground">个词句</span>
          </div>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-icon"><HardDrive size={22} aria-hidden="true" /></div>
        <div className="flex-1">
          <h2>学习数据备份</h2>
          <p>当前个人数据约 {size} KB。备份包含导入文章、词汇、阅读进度和设置。</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" className="button-primary" onClick={exportData}><Download size={17} />导出 JSON 备份</button>
            <button type="button" className="button-secondary" onClick={() => fileRef.current?.click()}><Upload size={17} />恢复备份</button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(event) => importData(event.target.files?.[0])} aria-label="选择备份文件" />
          </div>
        </div>
      </section>

      <section className="settings-section items-start">
        <div className="settings-icon"><RotateCcw size={22} aria-hidden="true" /></div>
        <div className="flex-1">
          <h2>清空学习数据</h2>
          <p>会删除本浏览器中的导入文章、收藏词汇和阅读记录，内置的 3 篇文章不会删除。</p>
          {!confirmReset ? <button type="button" className="button-danger mt-5" onClick={() => setConfirmReset(true)}>准备清空数据</button> : <div className="mt-5 flex flex-wrap items-center gap-3"><button type="button" className="button-danger" onClick={() => { study.resetState(); setConfirmReset(false); toast.success('学习数据已清空') }}>确认永久清空</button><button type="button" className="button-secondary" onClick={() => setConfirmReset(false)}>取消</button></div>}
        </div>
      </section>

      <div className="storage-note">
        <strong>当前版本的存储边界</strong>
        <p>学习数据保存在当前浏览器的 localStorage 中，清除浏览器数据会将其删除。它不会自动同步到其他设备；换设备前请导出备份，再在新设备恢复。云端账号与自动同步尚未接入。</p>
      </div>
    </div>
  )
}
