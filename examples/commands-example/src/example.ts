import { CommandExecutor, CommandError, Git, createTool } from '@useful-libs/commands'

console.log('╔══════════════════════════════════════════════╗')
console.log('║   @useful-libs/commands - chained commands    ║')
console.log('╚══════════════════════════════════════════════╝\n')

console.log('— CommandExecutor.spawn —')
const nodeVersion = await CommandExecutor.spawn('node', ['--version'])
console.log('  node --version                  =>', nodeVersion.stdout.trim())

console.log('\n— Built-in tools —')
const status = await Git.status('--short')
const changed = status.stdout.trim() ? status.stdout.trim().split('\n').length : 0
console.log(
  '  Git.status("--short")           =>',
  changed === 0 ? 'clean worktree' : `${changed} changed entries`,
)

console.log('\n— Custom tool —')
interface NodeTool extends PromiseLike<{ stdout: string; stderr: string }> {
  version(): NodeTool
  eval(code: string): NodeTool
}

const node = createTool<NodeTool>('node', {
  version: () => ['--version'],
  eval: (...args: Array<unknown>) => ['-e', String(args[0])],
})

const evaluated = await node.eval('console.log(6 * 7)')
console.log('  node.eval("6 * 7")              =>', evaluated.stdout.trim())
console.log('  node.version()                  =>', (await node.version()).stdout.trim())

console.log('\n— Handled failure —')
try {
  await CommandExecutor.spawn('node', ['-e', 'process.exit(3)'])
} catch (error) {
  if (error instanceof CommandError) {
    console.log('  exit code                       =>', error.code)
  }
}
