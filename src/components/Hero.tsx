import { plain, profile } from '../lib/data'
import BlurText from './reactbits/BlurText'
import Magnet from './reactbits/Magnet'

const city = profile.location.split(',')[0]

export function Hero() {
  return (
    <section id="overview" className="wrap grid gap-x-12 gap-y-8 pt-10 pb-12 md:grid-cols-12 md:pt-14 md:pb-20">
      <div className="md:col-span-8">
        <h1 className="text-[clamp(2.9rem,7.6vw,6.5rem)] leading-[0.98] tracking-[-0.035em]">
          <BlurText text={profile.name} trigger="load" delay={70} blur={8} distance={16} direction="bottom" className="max-w-[5em] lg:max-w-none" />{' '}
          <BlurText text={`(${profile.nickname})`} trigger="load" delay={70} blur={8} distance={16} direction="bottom" className="w-full text-accent" />
        </h1>
        <p className="mt-8 max-w-[24ch] font-display text-2xl leading-snug text-balance md:text-[2rem]">
          IT graduate working across business analysis and UX/UI in {city}
        </p>
      </div>

      <figure className="max-md:order-first md:col-span-4 md:ml-auto md:w-full md:max-w-80 md:pt-10">
        <img
          src={profile.avatarUrl}
          alt={`Portrait of ${profile.nickname}`}
          width={460}
          height={460}
          className="size-32 rounded-full object-cover md:aspect-square md:h-auto md:w-full"
          fetchPriority="high"
        />
        <figcaption className="mt-4 text-sm text-muted md:text-center">
          {profile.status.split(' · ').map((line) => <span key={line} className="block">{line}</span>)}
        </figcaption>
      </figure>

      <div className="md:col-span-6 md:col-start-3">
        <p className="max-w-[58ch] text-pretty text-muted md:text-lg md:leading-relaxed">{plain(profile.about[0])}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Magnet padding={24} magnetStrength={6} maxOffset={4} spring={{ damping: 26 }}><a href="#projects" className="btn btn-primary">View selected work</a></Magnet>
          <a href="#contact" className="btn">Get in touch</a>
        </div>
      </div>
    </section>
  )
}
