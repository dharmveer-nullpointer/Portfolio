import { useState } from 'react'
import { ArrowUpRight, Check, Send } from 'lucide-react'
import Profiles from './Profiles'

export default function Contact() {
  const [state, setState] = useState('idle')

  async function send(event) {
    event.preventDefault()
    const form = event.currentTarget
    setState('sending')
    try {
      const res = await fetch((import.meta.env.VITE_API_URL || '') + '/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      })
      if (!res.ok || res.headers.get('content-type')?.includes('text/html')) throw new Error('Contact failed')
      form.reset()
      setState('sent')
    } catch {
      setState('error')
    }
  }

  return (
    <section id="contact" className="shell page-section contact">
      <div>
        <h2><span aria-hidden="true">04 /</span> Get in touch</h2>
        <p>Have a project in mind or a backend problem to talk through? Send me a message.</p>
        <a className="text-link" href="mailto:ds331048@gmail.com">ds331048@gmail.com <ArrowUpRight size={17} /></a>
        <Profiles />
      </div>
      
    </section>
  )
}
