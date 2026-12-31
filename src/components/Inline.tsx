import { Fragment } from 'react'

const TOKEN = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:[^)\s]+\))/g

/** Renders the small slice of Markdown that READMEs use inline: bold, code and links. */
export function Inline({ text }: { text: string }) {
  return text.split(TOKEN).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>
    if (part.startsWith('`')) return <code key={i} className="text-[0.9em]">{part.slice(1, -1)}</code>
    const link = part.match(/^\[([^\]]+)\]\((https?:[^)\s]+)\)$/)
    if (link) return <a key={i} className="link" href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a>
    return <Fragment key={i}>{part}</Fragment>
  })
}
