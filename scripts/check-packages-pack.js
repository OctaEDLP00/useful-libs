#!/usr/bin/env node
/**
 * Dry-run `pnpm pack` for every workspace package and verify that each tarball
 * contains its manifest, docs, license and every entry referenced by `exports`.
 *
 * Requires `pnpm build` first. Prepack staging copies build output into the
 * package root; because `pnpm pack --dry-run` does not run `postpack`, this
 * script always cleans staged artifacts afterwards.
 */
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const packagesDir = path.join(root, 'packages')
const stageScript = path.join(root, 'scripts', 'stage-publish.js')

function cleanStaged(pkgDir) {
  spawnSync(process.execPath, [stageScript, 'clean'], { cwd: pkgDir, stdio: 'ignore' })
}

function requiredEntries(pkg) {
  const required = new Set(['package.json', 'README.md', 'CHANGELOG.md', 'LICENSE'])
  if (pkg.main) required.add(pkg.main.replace(/^\.\//, ''))
  if (pkg.types) required.add(pkg.types.replace(/^\.\//, ''))

  for (const target of Object.values(pkg.exports ?? {})) {
    if (typeof target === 'string') {
      required.add(target.replace(/^\.\//, ''))
    } else if (target && typeof target === 'object') {
      for (const value of Object.values(target)) {
        if (typeof value === 'string') required.add(value.replace(/^\.\//, ''))
      }
    }
  }
  return [...required]
}

function parsePackJson(stdout) {
  const start = stdout.indexOf('{')
  if (start === -1) return null
  try {
    return JSON.parse(stdout.slice(start))
  } catch {
    return null
  }
}

const failures = []
const packages = fs
  .readdirSync(packagesDir, { withFileTypes: true })
  .filter(
    entry =>
      entry.isDirectory() && fs.existsSync(path.join(packagesDir, entry.name, 'package.json')),
  )
  .map(entry => entry.name)
  .sort()

for (const name of packages) {
  const pkgDir = path.join(packagesDir, name)
  const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8'))
  let result
  try {
    result = spawnSync('pnpm', ['pack', '--dry-run', '--json'], {
      cwd: pkgDir,
      encoding: 'utf8',
      env: { ...process.env, FORCE_COLOR: '0' },
    })
  } finally {
    cleanStaged(pkgDir)
  }

  if (result.error || result.status !== 0) {
    failures.push(`${pkg.name}: pack failed\n${result.error?.message ?? ''}${result.stderr ?? ''}`)
    continue
  }

  const packed = parsePackJson(result.stdout ?? '')
  const packedPaths = new Set((packed?.files ?? []).map(file => file.path))
  if (packedPaths.size === 0) {
    failures.push(`${pkg.name}: could not read packed file list`)
    continue
  }

  const missing = requiredEntries(pkg).filter(entry => !packedPaths.has(entry))
  if (missing.length > 0) {
    failures.push(`${pkg.name}: missing from tarball: ${missing.join(', ')}`)
    continue
  }

  console.log(`ok ${pkg.name} (${packedPaths.size} files)`)
}

if (failures.length > 0) {
  console.error(`\n${failures.length} package(s) failed pack dry-run:\n`)
  for (const failure of failures) console.error(`- ${failure}`)
  process.exit(1)
}

console.log(`\nAll ${packages.length} packages packed successfully (dry run).`)
