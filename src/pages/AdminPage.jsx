import React from 'react'

const dummyMessages = [
  {
    name: 'alice@void',
    email: 'alice@example.com',
    message: 'Hey, loved the portfolio design. What stack did you use for the backend?',
    timestamp: '2026-08-15 14:32',
  },
  {
    name: 'bob_dev',
    email: 'bob@devmail.io',
    message: 'Would you be open to freelance work? I have a project that fits your skill set.',
    timestamp: '2026-08-14 09:17',
  },
  {
    name: 'charlie',
    email: 'charlie@nullmail.net',
    message: 'Your deployd project is exactly what I needed. Any plans to add ARM support?',
    timestamp: '2026-08-13 22:05',
  },
  {
    name: 'delta_sys',
    email: 'delta@sysops.dev',
    message: 'Nice Arch rice. What WM are you running these days?',
    timestamp: '2026-08-12 16:48',
  },
  {
    name: 'eve',
    email: 'eve@proton.me',
    message: 'Stumbled on your GitHub from a Reddit thread. Clean commit history — respect.',
    timestamp: '2026-08-11 11:30',
  },
]

const dummyProjects = [
  {
    name: 'devboard',
    description: 'A real-time developer dashboard that aggregates GitHub activity, CI/CD pipeline status, and server health metrics into a single terminal-style interface.',
    tech: 'React, Node.js, WebSocket, Redis',
  },
  {
    name: 'pktsniff',
    description: 'Lightweight network packet analyzer with filtering, protocol detection, and exportable capture logs. Built for quick local debugging sessions.',
    tech: 'Python, Scapy, Docker, SQLite',
  },
  {
    name: 'deployd',
    description: 'Zero-config deployment daemon that watches a Git repo, builds containers, and rolls out updates with health checks and automatic rollback.',
    tech: 'Go, Docker, Nginx, Bash',
  },
]

const AdminPage = () => {
  return (
    <div className="min-h-screen bg-[#121212] text-[#EDE8D0]">

      {/* ── Header / Topbar ── */}
      

      {/* ── Two-Column: Add Project + Contact Messages ── */}
      

      {/* ── Manage Projects (full-width) ── */}
      

    </div>
  )
}

export default AdminPage
