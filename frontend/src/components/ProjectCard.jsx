import { ArrowUpRight } from 'lucide-react'
import { GitHubIcon } from './Profiles'

function ProjectArt({ kind }) {
  return (
    <div className={'project-art ' + kind} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="currentColor" shapeRendering="crispEdges">
        {kind === 'linux' && <>
          <path fill="#16142c" d="M9 2h6v1h2v6h1v2h1v2h1v5H4v-5h1v-2h1V9h1V3h2z" />
          <path fill="#f4efff" d="M8 6h3v3h2V6h3v5h1v3h1v5h-2v2H8v-2H6v-5h1v-3h1z" />
          <path fill="#221d37" d="M9 7h1v2H9zm5 0h1v2h-1z" />
          <path fill="#ffb451" d="M10 9h4v1h1v1h-2v1h-2v-1H9v-1h1zM4 17h4v1h1v1h1v3H4v-1H2v-3h2zm12 0h4v1h2v3h-2v1h-6v-3h1v-1h1z" />
        </>}
        {kind === 'room' && <>
          <path d="M2 4h14v2h2v10h-2v2H9v2H7v2H5v-4H2v-2H1V6h1z" />
          <path fill="#124342" d="M4 8h10v2H4zm0 4h7v2H4z" />
          <path fill="#e2fff7" d="M13 12h8v1h2v6h-2v3h-2v-2h-6v-1h-1v-6h1z" />
        </>}
        {kind === 'terminal' && <>
          <path fill="#aa8bff" d="M2 3h20v2h2v14h-2v2H2v-2H0V5h2z" />
          <path fill="#291f47" d="M2 6h20v12H2z" />
          <path fill="#82fad6" d="M5 8h2v2h2v2h2v1H9v2H7v2H5v-3h2v-3H5zm7 6h6v2h-6z" />
        </>}
        {kind === 'vault' && <>
          <path fill="#dbfff8" d="M9 2h6v1h2v2h1v7h-3V6h-1V5h-4v1H9v6H6V5h1V3h2z" />
          <path d="M5 10h14v1h2v9h-2v2H5v-2H3v-9h2z" />
          <path fill="#1f807e" d="M3 18h2v1h14v-1h2v2h-2v2H5v-2H3z" />
          <path fill="#12273a" d="M10 13h4v3h-1v2h-2v-2h-1z" />
        </>}
        {kind === 'chart' && <>
          <path opacity=".5" d="M2 15h5v6H2z" />
          <path opacity=".75" d="M9 11h5v10H9z" />
          <path d="M16 7h5v14h-5z" />
          <path fill="#fff2d8" d="M8 2h1v3h3v1H9v3H8V6H5V5h3zM3 8h1v1h1v1H4v1H3v-1H2V9h1z" />
        </>}
        {kind === 'code' && <path d="M6 6h3v3H6zm-3 3h3v6H3zm3 6h3v3H6zm9-9h3v3h-3zm3 3h3v6h-3zm-3 6h3v3h-3zm-3-7h2v6h-2zm-2 6h2v6h-2z" />}
      </svg>
    </div>
  )
}

export default function ProjectCard({ project }) {
  const { name, discreption, tech, github, live, docker } = project
  const kind = [
    [/linux/i, 'linux'],
    [/null.?room/i, 'room'],
    [/portfolio/i, 'terminal'],
    [/password|auth/i, 'vault'],
    [/equity|analytics/i, 'chart'],
  ].find(([pattern]) => pattern.test(name))?.[1] ?? 'code'
  return (
    <article className="project-card">
      <ProjectArt kind={kind} />
      <div className="project-info">
        <h3>{name}</h3>
        <p>{discreption}</p>
        <p className="project-tech">{tech}</p>
        <div className="project-links">
          {github && <a href={github} target="_blank" rel="noreferrer"><GitHubIcon size={16} /> GitHub</a>}
          {live && <a href={live} target="_blank" rel="noreferrer">Live site <ArrowUpRight size={16} /></a>}
          {docker && <a href={docker} target="_blank" rel="noreferrer">Docker <ArrowUpRight size={16} /></a>}
        </div>
      </div>
    </article>
  )
}
