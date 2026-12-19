import { createTool } from '../core/command.js'
import type { Chainable, StepBuilder } from '../core/types.js'

export interface DockerBuildOptions {
  tag?: string
  file?: string
  args?: Array<string>
}

export interface Docker extends Chainable {
  build(context?: string, options?: DockerBuildOptions): Docker
  run(image: string, options?: Array<string>): Docker
  stop(container: string): Docker
  remove(container: string, options?: Array<string>): Docker
  ps(options?: Array<string>): Docker
  images(options?: Array<string>): Docker
  exec(container: string, command: string, args?: Array<string>): Docker
  logs(container: string, options?: Array<string>): Docker
  pull(image: string): Docker
  push(image: string): Docker
  tag(image: string, newTag: string): Docker
  rmi(image: string, options?: Array<string>): Docker
  inspect(target: string): Docker
  networkCreate(name: string, options?: Array<string>): Docker
  networkRemove(name: string): Docker
  networkList(options?: Array<string>): Docker
  volumeCreate(name: string, options?: Array<string>): Docker
  volumeRemove(name: string): Docker
  volumeList(options?: Array<string>): Docker
  compose(action: string, options?: Array<string>): Docker
  info(): Docker
}

const spec = {
  build: (context = '.', options: DockerBuildOptions = {}) => [
    'build',
    ...(options.tag ? ['-t', options.tag] : []),
    ...(options.file ? ['-f', options.file] : []),
    ...(options.args ?? []),
    context,
  ],
  run: (image: string, options: Array<string> = []) => ['run', ...options, image],
  stop: (container: string) => ['stop', container],
  remove: (container: string, options: Array<string> = []) => ['rm', ...options, container],
  ps: (options: Array<string> = []) => ['ps', ...options],
  images: (options: Array<string> = []) => ['images', ...options],
  exec: (container: string, command: string, args: Array<string> = []) => [
    'exec',
    container,
    command,
    ...args,
  ],
  logs: (container: string, options: Array<string> = []) => ['logs', ...options, container],
  pull: (image: string) => ['pull', image],
  push: (image: string) => ['push', image],
  tag: (image: string, newTag: string) => ['tag', image, newTag],
  rmi: (image: string, options: Array<string> = []) => ['rmi', ...options, image],
  inspect: (target: string) => ['inspect', target],
  networkCreate: (name: string, options: Array<string> = []) => [
    'network',
    'create',
    ...options,
    name,
  ],
  networkRemove: (name: string) => ['network', 'remove', name],
  networkList: (options: Array<string> = []) => ['network', 'list', ...options],
  volumeCreate: (name: string, options: Array<string> = []) => [
    'volume',
    'create',
    ...options,
    name,
  ],
  volumeRemove: (name: string) => ['volume', 'remove', name],
  volumeList: (options: Array<string> = []) => ['volume', 'list', ...options],
  // Modern `docker compose` form (the standalone `docker-compose` binary is EOL).
  compose: (action: string, options: Array<string> = []) => ['compose', action, ...options],
  info: () => ['info'],
}

export const Docker: Docker = createTool<Docker>(
  'docker',
  spec as unknown as Record<string, StepBuilder>,
)
