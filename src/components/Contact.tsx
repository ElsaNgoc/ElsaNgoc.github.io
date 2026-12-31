import { plain, profile } from '../lib/data'
import Magnet from './reactbits/Magnet'

export function Contact() {
  return (
    <footer id="contact" className="bg-wash">
      <div className="wrap grid gap-x-16 gap-y-12 py-24 md:grid-cols-[7fr_5fr] md:py-36">
        <div>
          <h2 className="text-6xl leading-none tracking-[-0.03em] md:text-8xl">Let’s connect</h2>
          <p className="mt-6 max-w-[44ch] text-lg text-muted">{plain(profile.closing)}</p>
        </div>
        <div className="self-end">
          <Magnet padding={24} magnetStrength={6} maxOffset={4} spring={{ damping: 26 }}><a href={`mailto:${profile.email}`} className="btn btn-primary">Send me an email</a></Magnet>
          <ul className="mt-6">
            <li><a className="link tap" href={`mailto:${profile.email}`}>{profile.email}</a></li>
            <li><a className="link tap" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
            <li><a className="link tap" href={profile.githubUrl} target="_blank" rel="noreferrer">GitHub</a></li>
          </ul>
          <p className="mt-3 text-muted">{profile.location}</p>
        </div>
      </div>
    </footer>
  )
}
