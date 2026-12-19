import { createTool } from '../core/command.js'
import type { Chainable, StepBuilder } from '../core/types.js'

export interface GitCommitOptions {
  amend?: boolean
  allowEmpty?: boolean
  noVerify?: boolean
}

export interface GitPushOptions {
  force?: boolean
  forceWithLease?: boolean
  tags?: boolean
  setUpstream?: boolean
}

export interface GitPullOptions {
  rebase?: boolean
}

export interface GitFetchOptions {
  prune?: boolean
  tags?: boolean
}

export interface GitCheckoutOptions {
  /** Create and switch to a new branch (`-b`). */
  create?: boolean
}

export interface GitBranchDeleteOptions {
  force?: boolean
}

export interface GitMergeOptions {
  noFf?: boolean
  noCommit?: boolean
}

export interface GitTagOptions {
  annotate?: boolean
  message?: string
  force?: boolean
}

export interface GitStashOptions {
  includeUntracked?: boolean
}

export interface Git extends Chainable {
  init(dir?: string): Git
  clone(repo: string, dir?: string): Git
  add(...files: Array<string>): Git
  status(...args: Array<string>): Git
  diff(...args: Array<string>): Git
  commit(message: string, options?: GitCommitOptions): Git
  push(remote?: string, branch?: string, options?: GitPushOptions): Git
  pull(remote?: string, branch?: string, options?: GitPullOptions): Git
  fetch(remote?: string, options?: GitFetchOptions): Git
  checkout(branch: string, options?: GitCheckoutOptions): Git
  branch(name?: string): Git
  branchDelete(name: string, options?: GitBranchDeleteOptions): Git
  merge(branch: string, options?: GitMergeOptions): Git
  remote(): Git
  remoteAdd(name: string, url: string): Git
  remoteRemove(name: string): Git
  remoteSetUrl(name: string, url: string): Git
  tag(name?: string, options?: GitTagOptions): Git
  tagList(): Git
  log(...args: Array<string>): Git
  reset(mode?: string, commit?: string): Git
  stashPush(message?: string, options?: GitStashOptions): Git
  stashPop(): Git
  stashList(): Git
}

const spec = {
  init: (dir?: string) => (dir ? ['init', dir] : ['init']),
  clone: (repo: string, dir?: string) => (dir ? ['clone', repo, dir] : ['clone', repo]),
  add: (...files: Array<string>) => ['add', ...files],
  status: (...args: Array<string>) => ['status', ...args],
  diff: (...args: Array<string>) => ['diff', ...args],
  commit: (message: string, options: GitCommitOptions = {}) => [
    'commit',
    '-m',
    message,
    ...(options.amend ? ['--amend'] : []),
    ...(options.allowEmpty ? ['--allow-empty'] : []),
    ...(options.noVerify ? ['--no-verify'] : []),
  ],
  push: (remote?: string, branch?: string, options: GitPushOptions = {}) => [
    'push',
    ...(options.force ? ['--force'] : []),
    ...(options.forceWithLease ? ['--force-with-lease'] : []),
    ...(options.tags ? ['--tags'] : []),
    ...(options.setUpstream ? ['--set-upstream'] : []),
    ...(remote ? [remote] : []),
    ...(branch ? [branch] : []),
  ],
  pull: (remote?: string, branch?: string, options: GitPullOptions = {}) => [
    'pull',
    ...(options.rebase ? ['--rebase'] : []),
    ...(remote ? [remote] : []),
    ...(branch ? [branch] : []),
  ],
  fetch: (remote?: string, options: GitFetchOptions = {}) => [
    'fetch',
    ...(options.prune ? ['--prune'] : []),
    ...(options.tags ? ['--tags'] : []),
    ...(remote ? [remote] : []),
  ],
  checkout: (branch: string, options: GitCheckoutOptions = {}) => [
    'checkout',
    ...(options.create ? ['-b'] : []),
    branch,
  ],
  branch: (name?: string) => (name ? ['branch', name] : ['branch']),
  branchDelete: (name: string, options: GitBranchDeleteOptions = {}) => [
    'branch',
    options.force ? '-D' : '-d',
    name,
  ],
  merge: (branch: string, options: GitMergeOptions = {}) => [
    'merge',
    ...(options.noFf ? ['--no-ff'] : []),
    ...(options.noCommit ? ['--no-commit'] : []),
    branch,
  ],
  remote: () => ['remote'],
  remoteAdd: (name: string, url: string) => ['remote', 'add', name, url],
  remoteRemove: (name: string) => ['remote', 'remove', name],
  remoteSetUrl: (name: string, url: string) => ['remote', 'set-url', name, url],
  tag: (name?: string, options: GitTagOptions = {}) =>
    name ?
      [
        'tag',
        ...(options.annotate ? ['-a'] : []),
        ...(options.message ? ['-m', options.message] : []),
        ...(options.force ? ['--force'] : []),
        name,
      ]
    : ['tag'],
  tagList: () => ['tag', '--list'],
  log: (...args: Array<string>) =>
    args.length > 0 ? ['log', ...args] : ['log', '--oneline', '-n', '20'],
  reset: (mode = '--mixed', commit = 'HEAD') => ['reset', mode, commit],
  stashPush: (message?: string, options: GitStashOptions = {}) => [
    'stash',
    'push',
    ...(message ? ['-m', message] : []),
    ...(options.includeUntracked ? ['--include-untracked'] : []),
  ],
  stashPop: () => ['stash', 'pop'],
  stashList: () => ['stash', 'list'],
}

export const Git: Git = createTool<Git>('git', spec as unknown as Record<string, StepBuilder>)
