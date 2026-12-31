import type { CSSProperties } from 'react'
import { asset, type Project } from '../lib/data'
import SpotlightCard from './reactbits/SpotlightCard'

type Variant = 'lead' | 'wide' | 'phone' | 'thumb'

const FRAME: Record<Variant, string> = {
  lead: 'aspect-[4/3] md:aspect-[16/9]',
  wide: 'aspect-[4/3] md:aspect-auto md:h-[27rem]',
  phone: 'aspect-[4/3] md:aspect-auto md:h-[27rem]',
  thumb: 'aspect-[4/3]',
}
const SHOT = 'absolute border border-ink/10 bg-card shadow-[0_18px_40px_-24px_rgb(24_24_27/0.35)]'

// A soft light on the mat follows the cursor. No border glow, no shadow, no press flash.
const MAT = { '--spotlight-card-surface': 'var(--color-mat)', '--spotlight-card-border': 'transparent', '--spotlight-card-shadow': 'none' } as CSSProperties

/** Screenshots set on a warm mat. Each variant crops differently so the page keeps a rhythm. */
export function Preview({ project, variant }: { project: Project; variant: Variant }) {
  const shot = project.screenshots[0]
  const desktop = shot?.desktop ?? shot?.mobile
  const mobile = shot?.mobile
  const alt = shot ? `${project.name}: ${shot.caption.toLowerCase()} screen` : ''
  const usePhone = variant === 'phone' && mobile

  const content = (
    <>
      {!desktop && (
        <p className={`absolute inset-0 grid place-items-center p-2 text-center font-display text-muted ${variant === 'thumb' ? 'text-lg' : 'text-3xl'}`}>
          {variant === 'thumb' ? 'No preview' : 'Private work, no public preview'}
        </p>
      )}
      {desktop && variant === 'thumb' && (
        <img src={asset(desktop)} alt={alt} loading="lazy" className="size-full object-cover object-top" />
      )}
      {usePhone && (
        <img src={asset(mobile)} alt={alt} loading="lazy" className={`${SHOT} top-[9%] left-1/2 w-[52%] max-w-64 -translate-x-1/2 rounded-2xl`} />
      )}
      {desktop && (variant === 'wide' || (variant === 'phone' && !mobile)) && (
        <img src={asset(desktop)} alt={alt} loading="lazy" className={`${SHOT} top-[11%] left-[7%] h-full w-full rounded-tl-lg object-cover object-left-top`} />
      )}
      {desktop && variant === 'lead' && (
        <>
          <img src={asset(desktop)} alt={alt} className={`${SHOT} top-[9%] left-[5%] w-[78%] rounded-lg`} />
          {mobile && shot.desktop && (
            <img src={asset(mobile)} alt="" className={`${SHOT} right-[5%] bottom-[8%] w-[19%] rounded-md md:rounded-2xl`} />
          )}
        </>
      )}
    </>
  )

  if (variant === 'thumb') {
    return <div className={`relative overflow-hidden rounded-lg bg-mat ${FRAME.thumb}`}>{content}</div>
  }
  return (
    <SpotlightCard
      theme="light"
      spotlightColor="#ffffff"
      intensity={1}
      spotlightSize={420}
      borderGlow={0}
      proximity={0}
      flare={false}
      className={`rounded-2xl! p-0! ${FRAME[variant]}`}
      style={MAT}
    >
      {content}
    </SpotlightCard>
  )
}
