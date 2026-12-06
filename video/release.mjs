// Uploads each video made in this run (out/made.txt) to its own GitHub release, so it can be
// downloaded from the Releases page on a phone. The release text is the caption to paste.
// Releases are marked as pre-releases so they never show as the site's "latest release".
import { readFileSync, copyFileSync, mkdirSync } from 'node:fs'
import { basename, join } from 'node:path'
import { execFileSync } from 'node:child_process'

const gh = (...a) => execFileSync('gh', a, { stdio: 'inherit' })
const dirs = readFileSync('out/made.txt', 'utf8').split('\n').filter(Boolean)
mkdirSync('out/upload', { recursive: true })
for (const dir of dirs) {
  const name = basename(dir) // a date, or "intro"
  const info = JSON.parse(readFileSync(join(dir, 'info.json'), 'utf8'))
  const tag = `video-${name}`
  const title = info.intro ? 'Intro video: what is OPGrails?' : `Video ${name}: ${info.name} ${info.cardNumber} (${info.variant})`
  const files = ['video.mp4', 'cover.jpg', 'caption.txt', 'voice-over.txt'].map(f => {
    const to = join('out/upload', `opgrails-${name}-${f}`)
    copyFileSync(join(dir, f), to)
    return to
  })
  let exists = true
  try { execFileSync('gh', ['release', 'view', tag], { stdio: 'ignore' }) } catch { exists = false }
  if (exists) gh('release', 'upload', tag, ...files, '--clobber')
  else gh('release', 'create', tag, ...files, '--prerelease', '--title', title, '--notes-file', join(dir, 'caption.txt'), '--target', process.env.GITHUB_SHA ?? 'main')
  console.log('released', tag)
}
if (!dirs.length) console.log('nothing new to release')
