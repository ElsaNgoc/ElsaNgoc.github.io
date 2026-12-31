/**
 * Refreshes src/data/profile.json, src/data/projects.json and public/projects/
 * from GitHub. Nothing is written until every request has succeeded, so a failed
 * sync leaves the committed data as it was.
 *
 * Usage: npm run sync
 * Auth:  GITHUB_TOKEN or GH_TOKEN, else the GitHub CLI login, else anonymous.
 */
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DATA = path.join(ROOT, 'src/data')
const SHOTS = path.join(ROOT, 'public/projects')
const IMAGE = /\.(png|jpe?g|webp)$/i

const readJson = async (file, fallback) =>
  existsSync(file) ? JSON.parse(await readFile(file, 'utf8')) : fallback

const config = await readJson(path.join(DATA, 'portfolio.config.json'))
const previous = await readJson(path.join(DATA, 'projects.json'), [])
const assetsDir = path.resolve(ROOT, process.env.PORTFOLIO_ASSETS_DIR ?? config.localAssetsDir)

// ---------- GitHub client ----------

function findToken() {
  const fromEnv = process.env.GITHUB_TOKEN || process.env.GH_TOKEN
  if (fromEnv) return fromEnv
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return ''
  }
}
const token = findToken()

async function github(route, { raw = false, optional = false, body } = {}) {
  const res = await fetch(`https://api.github.com/${route}`, {
    method: body ? 'POST' : 'GET',
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
    headers: {
      Accept: raw ? 'application/vnd.github.raw' : 'application/vnd.github+json',
      'User-Agent': 'portfolio-sync',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  })
  if (optional && res.status === 404) return null
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${route}`)
  return raw ? Buffer.from(await res.arrayBuffer()) : res.json()
}

const readme = async (repo) =>
  (await github(`repos/${repo}/readme`, { raw: true, optional: true }))?.toString('utf8') ?? ''

// ---------- Markdown helpers ----------

/** Site copy never contains em dashes, even when a README does. */
const clean = (text = '') =>
  text.replace(/\s*(?:\u2014|&mdash;|&#8212;|&#x2014;)\s*/gi, ', ').replace(/\r/g, '').trim()

const plain = (md) =>
  clean(md)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[*`_]{1,2}(\S(?:.*?\S)?)[*`_]{1,2}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()

/** Splits Markdown into [{ title, body }] at the given heading level, ignoring code fences. */
function sections(md, level) {
  const marker = `${'#'.repeat(level)} `
  const out = []
  let fenced = false
  for (const line of md.replace(/\r/g, '').split('\n')) {
    if (line.trimStart().startsWith('```')) fenced = !fenced
    if (!fenced && line.startsWith(marker)) out.push({ title: line.slice(marker.length).trim(), body: '' })
    else if (out.length) out[out.length - 1].body += `${line}\n`
  }
  return out
}
const section = (list, pattern) => list.find((s) => pattern.test(s.title))?.body ?? ''
const bullets = (md) => [...md.matchAll(/^[*-] (.+)$/gm)].map((m) => clean(m[1]))
const codes = (md) => [...md.matchAll(/`([^`]+)`/g)].map((m) => clean(m[1]))
const links = (md) => [...md.matchAll(/(?<!!)\[([^\]]+)\]\((https?:[^)\s]+)\)/g)].map((m) => ({ label: m[1], url: m[2] }))
const paragraphs = (md) => md.split(/\n\s*\n/).map((p) => clean(p.replace(/\n/g, ' '))).filter(Boolean)
const sentence = (text) => text && text[0].toUpperCase() + text.slice(1)
const isProse = (p) => !/^([#>|<`!*-]\s?|\[!|```|\d+\. )/.test(p) || /^\*\*/.test(p)
const repoOf = (url) => url.match(/^https:\/\/github\.com\/([^/]+\/[^/#?]+)\/?$/)?.[1]
const slugify = (text) => text.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const httpUrl = (url) => (/^https?:\/\//.test(url ?? '') ? url : null)

/** First quote or paragraph of a README, used when the profile README has no blurb. */
function summaryOf(md) {
  const quote = md.match(/^> (?!\[!|\*\*)(.+)$/m)?.[1]
  return plain(quote ?? paragraphs(md).find((p) => isProse(p) && plain(p).length > 30) ?? '')
}

function splitTitle(title) {
  const [name, ...rest] = plain(title).replace(/^[^\p{L}\p{N}]+/u, '').split(': ')
  return { name, subtitle: rest.join(': ') }
}

// ---------- Profile ----------

const [user, profileReadme, statusReply, ...repoLists] = await Promise.all([
  github(`users/${config.username}`),
  readme(`${config.username}/${config.username}`),
  token
    ? github('graphql', {
        body: { query: 'query($l:String!){user(login:$l){status{message}}}', variables: { l: config.username } },
      }).catch(() => null)
    : null,
  ...config.accounts.map((a) => github(`users/${a}/repos?per_page=100&sort=pushed`)),
])
if (!profileReadme) throw new Error('Profile README not found')

const profileSections = sections(profileReadme, 2)
const intro = paragraphs(profileReadme.split(/^## /m)[0]).filter((p) => !p.startsWith('#'))
const profileLinks = links(section(profileSections, /connect|contact/i))

const profile = {
  name: clean(user.name ?? config.username).replace(/\s*\([^)]*\)\s*$/, ''),
  nickname: config.profile.nickname,
  handle: user.login,
  avatarUrl: user.avatar_url,
  githubUrl: user.html_url,
  // GitHub profile fields win when they are filled in; the config is the fallback.
  bio: plain(user.bio || intro[0] || ''),
  status: clean(statusReply?.data?.user?.status?.message || config.profile.status),
  location: clean(user.location || config.profile.location),
  email: user.email || profileReadme.match(/mailto:([^)\s]+)/)?.[1] || config.profile.email,
  linkedin: profileLinks.find((l) => l.url.includes('linkedin.com'))?.url ?? config.profile.linkedin,
  about: paragraphs(section(profileSections, /^about/i)),
  whatIDo: bullets(section(profileSections, /^what i do/i)),
  interests: bullets(section(profileSections, /interested/i)),
  toolkit: [...section(profileSections, /^toolkit/i).matchAll(/^\*\*(.+?):?\*\*:?(.*)$/gm)].map((m) => ({
    group: clean(m[1]),
    items: codes(m[2]),
  })),
  achievements: bullets(section(profileSections, /achievement/i)),
  closing: paragraphs(section(profileSections, /connect|contact/i)).filter(isProse).at(-1) ?? '',
}

// ---------- Projects ----------

/** Projects written up in the profile README, in README order. */
const curated = profileSections.flatMap(({ title, body }) => {
  const type = /personal projects/i.test(title) ? 'personal' : /team/i.test(title) ? 'team' : null
  if (!type) return []
  return sections(body, 3).map((entry) => {
    const text = paragraphs(entry.body)
    const all = links(entry.body)
    return {
      type,
      title: entry.title,
      summary: plain(text.find((p) => isProse(p) && !p.startsWith('**')) ?? ''),
      focus: sentence(plain(text.find((p) => /^\*\*My focus/i.test(p))?.replace(/^\*\*My focus:?\*\*:?/i, '') ?? '')),
      tags: codes(text.find((p) => p.startsWith('`')) ?? ''),
      liveUrl: all.find((l) => /^live/i.test(l.label))?.url ?? null,
      repo: all.map((l) => repoOf(l.url)).find(Boolean) ?? null,
    }
  })
})

const ownRepos = repoLists.flat().filter((r) => !r.private)
const hidden = new Set(ownRepos.filter((r) => r.topics.includes(config.topics.hidden)).map((r) => r.full_name.toLowerCase()))
const known = new Set(curated.map((p) => p.repo?.toLowerCase()))

/** Any other public repo that carries the featured topic. */
const tagged = ownRepos
  .filter((r) => r.topics.includes(config.topics.featured) && !known.has(r.full_name.toLowerCase()))
  .map((r) => ({
    type: r.topics.includes(config.topics.team) ? 'team' : 'personal',
    title: '',
    summary: '',
    focus: '',
    tags: [],
    liveUrl: null,
    repo: r.full_name,
  }))

const UX = /\bux\b|\bui\b|design|typograph|accessib|theming/i
const AI = /\bai\b|prompt|openai|gemini|claude|\bllm\b|machine learning|pytorch|pandas|numpy|data analy|exploratory data|visualisation/i

function categoriesFor(entry, topics, override) {
  if (override.categories) return override.categories
  const has = (pattern, topic) => topics.includes(topic) || entry.tags.some((t) => pattern.test(t))
  return [has(UX, config.topics.ux) && 'ux', has(AI, config.topics.ai) && 'ai'].filter(Boolean)
}

/** Lists docs/screenshots/ in a repo, plus the matching local portfolio-assets folder. */
async function findScreenshots(repo, override) {
  const source = override.screenshotsFrom ?? repo
  const found = new Map()
  if (source) {
    const listing = await github(`repos/${source}/contents/docs/screenshots`, { optional: true })
    for (const f of listing ?? []) {
      if (f.type === 'file' && IMAGE.test(f.name)) {
        found.set(f.name, () => github(`repos/${source}/contents/${f.path.split('/').map(encodeURIComponent).join('/')}`, { raw: true }))
      }
    }
  }
  const local = path.join(assetsDir, override.assetsFolder ?? repo?.split('/')[1] ?? '_none')
  if (existsSync(local)) {
    for (const f of await readdir(local)) if (IMAGE.test(f)) found.set(f, () => readFile(path.join(local, f)))
  }
  return found
}

const captionOf = (name) => {
  const words = name.replace(/-/g, ' ')
  return words[0].toUpperCase() + words.slice(1)
}

async function buildProject(entry) {
  const repoName = entry.repo?.split('/')[1]
  // Projects without a public repo are matched by the slug of their name.
  const override = config.overrides[repoName ?? slugify(splitTitle(entry.title).name)] ?? {}
  const meta = entry.repo ? await github(`repos/${entry.repo}`, { optional: true }) : null
  // A local token can read private repos, so only public ones may feed the site.
  const isPublic = Boolean(meta && !meta.private)
  const [md, shots] = await Promise.all([
    isPublic ? readme(entry.repo) : '',
    findScreenshots(isPublic ? entry.repo : null, override),
  ])
  const parts = sections(md, 2)
  const techLine = section(parts, /tech stack/i).match(/^\*\*Tech:\*\*(.*)$/m)?.[1] ?? ''
  const { name, subtitle } = splitTitle(entry.title || sections(md, 1)[0]?.title || repoName)
  const id = slugify(repoName ?? name)
  const topics = isPublic ? meta.topics : []
  const tags = override.tags ?? (entry.tags.length
    ? entry.tags
    : codes(section(parts, /tech stack/i)).length
      ? codes(section(parts, /tech stack/i)).slice(0, 8)
      : topics.filter((t) => !t.startsWith('portfolio-')))

  // Pair "<name>-desktop" and "<name>-mobile" files into one gallery item.
  const groups = new Map()
  const files = []
  for (const [file, load] of [...shots].sort(([a], [b]) => a.localeCompare(b))) {
    const stem = file.replace(IMAGE, '')
    const view = /-mobile$/.test(stem) ? 'mobile' : 'desktop'
    const key = stem.replace(/-(desktop|mobile)$/, '')
    const out = `${slugify(stem)}.webp`
    files.push({ out, load, width: view === 'mobile' ? 480 : 1280 })
    groups.set(key, { ...groups.get(key), name: key, caption: captionOf(key), note: override.notes?.[key], [view]: `projects/${id}/${out}` })
  }
  const screenshots = [...groups.values()].sort(
    (a, b) => Number(b.name === (override.cover ?? 'home')) - Number(a.name === (override.cover ?? 'home')),
  )
  // CI has no local portfolio-assets folder, so keep the screenshots already committed.
  const kept = previous.find((p) => p.id === id)?.screenshots ?? []

  return {
    files,
    project: {
      id,
      name,
      subtitle,
      type: entry.type,
      categories: categoriesFor({ ...entry, tags }, topics, override),
      summary: override.summary || entry.summary || summaryOf(md) || clean((isPublic && meta.description) || ''),
      focus: override.focus || entry.focus,
      highlights: bullets(section(parts, /^role/i))
        .slice(0, 6)
        .map((b) => b.replace(/\]\((?!https?:)([^)]+)\)/g, (_, file) => `](${meta.html_url}/blob/HEAD/${file})`)),
      tags,
      tech: codes(techLine),
      topics: topics.filter((t) => !t.startsWith('portfolio-')),
      liveUrl: httpUrl(entry.liveUrl) ?? httpUrl(isPublic ? meta.homepage : null),
      repoUrl: isPublic ? meta.html_url : null,
      repoName: isPublic ? meta.full_name : null,
      pinned: config.pinned.includes(repoName),
      screenshots: screenshots.length ? screenshots : kept,
      screenshotCredit: override.screenshotCredit ?? null,
    },
  }
}

const built = await Promise.all(
  [...curated, ...tagged].filter((p) => !hidden.has(p.repo?.toLowerCase())).map(buildProject),
)
if (!built.length) throw new Error('No projects found; keeping existing data')

const images = await Promise.all(
  built.flatMap(({ files, project }) =>
    files.map(async ({ out, load, width }) => ({
      file: path.join(SHOTS, project.id, out),
      data: await sharp(await load()).resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer(),
    })),
  ),
)

// ---------- Write everything ----------

const order = config.pinned
const rank = (p) => {
  const i = order.findIndex((name) => slugify(name) === p.id)
  return i === -1 ? order.length : i
}
const projects = built.map((b) => b.project).sort((a, b) => rank(a) - rank(b))

for (const { file, data } of images) {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, data)
}
// Remove generated screenshots that no project uses any more.
const used = new Set(projects.flatMap((p) => p.screenshots.flatMap((s) => [s.desktop, s.mobile])).filter(Boolean))
if (existsSync(SHOTS)) {
  for (const f of await readdir(SHOTS, { recursive: true })) {
    const rel = `projects/${f.replaceAll('\\', '/')}`
    if (rel.endsWith('.webp') && !used.has(rel)) await rm(path.join(SHOTS, f))
  }
}
const save = (file, value) => writeFile(path.join(DATA, file), `${JSON.stringify(value, null, 2)}\n`)
await save('profile.json', profile)
await save('projects.json', projects)

console.log(`Synced ${projects.length} projects and ${images.length} screenshots for @${profile.handle}`)
for (const p of projects) {
  console.log(`  ${p.type.padEnd(8)} ${p.name} [${p.categories.join(', ')}] ${p.screenshots.length} shots${p.liveUrl ? ', live' : ''}`)
}
