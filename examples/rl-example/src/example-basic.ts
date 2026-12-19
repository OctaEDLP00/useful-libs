import { Rl, stylize, questionMark, prefix } from '@useful-libs/rl'

async function main() {
  const rl = new Rl()

  // ---------------------------------------------------------------------------
  // Hook demo: log every prompt and answer
  // ---------------------------------------------------------------------------
  rl.use({
    name: 'logger',
    onBeforeQuestion(prompt: string) {
      console.log(prefix('HOOK', 'gray'), `Prompt: ${prompt.trim()}`)
    },
    onAfterAnswer(answer: string) {
      console.log(prefix('HOOK', 'gray'), `Answer: "${answer}"`)
    },
  })

  console.log('\n' + stylize('╔══════════════════════════════╗', 'cyan'))
  console.log(stylize('║   @useful-libs/rl  Demo      ║', 'cyan'))
  console.log(stylize('╚══════════════════════════════╝', 'cyan') + '\n')

  // ---------------------------------------------------------------------------
  // 1. Basic ask with validation
  // ---------------------------------------------------------------------------
  const name = await rl.ask(questionMark('What is your name?'), {
    default: 'Anonymous',
    validate: (v: string) => v.length >= 2 || 'Name must be at least 2 characters',
  })
  console.log(stylize(`\nHi, ${name}! 👋\n`, 'green'))

  // ---------------------------------------------------------------------------
  // 2. Confirm
  // ---------------------------------------------------------------------------
  const likesLibs = await rl.confirm(stylize('Do you like useful libraries?', 'bold'), {
    default: true,
  })
  console.log(
    likesLibs ? stylize(' Glad to hear that!\n', 'green') : stylize(' Oh, really?\n', 'yellow'),
  )

  // ---------------------------------------------------------------------------
  // 3. Interactive menu
  // ---------------------------------------------------------------------------
  const language = await rl.menu(stylize('Choose your favorite language:', 'bold'), [
    { label: 'TypeScript', value: 'ts', description: 'Type-safe JavaScript' },
    { label: 'Python', value: 'py', description: 'Readable and versatile' },
    { label: 'Rust', value: 'rs', description: 'Systems programming' },
    { label: 'Go', value: 'go', description: 'Simple and fast' },
  ])
  console.log(stylize(`\nGreat choice! ${language} it is.\n`, 'cyan'))

  // ---------------------------------------------------------------------------
  // 4. Password
  // ---------------------------------------------------------------------------
  const secret = await rl.password(questionMark('Enter a secret password:'))
  console.log(stylize(`Password received (${secret.length} chars).\n`, 'gray'))

  // ---------------------------------------------------------------------------
  // 5. Ask with styled prompt and filter
  // ---------------------------------------------------------------------------
  const email = await rl.ask(stylize('Email address', 'cyan'), {
    filter: (v: string) => v.trim().toLowerCase(),
    validate: (v: string) => /^\S+@\S+\.\S+$/.test(v) || 'Enter a valid email address',
  })
  console.log(stylize(`Registered: ${email}\n`, 'green'))

  // ---------------------------------------------------------------------------
  // 6. Multiselect with groups and custom shortcuts
  // ---------------------------------------------------------------------------
  const stack = await rl.multiselect(
    stylize('Pick your frontend stack:', 'bold'),
    [
      { label: 'React', value: 'react', group: 'Frameworks' },
      { label: 'Vue', value: 'vue', group: 'Frameworks' },
      { label: 'Svelte', value: 'svelte', group: 'Frameworks' },
      { label: 'Vite', value: 'vite', group: 'Tooling' },
      { label: 'esbuild', value: 'esbuild', group: 'Tooling' },
    ],
    {
      shortcuts: [
        { key: 'n', label: 'none', fn: opts => opts.map(() => false) },
        { key: 'f', label: 'frameworks only', fn: opts => opts.map(o => o.group === 'Frameworks') },
      ],
    },
  )
  console.log(
    stylize(`Stack: ${stack.length > 0 ? stack.join(', ') : '(nothing selected)'}\n`, 'green'),
  )

  // ---------------------------------------------------------------------------
  // 7. Demonstrate color utilities directly
  // ---------------------------------------------------------------------------
  console.log(
    prefix('COLOR', 'magenta'),
    stylize('You can', 'cyan'),
    stylize('style', 'yellow', 'bold'),
    stylize('your prompts!', 'green'),
  )

  // ---------------------------------------------------------------------------
  // Done
  // ---------------------------------------------------------------------------
  console.log(stylize('\nThanks for trying @useful-libs/rl! 🎉\n', 'cyan'))

  rl.close()
}

main().catch(console.error)
