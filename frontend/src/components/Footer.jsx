import { ArrowUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import Profiles from './Profiles'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <span>© {new Date().getFullYear()} Dharmveer Singh</span>
        <Profiles />
        <Link to="/blog">Blog</Link>
        <a href="#" onClick={() => window.scrollTo({ top: 0 })}>Back to top <ArrowUp size={15} /></a>
      </div>
    </footer>
  )
}
