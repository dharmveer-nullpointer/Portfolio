import { Mail } from 'lucide-react'

const github = 'https://github.com/dharmveer-nullptr'
const linkedin = 'https://www.linkedin.com/in/dharmveer-singh-34212732a/'
const email = 'ds331048@gmail.com'

export function GitHubIcon({ size = 21 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 .6A11.7 11.7 0 0 0 8.3 23.4c.6.1.8-.25.8-.57v-2.2c-3.28.72-3.97-1.4-3.97-1.4-.53-1.36-1.3-1.72-1.3-1.72-1.08-.73.08-.72.08-.72 1.18.09 1.8 1.22 1.8 1.22 1.05 1.8 2.75 1.28 3.42.98.11-.76.42-1.29.75-1.59-2.62-.3-5.37-1.31-5.37-5.81 0-1.29.46-2.34 1.21-3.16-.12-.29-.53-1.49.12-3.12 0 0 .99-.32 3.24 1.21a11.17 11.17 0 0 1 5.9 0c2.25-1.53 3.24-1.21 3.24-1.21.65 1.63.24 2.83.12 3.12.75.82 1.21 1.87 1.21 3.16 0 4.51-2.76 5.5-5.39 5.8.43.37.8 1.09.8 2.2v3.24c0 .32.22.68.82.57A11.7 11.7 0 0 0 12 .6Z" />
    </svg>
  )
}

export default function Profiles() {
  return (
    <div className="profiles">
      <a aria-label="GitHub" href={github} target="_blank" rel="noreferrer"><GitHubIcon /></a>
      <a aria-label="LinkedIn" href={linkedin} target="_blank" rel="noreferrer">
        <svg aria-hidden="true" width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
          <path fillRule="evenodd" d="M2.7 1h18.6A1.7 1.7 0 0 1 23 2.7v18.6a1.7 1.7 0 0 1-1.7 1.7H2.7A1.7 1.7 0 0 1 1 21.3V2.7A1.7 1.7 0 0 1 2.7 1ZM4.2 9.25V20h3.35V9.25Zm1.67-5.33a1.93 1.93 0 1 0 0 3.86 1.93 1.93 0 0 0 0-3.86ZM10 9.25V20h3.34v-5.32c0-1.4.27-2.75 2.02-2.75s1.76 1.6 1.76 2.84V20h3.34v-5.9c0-2.89-.62-5.12-4-5.12-1.61 0-2.7.89-3.14 1.72h-.05V9.25Z" />
        </svg>
      </a>
      <a aria-label="Email" href={'mailto:' + email}><Mail size={22} strokeWidth={1.8} /></a>
    </div>
  )
}
