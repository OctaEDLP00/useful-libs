import {
  ANSIText,
  gridToLines,
  printBanner,
  animateGrid,
  totalFramesFor,
  wave,
  rainbow,
  typing,
  wipe,
  pulse,
  padStart,
  padEnd,
} from '@useful-libs/rl'

const previewText = 'RL'

function section(title: string): void {
  console.log(`\n${'─'.repeat(Math.min(60, process.stdout.columns || 60))}`)
  console.log(`  ${title}`)
}

/** Stop a looping banner handle after `ms` milliseconds. */
function stopAfter(handle: { stop: () => void } | void, ms: number): void {
  if (!handle) return
  setTimeout(() => handle.stop(), ms)
}

async function main() {
  // ---------------------------------------------------------------------------
  // 1. Raw art preview (no animation)
  // ---------------------------------------------------------------------------
  section('1 · Raw ANSI art (ANSIText + gridToLines)')
  for (const word of ['rl', 'autoskills', 'hi']) {
    console.log(`\n${padStart(2)}${word}:`)
    for (const line of gridToLines(ANSIText(word, { gap: 1 }))) {
      console.log(`${padStart(4, { style: 'tab' })}${line}`)
    }
  }

  // padStart / padEnd generators (spaces by default, or tabs)
  console.log(`\n${padStart(2)}padding demo:`)
  console.log(`${padStart(4)}${padEnd(4)}aligned                via padEnd${padEnd(2)}end`)
  console.log(`${padStart(2)}→ padStart(4) = ${JSON.stringify(padStart(4))}`)
  console.log(`${padStart(2)}→ padEnd(3)   = ${JSON.stringify(padEnd(3))}`)
  console.log(
    `${padStart(2)}→ padStart(2, { style: 'tab' }) = ${JSON.stringify(padStart(2, { style: 'tab' }))}`,
  )

  // ---------------------------------------------------------------------------
  // 2. printBanner with each animation
  // ---------------------------------------------------------------------------
  section(`2 · printBanner — '${previewText}' (all animations)`)
  const animations = ['wave', 'rainbow', 'typing', 'wipe', 'pulse'] as const
  for (const animation of animations) {
    console.log(`\n${padStart(2)}[${animation}]`)
    await printBanner({ text: previewText, animation, subtitle: `animation: ${animation}` })
  }

  // ---------------------------------------------------------------------------
  // 3. Low-level: animateGrid with a custom grid and frame control
  // ---------------------------------------------------------------------------
  section('3 · animateGrid (low-level)')
  const grid = ANSIText('morph', { gap: 1 })

  const scenarios: Array<{ name: string; run: () => Promise<unknown> }> = [
    {
      name: 'wave · morph',
      run: () => animateGrid(grid, wave, totalFramesFor('wave', grid), { frameDelay: 20 }),
    },
    {
      name: 'rainbow · morph',
      run: () => animateGrid(grid, rainbow, totalFramesFor('rainbow', grid), { frameDelay: 16 }),
    },
    {
      name: 'typing · morph',
      run: () => animateGrid(grid, typing, totalFramesFor('typing', grid), { frameDelay: 40 }),
    },
    {
      name: 'wipe · morph',
      run: () => animateGrid(grid, wipe, totalFramesFor('wipe', grid), { frameDelay: 20 }),
    },
    {
      name: 'pulse · morph',
      run: () => animateGrid(grid, pulse, totalFramesFor('pulse', grid), { frameDelay: 40 }),
    },
  ]

  for (const { name, run } of scenarios) {
    console.log(`\n${padStart(2)}[${name}]`)
    await run()
  }

  // ---------------------------------------------------------------------------
  // 4. Infinite loop: cyclic animations keep running until stopped / process exit
  // ---------------------------------------------------------------------------
  section(`4 · loop: true (infinite) — stopped with the handle's stop()`)
  console.log(`${padStart(2)}[wave · loop]  stopping after 1.5s via handle`)
  const waveLoop = await printBanner({ text: previewText, animation: 'wave', loop: true })
  stopAfter(waveLoop, 1500)

  console.log(`\n${padStart(2)}[rainbow · loop]  stopping after 1.5s via handle`)
  const rainbowLoop = await printBanner({
    text: previewText,
    animation: 'rainbow',
    loop: true,
    speed: 4,
  })
  stopAfter(rainbowLoop, 1500)

  console.log(`\n${padStart(2)}[pulse · loop]  stopping after 1.5s via handle`)
  const pulseLoop = await printBanner({ text: previewText, animation: 'pulse', loop: true })
  stopAfter(pulseLoop, 1500)

  console.log('\nDone.')
}

main().catch(err => {
  console.error(err)
  process.exitCode = 1
})
