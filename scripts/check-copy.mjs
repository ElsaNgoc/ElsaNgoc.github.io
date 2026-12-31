/** Fails the build when an em dash appears in anything that can reach the page. */
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const files = [
  'index.html',
  ...readdirSync('src', { recursive: true }).map((f) => path.join('src', f)),
].filter((f) => /\.(html|tsx?|json|css)$/.test(f))

const bad = files.flatMap((file) =>
  readFileSync(file, 'utf8')
    .split('\n')
    .flatMap((line, i) => (/\u2014|&mdash;|&#8212;|&#x2014;|\\u2014/i.test(line) ? [`${file}:${i + 1}: ${line.trim()}`] : [])),
)
if (bad.length) {
  console.error(`Em dash found in site copy:\n${bad.join('\n')}`)
  process.exit(1)
}
console.log(`Copy check passed (${files.length} files, no em dashes)`)
