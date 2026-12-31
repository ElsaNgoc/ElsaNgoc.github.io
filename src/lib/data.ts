import configJson from '../data/portfolio.config.json'
import profileJson from '../data/profile.json'
import projectsJson from '../data/projects.json'

export interface Screenshot {
  name: string
  caption: string
  note?: string
  desktop?: string
  mobile?: string
}

export interface Project {
  id: string
  name: string
  subtitle: string
  type: string
  categories: string[]
  summary: string
  focus: string
  highlights: string[]
  tags: string[]
  tech: string[]
  topics: string[]
  liveUrl: string | null
  repoUrl: string | null
  repoName: string | null
  pinned: boolean
  screenshots: Screenshot[]
  screenshotCredit: string | null
}

export const profile = profileJson
export const education = configJson.education
export const projects: Project[] = projectsJson

export const asset = (path: string) => import.meta.env.BASE_URL + path
export const typeLabel = (project: Project) => (project.type === 'team' ? 'Team' : 'Personal')

/** Drops Markdown emphasis where the design carries the hierarchy instead. */
export const plain = (text: string) => text.replaceAll('**', '')

/** Splits README bullets such as "**Title**: detail" or "**Title**, detail". */
export function titled(text: string) {
  const match = text.match(/^\*\*(.+?)\*\*[:,]?\s*(.*)$/)
  return match ? { title: match[1], detail: plain(match[2]) } : { title: plain(text), detail: '' }
}
