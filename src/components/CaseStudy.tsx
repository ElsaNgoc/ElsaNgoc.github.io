import { useEffect, useRef } from 'react'
import { asset, type Project, typeLabel } from '../lib/data'
import { Inline } from './Inline'

const heading = 'text-2xl leading-tight tracking-[-0.01em]'

export function CaseStudy({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby="case-title"
      // Closing natively first lets the browser return focus to the project that was opened.
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && ref.current?.close()}
      className="drawer fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[58rem] overflow-y-auto overscroll-contain bg-paper text-ink backdrop:bg-ink/40"
    >
      <div className="min-h-full">
        <div className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-line bg-paper px-5 md:px-12">
          <p className="text-sm text-muted">{typeLabel(project)} project</p>
          <button type="button" onClick={() => ref.current?.close()} className="-mr-3 min-h-11 px-3 text-sm font-medium hover:text-accent">Close</button>
        </div>

        <div className="px-5 pt-10 pb-20 md:px-12 md:pt-14">
          <h2 id="case-title" className="text-5xl leading-none tracking-[-0.03em] md:text-7xl">{project.name}</h2>
          {project.subtitle && <p className="mt-3 text-lg text-muted">{project.subtitle}</p>}
          <p className="mt-8 max-w-[38ch] font-display text-2xl leading-snug md:text-[1.75rem]">{project.summary}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {project.liveUrl && <a className="btn btn-primary" href={project.liveUrl} target="_blank" rel="noreferrer">Open live site</a>}
            {project.repoUrl
              ? <a className="btn" href={project.repoUrl} target="_blank" rel="noreferrer">View source code</a>
              : <p className="text-muted">Private repository</p>}
          </div>

          <div className="mt-14 space-y-10 border-t border-ink/15 pt-10">
            {project.focus && (
              <section className="grid gap-x-10 gap-y-3 md:grid-cols-[11rem_1fr]">
                <h3 className={heading}>My focus</h3>
                <p>{project.focus}</p>
              </section>
            )}
            {project.highlights.length > 0 && (
              <section className="grid gap-x-10 gap-y-3 md:grid-cols-[11rem_1fr]">
                <h3 className={heading}>What I built</h3>
                <ul className="space-y-3">
                  {project.highlights.map((item) => <li key={item}><Inline text={item} /></li>)}
                </ul>
              </section>
            )}
            <section className="grid gap-x-10 gap-y-3 md:grid-cols-[11rem_1fr]">
              <h3 className={heading}>Skills and tools</h3>
              <p className="text-muted">{[...new Set([...project.tags, ...project.tech])].join(', ')}</p>
            </section>
          </div>

          {project.screenshots.length > 0 && (
            <section className="mt-16">
              <h3 className={heading}>Screens</h3>
              {project.screenshotCredit && <p className="mt-1 text-sm text-muted">{project.screenshotCredit}</p>}
              <div className="mt-6 space-y-10">
                {project.screenshots.map((shot) => (
                  <figure key={shot.name}>
                    <div className="flex items-start gap-3 rounded-2xl bg-mat p-3 md:gap-6 md:p-6">
                      {shot.desktop && (
                        <img src={asset(shot.desktop)} alt={`${shot.caption}, desktop view`} loading="lazy" width={1280} height={800} className="h-auto min-w-0 flex-[1280_1_0%] rounded-lg border border-ink/10" />
                      )}
                      {shot.mobile && (
                        <img src={asset(shot.mobile)} alt={`${shot.caption}, mobile view`} loading="lazy" width={480} height={1039} className={`h-auto min-w-0 rounded-lg border border-ink/10 ${shot.desktop ? 'flex-[370_1_0%]' : 'max-w-60'}`} />
                      )}
                    </div>
                    <figcaption className="mt-3 max-w-[65ch] text-muted">
                      {shot.note ? <><strong className="font-semibold text-ink">{shot.caption}.</strong> {shot.note}</> : <span className="text-sm">{shot.caption}</span>}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </dialog>
  )
}
