import { useState } from 'react'
import { type Project, projects, typeLabel } from '../lib/data'
import { Preview } from './Preview'

const FILTERS: { label: string; match: (project: Project) => boolean }[] = [
  { label: 'All', match: () => true },
  { label: 'Personal', match: (p) => p.type === 'personal' },
  { label: 'Team', match: (p) => p.type === 'team' },
  { label: 'UX/UI', match: (p) => p.categories.includes('ux') },
  { label: 'AI & Data', match: (p) => p.categories.includes('ai') },
]

type Open = (project: Project) => void

/** The title button stretches over the whole card; the links sit above it. */
function Title({ project, onOpen }: { project: Project; onOpen: Open }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(project)}
      className="text-left transition-colors group-hover:text-accent after:absolute after:inset-0 after:rounded-2xl"
    >
      {project.name}
    </button>
  )
}

function Meta({ project }: { project: Project }) {
  return (
    <div className="text-sm text-muted">
      <p>{[`${typeLabel(project)} project`, project.subtitle].filter(Boolean).join(', ')}</p>
      {project.screenshotCredit && <p>Pictured: {project.screenshotCredit[0].toLowerCase() + project.screenshotCredit.slice(1)}</p>}
    </div>
  )
}

export function Links({ project }: { project: Project }) {
  return (
    <p className="relative flex w-fit flex-wrap gap-x-5 text-sm font-medium">
      {project.liveUrl && (
        <a className="link tap" href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`Live site for ${project.name}`}>Live site</a>
      )}
      {project.repoUrl ? (
        <a className="link tap" href={project.repoUrl} target="_blank" rel="noreferrer" aria-label={`Source code for ${project.name}`}>Source code</a>
      ) : (
        <span className="tap font-normal text-muted">Private repository</span>
      )}
    </p>
  )
}

function Lead({ project, onOpen }: { project: Project; onOpen: Open }) {
  return (
    <article className="group relative">
      <Preview project={project} variant="lead" />
      <div className="mt-6 grid gap-x-12 gap-y-3 md:grid-cols-12">
        <div className="md:col-span-5">
          <h3 className="text-4xl leading-tight tracking-[-0.02em] md:text-5xl"><Title project={project} onOpen={onOpen} /></h3>
          <Meta project={project} />
        </div>
        <div className="md:col-span-7">
          <p className="max-w-[62ch] md:text-lg md:leading-relaxed">{project.summary}</p>
          <div className="mt-1"><Links project={project} /></div>
        </div>
      </div>
    </article>
  )
}

function Feature({ project, onOpen, phone }: { project: Project; onOpen: Open; phone: boolean }) {
  return (
    <article className={`group relative ${phone ? 'md:col-span-5' : 'md:col-span-7'}`}>
      <Preview project={project} variant={phone ? 'phone' : 'wide'} />
      <h3 className="mt-5 text-3xl leading-tight tracking-[-0.015em]"><Title project={project} onOpen={onOpen} /></h3>
      <Meta project={project} />
      <p className="mt-3 max-w-[56ch] text-muted">{project.summary}</p>
      <div className="mt-1"><Links project={project} /></div>
    </article>
  )
}

function Compact({ project, onOpen }: { project: Project; onOpen: Open }) {
  return (
    <article className="group relative grid grid-cols-[7rem_1fr] gap-5 border-t border-ink/15 pt-6 sm:grid-cols-[11rem_1fr]">
      <div><Preview project={project} variant="thumb" /></div>
      <div>
        <h3 className="text-2xl leading-tight tracking-[-0.01em]"><Title project={project} onOpen={onOpen} /></h3>
        <Meta project={project} />
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{project.summary}</p>
        <div><Links project={project} /></div>
      </div>
    </article>
  )
}

export function Work({ onOpen }: { onOpen: Open }) {
  const [filter, setFilter] = useState(FILTERS[0])
  // Projects arrive with the pinned ones first, so the top three get the large layouts.
  const [lead, ...others] = projects.filter(filter.match)
  const features = others.slice(0, 2)
  const rest = others.slice(2)

  return (
    <section id="projects" className="wrap pt-12 pb-20 md:pt-16 md:pb-28">
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <h2 className="section-title">Selected work</h2>
        <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-x-6 text-sm font-medium">
          {FILTERS.map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={option === filter}
              onClick={() => setFilter(option)}
              className="border-b border-transparent py-3 text-muted transition-colors hover:text-ink aria-pressed:border-accent aria-pressed:text-accent"
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <p role="status" className="sr-only">{projects.filter(filter.match).length} projects shown</p>

      <div key={filter.label} className="mt-12 space-y-16 md:space-y-24">
        {lead && <Lead project={lead} onOpen={onOpen} />}
        {features.length > 0 && (
          <div className="grid gap-x-10 gap-y-14 md:grid-cols-12">
            {features.map((project, i) => <Feature key={project.id} project={project} onOpen={onOpen} phone={i === 1} />)}
          </div>
        )}
        {rest.length > 0 && (
          <div className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
            {rest.map((project) => <Compact key={project.id} project={project} onOpen={onOpen} />)}
          </div>
        )}
      </div>
    </section>
  )
}
