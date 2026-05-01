import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import ProjectCard from './ProjectCard'

// Keep the featured projects in résumé order, even on a static deployment.
const resumeProjects = [
  {
    name: 'Equity Mine',
    discreption: 'An advisory site for a mutual fund distributor. Its CRM tracks leads across 12 API endpoints, with role-based access, internal notes and CSV exports.',
    tech: 'Next.js, TypeScript, MongoDB, JWT',
    github: 'https://github.com/null-ptrx/equityMine',
    live: 'https://www.equitymine.in/',
  },
  {
    name: 'Null-Room',
    discreption: 'A live classroom with collaborative code editing, chat and video. The server checks room permissions for each edit and chat event.',
    tech: 'React, Node.js, Socket.IO, Yjs, Monaco, LiveKit',
    github: 'https://github.com/null-ptrx/Null-Room',
    live: 'https://null-room.vercel.app/',
  },
  {
    name: 'Linux Hub',
    discreption: 'Linux maintainers sign in with GitHub, showcase their repositories and accept donations through Razorpay.',
    tech: 'Next.js, React, NextAuth.js, Razorpay',
    github: 'https://github.com/null-ptrx/Linux-hub',
    live: 'https://linux-hub-psi.vercel.app/',
  },
  {
    name: 'Developer Portfolio',
    discreption: 'An interactive backend lab and engineering blog built with React. An Express API stores contact messages in MongoDB for the admin dashboard.',
    tech: 'React, Three.js, Tailwind CSS, Express.js, MongoDB',
    github: 'https://github.com/null-ptrx/Portfolio',
    live: 'https://portfolio-ochre-tau-83l9otq44u.vercel.app/',
  },
]

const projectKey = value => value?.toLowerCase().replace(/[^a-z0-9]/g, '')
const repoKey = url => projectKey(url?.replace(/\/?(\.git)?$/i, '').split('/').pop())

// The API can contain entries from the previous résumé, or a second copy of a feature.
function withAdditionalProjects(data) {
  const seen = new Set(['skillbridge', 'skillgapnext', 'personalpasswordmanager', 'personalpasswordmanagermongodb'])
  for (const project of resumeProjects) {
    seen.add(projectKey(project.name))
    seen.add(repoKey(project.github))
  }
  const projects = [...resumeProjects]
  for (const project of data) {
    if (!project?.name) continue
    const key = projectKey(project.name)
    const repo = repoKey(project.github)
    if (seen.has(key) || seen.has(repo)) continue
    seen.add(key)
    if (repo) seen.add(repo)
    projects.push(project)
  }
  return projects
}

export default function Projects() {
  const [projects, setProjects] = useState(resumeProjects)

  useEffect(() => {
    const controller = new AbortController()
    async function loadProjects() {
      try {
        const res = await fetch((import.meta.env.VITE_API_URL || '') + '/api/project', { signal: controller.signal })
        if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return
        const data = await res.json()
        if (Array.isArray(data) && data.length) setProjects(withAdditionalProjects(data))
      } catch {
        // The resume projects remain available offline.
      }
    }
    loadProjects()
    return () => controller.abort()
  }, [])

  return (
    <section id="projects" className="shell page-section">
      <div className="section-heading">
        <h2><span aria-hidden="true">01 /</span> Selected projects</h2>
        <a className="text-link" href="https://github.com/null-ptrx?tab=repositories" target="_blank" rel="noreferrer">
          View all on GitHub <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="project-grid">
        {projects.map(project => <ProjectCard key={project._id || project.name} project={project} />)}
      </div>
    </section>
  )
}
