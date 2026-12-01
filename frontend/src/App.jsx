import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUpRight, Box, Braces, Database, Download, Wrench } from 'lucide-react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Profiles from './components/Profiles'
import Island from './components/island/Island'
import Projects from './components/Projects'
import Contact from './components/Contact'
import portrait from './assets/portrait.jpg'
import './portfolio.css'

const stackGroups = [
  { title: 'Backend & APIs', icon: Braces, items: ['Node.js', 'Express', 'TypeScript', 'Python', 'REST APIs'] },
  { title: 'Infrastructure & data', icon: Database, items: ['Docker', 'Linux', 'PostgreSQL', 'MongoDB', 'Redis'] },
  { title: 'Frontend & tooling', icon: Wrench, items: ['React', 'HTML & CSS', 'Git', 'Neovim'] },
]

function App() {
  return (
    <>
      <Navbar />
      <main>
        <section id="home" className="hero">
          <div className="shell hero-layout">
            <div className="hero-copy">
              <p className="role"><span /> Backend Developer</p>
              <h1>Dharmveer<br />Singh<span className="cursor" /></h1>
              <p className="intro">
                I build reliable APIs and containerized services with <strong>Node.js</strong>, <strong>Docker</strong>, and <strong>Linux</strong>.
              </p>
              <div className="hero-actions">
                <a href="#projects" className="action primary">View projects <ArrowDown size={18} /></a>
                <a href="/Dharmveer_Singh_Resume.pdf" className="action secondary" download>
                  <Download size={17} /> Resume
                </a>
              </div>
              <Profiles />
            </div>
            <Island />
          </div>
        </section>
        <Projects />
        <section id="skills" className="shell page-section">
          <div className="section-heading">
            <h2><span aria-hidden="true">02 /</span> Tech stack</h2>
            <Link className="text-link" to="/lab"><Box size={17} /> Explore the 3D lab <ArrowUpRight size={17} /></Link>
          </div>
          {stackGroups.map(({ title, icon: Icon, items }) => (
            <div className="stack-row" key={title}>
              <h3><Icon size={23} /> {title}</h3>
              <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
        </section>
        <section id="about" className="shell page-section about">
          <img width="1017" height="1280" src={portrait} alt="Dharmveer Singh" loading="lazy" />
          <div>
            <h2><span aria-hidden="true">03 /</span> About me</h2>
            <p>I’m Dharmveer, a backend developer and computer science student at RIMT University in Punjab, India. I started with bare-metal Linux installs and learned by breaking things, reading man pages, and putting everything back together.</p>
            <p>These days I work on APIs, authentication, and database-backed applications. I still spend more time than I should tweaking my window manager.</p>
            <Link className="text-link" to="/blog">Read my engineering notes <ArrowUpRight size={17} /></Link>
          </div>
        </section>
        <Contact />
      </main>
      <Footer />
    </>
  )
}

export default App
