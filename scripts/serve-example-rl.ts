#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { tsImport } from 'tsx/esm/api'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const EXAMPLES_DIR = join(ROOT, 'examples')

type ExampleKind = 'vite' | 'cli'

// Load the workspace source (no build needed) and keep live reload semantics.
const { Rl, loading, stylize } = await tsImport('../packages/rl/index.ts', import.meta.url)
interface PackageJson {
  [key: string]: unknown
  scripts: {
    [key: string]: string
  }
}

function listExamples(): Array<string> {
  return readdirSync(EXAMPLES_DIR)
    .filter(name => /-example$/.test(name))
    .filter(name => existsSync(join(EXAMPLES_DIR, name, 'package.json')))
    .sort()
}

function getScripts(name: string): Record<string, string> {
  try {
    const raw = JSON.parse(
      readFileSync(join(EXAMPLES_DIR, name, 'package.json'), 'utf8'),
    ) as PackageJson
    return (raw.scripts ?? {}) as Record<string, string>
  } catch {
    return {}
  }
}

function kindOf(name: string): ExampleKind {
  return existsSync(join(EXAMPLES_DIR, name, 'index.html')) ? 'vite' : 'cli'
}

function exampleScripts(name: string): Array<string> {
  return Object.keys(getScripts(name)).filter(
    script => script === 'example' || script.startsWith('example:'),
  )
}

function resolveRequestedScript(name: string, requested: string): string {
  const scripts = Object.keys(getScripts(name))
  if (scripts.includes(requested)) return requested
  if (scripts.includes(`example:${requested}`)) return `example:${requested}`

  throw new Error(
    `Script "${requested}" not found in ${name}. Available: ${scripts.join(', ') || 'none'}`,
  )
}

async function chooseScript(
  rl: typeof Rl | null,
  name: string,
  requested?: string,
): Promise<string | null> {
  const scripts = getScripts(name)

  if (requested) return resolveRequestedScript(name, requested)

  if (kindOf(name) === 'vite') {
    return scripts.dev ? 'dev' : (Object.keys(scripts)[0] ?? null)
  }

  const candidates = exampleScripts(name)
  if (candidates.length === 0) return null
  if (candidates.length === 1) return candidates[0]

  if (!rl) {
    throw new Error(
      `${name} has multiple scripts (${candidates.join(', ')}). Pass one as the second argument.`,
    )
  }

  return rl.menu(
    `Select a script for ${name}:`,
    candidates.map(script => ({
      label: script === 'example' ? 'example' : script.replace('example:', ''),
      value: script,
    })),
  )
}

function run(packageName: string, script: string): Promise<number> {
  return new Promise(resolve => {
    const child = spawn('pnpm', ['--filter', packageName, script], {
      cwd: ROOT,
      stdio: 'inherit',
      env: process.env,
    })
    child.on('error', error => {
      console.error(stylize(`Failed to spawn pnpm: ${error.message}`, 'red'))
      resolve(1)
    })
    child.on('exit', code => resolve(code ?? 1))
  })
}

function printHelp(): void {
  console.log(`Usage:
  pnpm serve-example-rl                    interactive menu
  pnpm serve-example-rl <example> [script] run one example directly
  pnpm serve-example-rl --list             list examples
  pnpm serve-example-rl --help             show this help

Examples:
  pnpm serve-example-rl assert-example
  pnpm serve-example-rl rl-example basic
  pnpm serve-example-rl date-example dev`)
}

function printList(examples: Array<string>): void {
  for (const name of examples) {
    console.log(`  ${name.padEnd(32)} ${kindOf(name)}`)
  }
}

async function main(): Promise<void> {
  const args = process.argv.slice(2)
  const flags = args.filter(arg => arg.startsWith('-'))
  const positional = args.filter(arg => !arg.startsWith('-'))
  const examples = listExamples()

  if (flags.includes('--help') || flags.includes('-h')) {
    printHelp()
    return
  }

  if (flags.includes('--list') || flags.includes('-l')) {
    printList(examples)
    return
  }

  console.log(stylize('╔══════════════════════╗', 'cyan'))
  console.log(stylize('║   example launcher   ║', 'cyan'))
  console.log(stylize('╚══════════════════════╝\n', 'cyan'))

  if (examples.length === 0) {
    console.log(stylize('No examples found in examples/', 'red'))
    process.exitCode = 1
    return
  }

  const requested = positional[0]
  const requestedScript = positional[1]
  let rl: typeof Rl | null = null

  try {
    let chosen: string

    if (requested) {
      chosen = requested.endsWith('-example') ? requested : `${requested}-example`
      if (!examples.includes(chosen)) {
        console.log(stylize(`Unknown example "${requested}".`, 'red'))
        console.log('Run `pnpm serve-example-rl --list` to see the available examples.')
        process.exitCode = 1
        return
      }
    } else {
      const spinner = loading({ text: 'Scanning examples...', style: 'docker', color: 'cyan' })
      spinner.start()
      await new Promise(resolve => setTimeout(resolve, 200))
      spinner.succeed(`${examples.length} examples found`)

      rl = new Rl()
      chosen = await rl.menu(
        'Select an example to run:',
        examples.map(name => ({
          label: `${name}${kindOf(name) === 'vite' ? ' (vite)' : ''}`,
          value: name,
          description: kindOf(name) === 'vite' ? 'web app' : 'cli tool',
        })),
      )
    }

    console.log(`\n  → ${chosen}\n`)

    const script = await chooseScript(rl, chosen, requestedScript)
    if (!script) {
      console.log(stylize(`No example script found in ${chosen}`, 'red'))
      process.exitCode = 1
      return
    }

    if (rl) {
      await rl.close()
      rl = null
    }

    const code = await run(chosen, script)
    process.exitCode = code
  } finally {
    if (rl) await rl.close()
  }
}

main().catch(error => {
  console.error(stylize(error instanceof Error ? error.message : String(error), 'red'))
  process.exit(1)
})
