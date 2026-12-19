#!/usr/bin/env bun
/**
 * Stage tsdown build output into the package directory before pack/publish,
 * and remove it afterwards.
 *
 * Why: `tsdown` emits to the repo-level `build/<pkg>/`, but `package.json`
 * `files`/`exports` reference entry artifacts (`index.js`, `index.d.ts`,
 * plus subpath entries like `node.js`) at the package root. Without this
 * step the published tarball would miss its entry points entirely.
 *
 * - `prepack`: copies every `files` entry missing locally from
 *   `build/<pkg>/`, following relative `./x.js` imports transitively so
 *   shared chunks (e.g. `chunk-*.js`) and split declarations travel too.
 *   Fails loudly when build output is missing; warns when sources are
 *   newer than the build (stale artifact risk).
 * - `postpack` (`... stage-publish.js clean`): removes only files whose
 *   content still matches the build copy. Never touches `.ts` sources.
 *
 * Leftover staged files (e.g. killed publish) are covered by `.gitignore`.
 */
import fs from 'node:fs'
import path from 'node:path'

const pkgDir = process.cwd()
const pkgJsonPath = path.join(pkgDir, 'package.json')
const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'))
const buildDir = path.join(pkgDir, '..', '..', 'build', path.basename(pkgDir))

const isJsArtifact = p => p.endsWith('.js') || p.endsWith('.d.ts')

/** Collect `./relative` import targets from JS/DTS source text. */
function relativeImports(source) {
  const out = []
  const re = /(?:import|export)[^'"]*from\s*['"](\.[^'"]+)['"]/g
  let m
  while ((m = re.exec(source)) !== null) out.push(m[1])
  return out
}

/** Resolve a `./x` specifier against buildDir: exact file, else `.js`->`.d.ts`. */
function resolveBuilt(spec) {
  const exact = path.join(buildDir, spec)
  if (fs.existsSync(exact)) return spec
  if (spec.endsWith('.js')) {
    const dts = spec.replace(/\.js$/, '.d.ts')
    if (fs.existsSync(path.join(buildDir, dts))) return dts
  }
  return null
}

/**
 * Files (relative to pkgDir) that must exist at pack time: every `files`
 * entry that is a build artifact, plus transitively referenced relative
 * siblings. Computed from manifests only, independent of what already
 * exists locally, so `clean` finds the same set that `stage` wrote.
 */
function stagedSet() {
  const files = pkg.files ?? []
  const queue = []
  for (const entry of files) {
    if (entry.endsWith('/')) continue
    queue.push(...expandGlob(entry))
  }
  const staged = new Set()
  while (queue.length > 0) {
    const rel = queue.pop().replace(/^\.\//, '')
    if (staged.has(rel)) continue
    staged.add(rel)
    const built = path.join(buildDir, rel)
    if (!fs.existsSync(built)) continue
    if (isJsArtifact(rel)) {
      const source = fs.readFileSync(built, 'utf8')
      for (const spec of relativeImports(source)) {
        if (!spec.startsWith('./')) continue
        const resolved = resolveBuilt(spec)
        if (resolved) queue.push(resolved)
      }
    }
  }
  return [...staged]
}

function newestMtime(dir, acc = { t: 0 }) {
  for (const name of fs.readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist') continue
    const full = path.join(dir, name)
    const st = fs.statSync(full)
    if (st.isDirectory()) newestMtime(full, acc)
    else if (/\.(ts|mts|cts|json)$/.test(name)) acc.t = Math.max(acc.t, st.mtimeMs)
  }
  return acc.t
}

function escapeRegExp(s) {
  return s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
}

/** Minimal `files`-style matcher (`*` only, `/`-suffixed dirs match trees). */
function coveredByFiles(rel) {
  const files = pkg.files ?? []
  return files.some(pattern => {
    if (pattern.endsWith('/')) return rel === pattern.slice(0, -1) || rel.startsWith(pattern)
    const rx = new RegExp(`^${pattern.split('*').map(escapeRegExp).join('.*')}$`)
    return rx.test(rel)
  })
}

/** Expand a `files` entry against buildDir (`*` matches root-level names). */
function expandGlob(pattern) {
  if (!pattern.includes('*')) return [pattern]
  const dir = path.join(buildDir, path.dirname(pattern))
  const rx = new RegExp(`^${path.basename(pattern).split('*').map(escapeRegExp).join('.*')}$`)
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter(f => rx.test(f) && fs.statSync(path.join(dir, f)).isFile())
    .map(f => (path.dirname(pattern) === '.' ? f : path.join(path.dirname(pattern), f)))
}

function stage() {
  const targets = stagedSet()
  // Entries already present locally (src/, README, LICENSE) need no build copy.
  // Only js artifacts must come from the build; anything else missing is a
  // repo issue that npm itself reports.
  const toCopy = targets.filter(rel => !fs.existsSync(path.join(pkgDir, rel)))
  const missing = toCopy.filter(
    rel => isJsArtifact(rel) && !fs.existsSync(path.join(buildDir, rel)),
  )
  if (missing.length > 0) {
    throw new Error(
      `[stage-publish] missing build output for ${pkg.name}: ${missing.join(', ')} (run pnpm build first)`,
    )
  }
  // Staleness sanity check: sources newer than the build entry.
  const entryBuilt = path.join(buildDir, 'index.js')
  if (fs.existsSync(entryBuilt)) {
    const srcNewest = newestMtime(path.join(pkgDir, 'src'))
    const rootTs = fs
      .readdirSync(pkgDir)
      .filter(f => f.endsWith('.ts'))
      .map(f => fs.statSync(path.join(pkgDir, f)).mtimeMs)
    const newest = Math.max(srcNewest, ...rootTs, 0)
    if (newest > fs.statSync(entryBuilt).mtimeMs) {
      console.warn(
        `[stage-publish] warning: sources of ${pkg.name} are newer than the build output`,
      )
    }
  }
  // Every staged artifact must survive `files` filtering, or the tarball
  // silently drops it (e.g. hashed chunks). Fail loudly instead.
  const uncovered = targets.filter(rel => isJsArtifact(rel) && !coveredByFiles(rel))
  if (uncovered.length > 0) {
    throw new Error(
      `[stage-publish] staged files not covered by "files" in ${pkg.name}: ${uncovered.join(', ')}`,
    )
  }
  // Refresh leftovers from an interrupted run (js artifacts only, never sources).
  for (const rel of targets) {
    if (!isJsArtifact(rel)) continue
    const dest = path.join(pkgDir, rel)
    const src = path.join(buildDir, rel)
    if (
      fs.existsSync(dest) &&
      fs.existsSync(src) &&
      fs.readFileSync(dest, 'utf8') !== fs.readFileSync(src, 'utf8')
    ) {
      fs.copyFileSync(src, dest)
      console.warn(`[stage-publish] refreshed stale ${rel}`)
    }
  }
  for (const rel of toCopy) {
    const dest = path.join(pkgDir, rel)
    const src = path.join(buildDir, rel)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.copyFileSync(src, dest)
    console.log(`[stage-publish] staged ${rel}`)
  }
}

function clean() {
  const targets = stagedSet()
  for (const rel of targets) {
    if (!isJsArtifact(rel)) continue
    const dest = path.join(pkgDir, rel)
    const src = path.join(buildDir, rel)
    if (!fs.existsSync(dest) || !fs.existsSync(src)) continue
    if (fs.readFileSync(dest, 'utf8') !== fs.readFileSync(src, 'utf8')) continue
    fs.rmSync(dest)
    console.log(`[stage-publish] removed ${rel}`)
    // Prune dirs left empty by nested artifacts (never above pkgDir).
    let dir = path.dirname(dest)
    while (dir !== pkgDir && fs.existsSync(dir) && fs.readdirSync(dir).length === 0) {
      fs.rmdirSync(dir)
      dir = path.dirname(dir)
    }
  }
}

const [, , cmd] = process.argv
if (cmd === 'clean') clean()
else stage()
