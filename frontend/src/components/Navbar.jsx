import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, Box, Menu, X } from 'lucide-react'

const sections = { home: 'Home', projects: 'Projects', skills: 'Stack', about: 'About' }

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [section, setSection] = useState('home')
  const { pathname } = useLocation()
  const close = () => setIsOpen(false)

  useEffect(() => {
    if (pathname !== '/') return
    const anchors = [...Object.keys(sections), 'contact'].map(id => document.getElementById(id))
    function updateSection() {
      const active = anchors.findLast(element => element.getBoundingClientRect().top <= 120)
      setSection(active?.id ?? 'home')
    }
    updateSection()
    window.addEventListener('scroll', updateSection, { passive: true })
    return () => window.removeEventListener('scroll', updateSection)
  }, [pathname])

  return (
    <header className="site-header" onKeyDown={event => { if (event.key === 'Escape') close() }}>
      <nav className="shell navigation" aria-label="Main">
        <a href="/#home" className="brand" onClick={close}>
          <img width="32" height="27" src="/favicon.svg" alt="" />
          nullptr
        </a>
        <button type="button" className="menu-toggle" onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Close menu' : 'Open menu'} aria-controls="navigation" aria-expanded={isOpen}>
          {isOpen ? <X /> : <Menu />}
        </button>
        <div className={'nav-items' + (isOpen ? ' open' : '')} id="navigation">
          {Object.entries(sections).map(([id, label]) => (
            <a key={id} href={'/#' + id} onClick={close}
              aria-current={pathname === '/' && id === section ? 'location' : undefined}>
              {label}
            </a>
          ))}
          <Link to="/blog" onClick={close} aria-current={pathname.startsWith('/blog') ? 'page' : undefined}>
            Blog
          </Link>
          <Link to="/lab" className="lab-link" onClick={close}><Box size={17} />3D Lab</Link>
        </div>
        <a className="nav-contact" onClick={close} href="/#contact">Get in touch <ArrowUpRight size={17} /></a>
      </nav>
    </header>
  )
}
