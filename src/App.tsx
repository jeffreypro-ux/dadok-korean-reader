import { ArrowLeft } from 'lucide-react'
import { Link, Route, Routes } from 'react-router'
import AppShell from '@/components/AppShell'
import Home from '@/pages/Home'
import ImportArticlePage from '@/pages/ImportArticle'
import LibraryPage from '@/pages/Library'
import ReaderPage from '@/pages/Reader'
import ReviewPage from '@/pages/Review'
import SettingsPage from '@/pages/Settings'
import WordsPage from '@/pages/Words'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Home />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/read/:articleId" element={<ReaderPage />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/words" element={<WordsPage />} />
        <Route path="/import" element={<ImportArticlePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<div className="page-container"><div className="empty-state"><h1 className="font-serif text-3xl">页面不存在</h1><p>这个链接可能已经失效。</p><Link to="/" className="button-primary"><ArrowLeft size={17} />返回学习首页</Link></div></div>} />
      </Route>
    </Routes>
  )
}
