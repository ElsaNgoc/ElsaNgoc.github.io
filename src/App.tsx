import { useState } from 'react'
import { About } from './components/About'
import { CaseStudy } from './components/CaseStudy'
import { Contact } from './components/Contact'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Toolkit } from './components/Toolkit'
import { Work } from './components/Work'
import type { Project } from './lib/data'

export function App() {
  const [open, setOpen] = useState<Project | null>(null)

  return (
    <>
      <a href="#projects" className="btn btn-primary fixed top-2 left-2 z-20 -translate-y-24 focus:translate-y-0">Skip to selected work</a>
      <Header />
      <main>
        <Hero />
        <Work onOpen={setOpen} />
        <About />
        <Toolkit />
      </main>
      <Contact />
      {open && <CaseStudy project={open} onClose={() => setOpen(null)} />}
    </>
  )
}
