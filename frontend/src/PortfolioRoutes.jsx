import { lazy, Suspense, useLayoutEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import App from './App.jsx'

const AdminPage = lazy(() => import('./pages/AdminPage.jsx'))
const BlogPage = lazy(() => import('./pages/BlogPage.jsx'))
const BlogPostPage = lazy(() => import('./pages/BlogPostPage.jsx'))
const LabPage = lazy(() => import('./pages/LabPage.jsx'))

export default function PortfolioRoutes() {
  const { pathname, hash } = useLocation()
  useLayoutEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' })
    else document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [pathname, hash])

  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center font-mono" role="status">Loading…</div>}>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/lab" element={<LabPage />} />
      </Routes>
    </Suspense>
  )
}
