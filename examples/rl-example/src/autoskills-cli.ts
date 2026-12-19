import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Rl, stylize, questionMark, printBanner, padStart } from '@useful-libs/rl'

// ── Mini registry (subset of the autoskills skill map) ───────────────

interface Technology {
  id: string
  name: string
  packages: Array<string>
  skills: Array<string>
}

const SKILLS_MAP: Array<Technology> = [
  {
    id: 'react',
    name: 'React',
    packages: ['react', 'react-dom'],
    skills: [
      'vercel-labs/agent-skills/react-best-practices',
      'vercel-labs/agent-skills/composition-patterns',
    ],
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    packages: ['next'],
    skills: ['vercel-labs/next-skills/next-best-practices', 'vercel-labs/next-skills/next-upgrade'],
  },
  {
    id: 'vue',
    name: 'Vue',
    packages: ['vue'],
    skills: ['antfu/skills/vue', 'antfu/skills/vue-best-practices'],
  },
  {
    id: 'svelte',
    name: 'Svelte',
    packages: ['svelte', '@sveltejs/kit'],
    skills: ['sveltejs/ai-tools/svelte-code-writer'],
  },
  {
    id: 'astro',
    name: 'Astro',
    packages: ['astro'],
    skills: ['withastro/astro-skills/astro-basics'],
  },
  {
    id: 'express',
    name: 'Express',
    packages: ['express'],
    skills: ['expressjs/agent-skills/express-best-practices'],
  },
  {
    id: 'prisma',
    name: 'Prisma',
    packages: ['prisma', '@prisma/client'],
    skills: ['prisma/agent-skills/prisma-best-practices'],
  },
  {
    id: 'vitest',
    name: 'Vitest',
    packages: ['vitest'],
    skills: ['vitest-dev/agent-skills/vitest-guide'],
  },
]

const DEMO_DEPS: Record<string, string> = {
  react: '^19.0.0',
  next: '^15.0.0',
  prisma: '^6.0.0',
  vitest: '^2.0.0',
}

const INC = padStart(2)
const INC2 = padStart(4)

// ── CLI args ──────────────────────────────────────────────────────────

interface CliArgs {
  autoYes: boolean
  dryRun: boolean
  demo: boolean
  help: boolean
}

function parseArgs(argv: Array<string>): CliArgs {
  return {
    autoYes: argv.includes('-y') || argv.includes('--yes'),
    dryRun: argv.includes('--dry-run'),
    demo: argv.includes('-d') || argv.includes('--demo'),
    help: argv.includes('-h') || argv.includes('--help'),
  }
}

function showHelp(): void {
  console.log(stylize(`\n${INC}autoskills-cli`, 'bold', 'cyan'))
  console.log(`${INC}Auto-install AI agent skills for your project`)
  console.log(`\n${INC}Usage:`)
  console.log(`${INC2}tsx autoskills-cli.ts                 Detect & install skills`)
  console.log(`${INC2}tsx autoskills-cli.ts -y              Skip confirmation`)
  console.log(`${INC2}tsx autoskills-cli.ts --dry-run       Show skills without installing`)
  console.log(`${INC2}tsx autoskills-cli.ts -d              Simulate a project (demo mode)`)
  console.log(`\n${INC}Options:`)
  console.log(`${INC2}-y, --yes       Skip confirmation prompt`)
  console.log(`${INC2}--dry-run       Show skills without installing`)
  console.log(`${INC2}-d, --demo      Simulate a demo project instead of scanning the cwd`)
  console.log(`${INC2}-h, --help      Show this help message\n`)
}

// ── Detection ─────────────────────────────────────────────────────────

function readDependencies(dir: string): Record<string, string> {
  const pkgPath = join(dir, 'package.json')
  if (!existsSync(pkgPath)) return {}
  try {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as {
      dependencies?: Record<string, string>
      devDependencies?: Record<string, string>
    }
    return { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }
  } catch {
    return {}
  }
}

function detectTechnologies(deps: Record<string, string>): Array<Technology> {
  return SKILLS_MAP.filter(tech => tech.packages.some(p => deps[p] !== undefined))
}

interface CollectedSkill {
  skill: string
  source: string
}

function collectSkills(detected: Array<Technology>): Array<CollectedSkill> {
  const map = new Map<string, string>()
  for (const tech of detected) {
    for (const skill of tech.skills) {
      if (!map.has(skill)) map.set(skill, tech.name)
    }
  }
  return [...map.entries()].map(([skill, source]) => ({ skill, source }))
}

// ── Display ───────────────────────────────────────────────────────────

function printDetected(detected: Array<Technology>): void {
  if (detected.length === 0) {
    console.log(stylize(`${INC}⚠ No supported technologies detected.`, 'yellow'))
    return
  }
  console.log(stylize(`${INC}◆ `, 'cyan') + stylize('Detected technologies:', 'bold'))
  for (const tech of detected) {
    console.log(`${INC2}${stylize('✔', 'green')} ${tech.name}`)
  }
  console.log()
}

function printSkillsList(skills: Array<CollectedSkill>): void {
  console.log(stylize(`${INC}◆ `, 'cyan') + stylize(`Skills to install (${skills.length})`, 'bold'))
  skills.forEach(({ skill }, i) => {
    const [author, , name] = skill.split('/')
    const label =
      author && name ? `${stylize(author, 'gray')} › ${stylize(name, 'bold', 'cyan')}` : skill
    console.log(`${INC2}${String(i + 1).padStart(2, ' ')}. ${label}`)
  })
  console.log()
}

// ── Skill selection ───────────────────────────────────────────────────

async function selectSkills(
  rl: Rl,
  skills: Array<CollectedSkill>,
  autoYes: boolean,
): Promise<Array<string>> {
  if (autoYes) {
    printSkillsList(skills)
    return skills.map(s => s.skill)
  }

  const selected = await rl.multiselect(
    stylize('Select skills to install:', 'bold'),
    skills.map(({ skill, source }) => {
      const [, , name] = skill.split('/')
      return {
        label: name ?? skill,
        value: skill,
        hint: source,
        description: skill.split('/').slice(0, 2).join('/'),
      }
    }),
    { defaultChecked: true },
  )

  if (selected.length === 0) {
    console.log(stylize(`${INC}Nothing selected.`, 'gray'))
  }
  return selected
}

// ── Main ──────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const { autoYes, dryRun, demo, help } = parseArgs(process.argv.slice(2))

  if (help) {
    showHelp()
    return
  }

  await printBanner({
    text: 'autoskills',
    animation: 'wave',
    subtitle: 'powered by @useful-libs/rl',
  })

  const rl = new Rl()

  const scan = rl.loading({
    text: 'Scanning project...',
    style: 'docker',
    color: 'cyan',
  })
  scan.start()
  await new Promise(r => setTimeout(r, 700))

  let deps = demo ? { ...DEMO_DEPS } : readDependencies(process.cwd())
  let detected = detectTechnologies(deps)

  if (detected.length === 0 && !demo) {
    scan.stop('no technologies detected')

    const useDemo = await rl.confirm(
      questionMark('No technologies detected. Run in demo mode?', 'yellow'),
      { default: true },
    )
    if (useDemo) {
      const rescan = rl.loading({
        text: 'Switching to demo project...',
        style: 'dots',
        color: 'cyan',
      })
      rescan.start()
      await new Promise(r => setTimeout(r, 500))
      deps = { ...DEMO_DEPS }
      detected = detectTechnologies(deps)
      rescan.succeed(`${detected.length} technologies detected`)
    }
  } else {
    scan.succeed(`${detected.length} technologies detected`)
  }

  if (detected.length === 0) {
    console.log(stylize(`\n${INC}Make sure you run this in a project directory.`, 'gray'))
    rl.close()
    return
  }

  printDetected(detected)
  const skills = collectSkills(detected)

  if (skills.length === 0) {
    console.log(stylize(`${INC}No skills available for your stack yet.`, 'yellow'))
    rl.close()
    return
  }

  if (dryRun) {
    printSkillsList(skills)
    console.log(stylize(`${INC}--dry-run: nothing was installed.`, 'gray'))
    rl.close()
    return
  }

  const selected = await selectSkills(rl, skills, autoYes)
  if (selected.length === 0) {
    rl.close()
    return
  }

  console.log()
  console.log(stylize(`${INC}◆ `, 'cyan') + stylize('Installing skills...', 'bold'))
  console.log()

  const install = rl.loading({ text: 'Installing skills...', style: 'brailleFill', color: 'green' })
  install.start()
  const startTime = Date.now()
  for (let i = 0; i < selected.length; i++) {
    const [, , name] = selected[i].split('/')
    install.updateText(`Installing ${name ?? selected[i]} (${i + 1}/${selected.length})`)
    await new Promise(r => setTimeout(r, 500))
  }
  const elapsed = Date.now() - startTime
  install.succeed(`${selected.length} skill${selected.length !== 1 ? 's' : ''} installed`)

  console.log()
  console.log(
    stylize(`${INC}✔ Done! ${selected.length} skills installed in ${elapsed}ms.`, 'green', 'bold'),
  )
  console.log(stylize(`${INC}Powered by @useful-libs/rl — enjoy!`, 'magenta'))
  console.log()

  rl.close()
}

main().catch(err => {
  console.error(stylize(`\n${INC}Error: ${(err as Error).message}\n`, 'red'))
  process.exit(1)
})
