import {
  printBanner,
  table,
  columnsList,
  formatTime,
  summarizeError,
  stylize,
  padStart,
} from '@useful-libs/rl'

async function main() {
  // ---------------------------------------------------------------------------
  // Banner with wave animation (static fallback without TTY / NO_COLOR)
  // ---------------------------------------------------------------------------
  await printBanner({
    lines: ['USEFUL LIBS', 'DISPLAY UTILS'],
    subtitle: 'tables · columns · formatting',
  })

  // ---------------------------------------------------------------------------
  // Table sized to the terminal
  // ---------------------------------------------------------------------------
  console.log(stylize('Installed skills:', 'bold'), '\n')
  console.log(
    table({
      headers: ['Skill', 'Technology', 'Status'],
      rows: [
        ['react-best-practices', 'React', 'installed'],
        ['next-upgrade', 'Next.js', 'outdated'],
        ['prisma-guide', 'Prisma', 'installed'],
        ['vue-testing-handbook-with-a-very-long-name', 'Vue', 'installed'],
      ],
    }),
  )

  // ---------------------------------------------------------------------------
  // Columns grid
  // ---------------------------------------------------------------------------
  console.log('\n' + stylize('Available technologies:', 'bold'), '\n')
  console.log(
    columnsList(
      ['React', 'Vue', 'Svelte', 'Astro', 'Nuxt', 'Next.js', 'SolidStart', 'Angular', 'Qwik'],
      { cols: 3 },
    ),
  )

  // ---------------------------------------------------------------------------
  // Time formatting
  // ---------------------------------------------------------------------------
  console.log('\n' + stylize('Build times:', 'bold'))
  for (const ms of [832, 3200, 125000]) {
    console.log(`${padStart(2)}${ms}ms → ${stylize(formatTime(ms), 'green')}`)
  }

  // ---------------------------------------------------------------------------
  // Error summarization
  // ---------------------------------------------------------------------------
  const fakeStderr = [
    'npm WARN deprecated request@2.88.2',
    'npm notice integrity fetched from registry',
    '',
    '> my-app@1.0.0 build',
    'added 142 packages in 12s',
    'ERROR: Could not resolve entry module "src/main.ts"',
  ].join('\n')

  console.log('\n' + stylize('Command failure summary:', 'bold'))
  console.log(`${padStart(2)}${stylize(summarizeError(fakeStderr), 'red')}\n`)
}

main().catch(console.error)
