import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'
import { Toaster } from 'sonner'
import App from './App'
import ScrollToTop from '@/components/ScrollToTop'
import { StudyProvider } from '@/hooks/use-study'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <ScrollToTop />
      <StudyProvider>
        <App />
        <Toaster position="top-center" closeButton toastOptions={{ duration: 2400 }} />
      </StudyProvider>
    </HashRouter>
  </StrictMode>,
)
