import { loading, Rl, stylize, type SpinnerStyle } from '@useful-libs/rl'

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

async function runStyle(name: string, style: SpinnerStyle) {
  const spin = loading({ text: `${name} style`, style })
  spin.start()
  await sleep(900)
  spin.succeed()
}

async function main() {
  console.log('\n' + stylize('╔══════════════════════════════╗', 'cyan'))
  console.log(stylize('║   @useful-libs/rl Spinners   ║', 'cyan'))
  console.log(stylize('╚══════════════════════════════╝', 'cyan') + '\n')

  const rl = new Rl()

  await runStyle('npm', 'npm')
  await runStyle('docker', 'docker')
  await runStyle('line', 'line')
  await runStyle('dots', 'dots')
  await runStyle('dots2', 'dots2')
  await runStyle('bar', 'bar')
  await runStyle('bounce', 'bounce')
  await runStyle('clock', 'clock')
  await runStyle('brailleFill', 'brailleFill')

  // Custom frames
  const custom = loading({
    text: 'custom frames',
    frames: ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'],
    color: 'yellow',
  })
  custom.start()
  await sleep(1200)
  custom.succeed()

  // Fail demo
  const failing = loading({ text: 'something failed', style: 'bar' })
  failing.start()
  await sleep(600)
  failing.fail()

  // Using the Rl instance method
  const viaRl = rl.loading({ text: 'via rl.loading()', style: 'dots2' })
  viaRl.start()
  await sleep(900)
  viaRl.succeed()

  // updateText demo
  const updater = loading({ text: 'step 1/3', style: 'npm' })
  updater.start()
  await sleep(500)
  updater.updateText('step 2/3')
  await sleep(500)
  updater.updateText('step 3/3')
  await sleep(500)
  updater.succeed()

  rl.close()
}

main().catch(console.error)
