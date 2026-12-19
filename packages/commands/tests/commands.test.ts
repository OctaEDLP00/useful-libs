import { describe, it, expect, vi, afterEach } from 'vitest'
import { CommandError, CommandExecutor, Git, Npm, Pnpm, Yarn, Bun, Docker, Gh } from '../index.js'

const ok = { stdout: 'ok', stderr: '' }

function mockSpawn() {
  return vi.spyOn(CommandExecutor, 'spawn').mockResolvedValue({ ...ok })
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('CommandExecutor.spawn', () => {
  it('resolves with stdout/stderr on exit 0', async () => {
    const result = await CommandExecutor.spawn('node', ['--version'])
    expect(result.stdout).toMatch(/^v\d+/)
    expect(result.stderr).toBe('')
  })

  it('rejects with CommandError carrying code and output', async () => {
    const failure = CommandExecutor.spawn('node', ['-e', 'process.exit(3)'])
    await expect(failure).rejects.toThrow(CommandError)
    await failure.catch((error: unknown) => {
      expect(error).toBeInstanceOf(CommandError)
      expect((error as CommandError).code).toBe(3)
    })
  })

  it('rejects (instead of crashing) when the binary is missing', async () => {
    await expect(CommandExecutor.spawn('__definitely_missing_binary_xyz__')).rejects.toThrow(
      CommandError,
    )
  })
})

describe('chaining', () => {
  it('runs Git.init().remote().commit().push() in order', async () => {
    const spawn = mockSpawn()
    await Git.init().remote().commit('example commit').push()
    expect(spawn.mock.calls).toEqual([
      ['git', ['init']],
      ['git', ['remote']],
      ['git', ['commit', '-m', 'example commit']],
      ['git', ['push']],
    ])
  })

  it('halts the chain on failure and rejects with the same error', async () => {
    const failure = new CommandError('nope', 1, '', 'nope')
    const spawn = vi.spyOn(CommandExecutor, 'spawn').mockRejectedValueOnce(failure)
    const chain = Git.init().commit('x').push()
    await expect(chain).rejects.toBe(failure)
    expect(spawn).toHaveBeenCalledTimes(1)
  })

  it('resolves with the last step result', async () => {
    vi.spyOn(CommandExecutor, 'spawn')
      .mockResolvedValueOnce({ stdout: 'first', stderr: '' })
      .mockResolvedValueOnce({ stdout: 'second', stderr: '' })
    const result = await Git.status().log()
    expect(result.stdout).toBe('second')
  })

  it('supports .catch() without awaiting', async () => {
    vi.spyOn(CommandExecutor, 'spawn').mockRejectedValue(new CommandError('bad', 128))
    const seen: Array<unknown> = []
    await Git.push().catch((error: unknown) => void seen.push(error))
    expect(seen).toHaveLength(1)
  })
})

describe('argv mapping', () => {
  it('inserts -- before npm/pnpm/bun run args', async () => {
    const spawn = mockSpawn()
    await Npm.run('build', ['--watch'])
    await Pnpm.run('build', ['--watch'])
    await Bun.run('build', ['--watch'])
    expect(spawn.mock.calls).toEqual([
      ['npm', ['run', 'build', '--', '--watch']],
      ['pnpm', ['run', 'build', '--', '--watch']],
      ['bun', ['run', 'build', '--', '--watch']],
    ])
  })

  it('omits -- when there are no run args', async () => {
    const spawn = mockSpawn()
    await Npm.run('build')
    expect(spawn.mock.calls).toEqual([['npm', ['run', 'build']]])
  })

  it('splits yarn install from add', async () => {
    const spawn = mockSpawn()
    await Yarn.install(['--frozen-lockfile'])
    await Yarn.add(['left-pad'])
    expect(spawn.mock.calls).toEqual([
      ['yarn', ['install', '--frozen-lockfile']],
      ['yarn', ['add', 'left-pad']],
    ])
  })

  it('maps pnpm dlx and bun x to their binaries', async () => {
    const spawn = mockSpawn()
    await Pnpm.dlx('create-next-app', ['--ts'])
    await Bun.x('create-next-app', ['--ts'])
    expect(spawn.mock.calls).toEqual([
      ['pnpm', ['dlx', 'create-next-app', '--ts']],
      ['bunx', ['create-next-app', '--ts']],
    ])
  })

  it('uses modern docker compose form and build options', async () => {
    const spawn = mockSpawn()
    await Docker.compose('up', ['-d'])
    await Docker.build('.', { tag: 'app:latest', file: 'Dockerfile.prod' })
    expect(spawn.mock.calls).toEqual([
      ['docker', ['compose', 'up', '-d']],
      ['docker', ['build', '-t', 'app:latest', '-f', 'Dockerfile.prod', '.']],
    ])
  })

  it('maps git option flags', async () => {
    const spawn = mockSpawn()
    await Git.commit('fix', { amend: true, noVerify: true })
    await Git.push('origin', 'main', { forceWithLease: true, setUpstream: true })
    await Git.checkout('feat', { create: true })
    await Git.remoteAdd('origin', 'git@github.com:acme/repo.git')
    await Git.tagList()
    await Git.reset()
    expect(spawn.mock.calls).toEqual([
      ['git', ['commit', '-m', 'fix', '--amend', '--no-verify']],
      ['git', ['push', '--force-with-lease', '--set-upstream', 'origin', 'main']],
      ['git', ['checkout', '-b', 'feat']],
      ['git', ['remote', 'add', 'origin', 'git@github.com:acme/repo.git']],
      ['git', ['tag', '--list']],
      ['git', ['reset', '--mixed', 'HEAD']],
    ])
  })

  it('maps gh flags', async () => {
    const spawn = mockSpawn()
    await Gh.repoCreate('demo', { private: true, description: 'hi', clone: true })
    await Gh.prCreate({ title: 'T', base: 'main' })
    await Gh.prMerge(42, { squash: true })
    await Gh.issueCreate({ title: 'Bug' })
    await Gh.releaseCreate('v1.0.0', { title: 'v1' })
    expect(spawn.mock.calls).toEqual([
      ['gh', ['repo', 'create', 'demo', '--private', '--description', 'hi', '--clone']],
      ['gh', ['pr', 'create', '--title', 'T', '--base', 'main']],
      ['gh', ['pr', 'merge', '42', '--squash']],
      ['gh', ['issue', 'create', '--title', 'Bug']],
      ['gh', ['release', 'create', 'v1.0.0', '--title', 'v1']],
    ])
  })

  it('defaults npm/pnpm/bun ci to a locked install', async () => {
    const spawn = mockSpawn()
    await Npm.ci()
    await Pnpm.ci()
    await Bun.ci()
    expect(spawn.mock.calls).toEqual([
      ['npm', ['ci']],
      ['pnpm', ['install', '--frozen-lockfile']],
      ['bun', ['install', '--frozen-lockfile']],
    ])
  })
})
