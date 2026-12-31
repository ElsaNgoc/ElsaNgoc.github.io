import type { ReactNode } from 'react'
import { education, plain, profile, titled } from '../lib/data'

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t border-ink/15 pt-6">
      <h3 className="text-2xl tracking-[-0.01em]">{title}</h3>
      {children}
    </div>
  )
}

export function About() {
  return (
    <section id="experience" className="border-y border-line bg-card py-20 md:py-28">
      <div className="wrap grid gap-x-16 gap-y-14 lg:grid-cols-[5fr_7fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="section-title">About and experience</h2>
          <div className="mt-8 max-w-[52ch] space-y-5 text-muted">
            {profile.about.slice(1).map((text) => <p key={text}>{plain(text)}</p>)}
          </div>
        </div>

        <div className="space-y-12">
          <Group title="Education">
            {education.map((item) => (
              <div key={item.school} className="mt-4 flex flex-wrap justify-between gap-x-8">
                <p className="font-semibold">{item.school}</p>
                <p className="font-medium text-accent">{item.status}</p>
                <p className="w-full text-muted">{item.qualification}</p>
              </div>
            ))}
          </Group>

          <Group title="Recognition">
            <ul className="mt-4 space-y-3">
              {profile.achievements.map(titled).map(({ title, detail }) => (
                <li key={title} className="flex flex-wrap justify-between gap-x-8">
                  <span className="font-semibold">{title}</span>
                  <span className="text-muted">{detail}</span>
                </li>
              ))}
            </ul>
          </Group>

          <Group title="What I do">
            <dl className="mt-4 space-y-5">
              {profile.whatIDo.map(titled).map(({ title, detail }) => (
                <div key={title} className="grid gap-x-8 gap-y-1 sm:grid-cols-[13rem_1fr]">
                  <dt className="font-semibold">{title}</dt>
                  <dd className="text-muted">{detail && detail[0].toUpperCase() + detail.slice(1)}</dd>
                </div>
              ))}
            </dl>
          </Group>
        </div>
      </div>
    </section>
  )
}
