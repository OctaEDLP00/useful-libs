import { createTool } from '../core/command.js'
import type { Chainable, StepBuilder } from '../core/types.js'

export interface GhRepoCreateOptions {
  private?: boolean
  public?: boolean
  description?: string
  clone?: boolean
}

export interface GhPrCreateOptions {
  title?: string
  body?: string
  base?: string
  head?: string
}

export interface GhPrMergeOptions {
  merge?: boolean
  squash?: boolean
  rebase?: boolean
}

export interface GhIssueCreateOptions {
  title: string
  body?: string
}

export interface GhReleaseCreateOptions {
  title?: string
  notes?: string
}

export interface Gh extends Chainable {
  authStatus(): Gh
  repoClone(repo: string, dir?: string): Gh
  repoCreate(name: string, options?: GhRepoCreateOptions): Gh
  repoView(repo?: string): Gh
  prCreate(options?: GhPrCreateOptions): Gh
  prList(options?: Array<string>): Gh
  prMerge(number?: number, options?: GhPrMergeOptions): Gh
  prStatus(): Gh
  issueCreate(options: GhIssueCreateOptions): Gh
  issueList(options?: Array<string>): Gh
  releaseCreate(tag: string, options?: GhReleaseCreateOptions): Gh
}

const spec = {
  authStatus: () => ['auth', 'status'],
  repoClone: (repo: string, dir?: string) =>
    dir ? ['repo', 'clone', repo, dir] : ['repo', 'clone', repo],
  repoCreate: (name: string, options: GhRepoCreateOptions = {}) => [
    'repo',
    'create',
    name,
    ...(options.private ? ['--private'] : []),
    ...(options.public ? ['--public'] : []),
    ...(options.description ? ['--description', options.description] : []),
    ...(options.clone ? ['--clone'] : []),
  ],
  repoView: (repo?: string) => (repo ? ['repo', 'view', repo] : ['repo', 'view']),
  prCreate: (options: GhPrCreateOptions = {}) => [
    'pr',
    'create',
    ...(options.title ? ['--title', options.title] : []),
    ...(options.body ? ['--body', options.body] : []),
    ...(options.base ? ['--base', options.base] : []),
    ...(options.head ? ['--head', options.head] : []),
  ],
  prList: (options: Array<string> = []) => ['pr', 'list', ...options],
  prMerge: (number?: number, options: GhPrMergeOptions = {}) => [
    'pr',
    'merge',
    ...(number !== undefined ? [String(number)] : []),
    ...(options.merge ? ['--merge'] : []),
    ...(options.squash ? ['--squash'] : []),
    ...(options.rebase ? ['--rebase'] : []),
  ],
  prStatus: () => ['pr', 'status'],
  issueCreate: (options: GhIssueCreateOptions) => [
    'issue',
    'create',
    '--title',
    options.title,
    ...(options.body ? ['--body', options.body] : []),
  ],
  issueList: (options: Array<string> = []) => ['issue', 'list', ...options],
  releaseCreate: (tag: string, options: GhReleaseCreateOptions = {}) => [
    'release',
    'create',
    tag,
    ...(options.title ? ['--title', options.title] : []),
    ...(options.notes ? ['--notes', options.notes] : []),
  ],
}

export const Gh: Gh = createTool<Gh>('gh', spec as unknown as Record<string, StepBuilder>)
