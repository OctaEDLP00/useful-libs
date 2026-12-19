import { Rl, stylize, padStart } from '@useful-libs/rl'

async function main() {
  const rl = new Rl()

  const BOLD = ['bold'] as const
  const indent = padStart(2)

  // -------------------------------------------------------------------------
  // Welcome
  // -------------------------------------------------------------------------
  console.log()
  console.log(stylize(`${indent}╭──────────────────────────────────────╮`, 'cyan'))
  console.log(stylize(`${indent}│                                      │`, 'cyan'))
  console.log(stylize(`${indent}│      Project Creator  v1.0.0         │`, 'cyan', ...BOLD))
  console.log(stylize(`${indent}│                                      │`, 'cyan'))
  console.log(stylize(`${indent}╰──────────────────────────────────────╯`, 'cyan'))
  console.log()

  // -------------------------------------------------------------------------
  // 1. Project name
  // -------------------------------------------------------------------------
  const projectName = await rl.ask(stylize('Project name:', 'cyan', ...BOLD), {
    default: 'my-app',
    validate: (v: string) =>
      /^[a-z0-9-]+$/.test(v) || 'Only lowercase letters, numbers and hyphens allowed',
    filter: (v: string) => v.trim().toLowerCase(),
  })

  // -------------------------------------------------------------------------
  // 2. Framework
  // -------------------------------------------------------------------------
  const framework = await rl.menu(stylize('Choose a framework:', 'cyan', ...BOLD), [
    { label: 'Astro', value: 'astro', description: 'All-in-one web framework' },
    { label: 'Next.js', value: 'next', description: 'React metaframework' },
    { label: 'SvelteKit', value: 'sveltekit', description: 'Svelte app framework' },
    { label: 'Nuxt', value: 'nuxt', description: 'Vue metaframework' },
    { label: 'SolidStart', value: 'solidstart', description: 'Solid.js metaframework' },
  ])

  // -------------------------------------------------------------------------
  // 3. TypeScript
  // -------------------------------------------------------------------------
  const useTs = await rl.confirm(stylize('Use TypeScript?', 'cyan', ...BOLD), { default: true })

  // -------------------------------------------------------------------------
  // 4. Package manager
  // -------------------------------------------------------------------------
  const pm = await rl.menu(stylize('Package manager:', 'cyan', ...BOLD), [
    { label: 'pnpm', value: 'pnpm', description: 'Fast, disk-efficient' },
    { label: 'npm', value: 'npm', description: 'Node default' },
    { label: 'yarn', value: 'yarn', description: 'Classic alternative' },
    { label: 'bun', value: 'bun', description: 'All-in-one runtime' },
  ])

  // -------------------------------------------------------------------------
  // 5. Git init
  // -------------------------------------------------------------------------
  const initGit = await rl.confirm(stylize('Initialize a git repository?', 'cyan', ...BOLD), {
    default: true,
  })

  // -------------------------------------------------------------------------
  // 6. Install now?
  // -------------------------------------------------------------------------
  const installNow = await rl.confirm(stylize('Install dependencies now?', 'cyan', ...BOLD), {
    default: true,
  })

  // -------------------------------------------------------------------------
  // Summary
  // -------------------------------------------------------------------------
  console.log()
  console.log(stylize(`${indent}── Summary ──`, 'cyan', ...BOLD))
  console.log(`${indent}${stylize('Project:', 'gray')}       ${projectName}`)
  console.log(`${indent}${stylize('Framework:', 'gray')}     ${framework}`)
  console.log(
    `${indent}${stylize('TypeScript:', 'gray')}    ${useTs ? stylize('yes', 'green') : stylize('no', 'red')}`,
  )
  console.log(`${indent}${stylize('Package mgr:', 'gray')}   ${pm}`)
  console.log(
    `${indent}${stylize('Git init:', 'gray')}      ${initGit ? stylize('yes', 'green') : stylize('no', 'red')}`,
  )

  if (installNow) {
    console.log()
    console.log(stylize(`${indent}Installing dependencies...`, 'yellow'))
    await new Promise(r => setTimeout(r, 600))
    console.log(stylize(`${indent}✔ Done!`, 'green'))
    console.log()
    console.log(`${indent}${stylize('cd', 'cyan')} ${projectName}`)
    console.log(`${indent}${stylize(pm, 'cyan')} run dev`)
  } else {
    console.log()
    console.log(stylize(`${indent}Run later:`, 'gray'))
    console.log(`${indent}${stylize('cd', 'cyan')} ${projectName}`)
    console.log(`${indent}${stylize(pm, 'cyan')} install`)
    console.log(`${indent}${stylize(pm, 'cyan')} run dev`)
  }

  console.log()
  console.log(stylize(`${indent}Happy coding! 🚀`, 'green', ...BOLD))
  console.log()

  rl.close()
}

main().catch(console.error)
