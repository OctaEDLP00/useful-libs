import './style.css'
import { createStorage, localStorageAdapter, memoryAdapter } from '@useful-libs/storage'

const output = document.querySelector<HTMLPreElement>('#output')!
const lines: Array<string> = []

function log(message: string, value?: unknown) {
  const suffix = value === undefined ? '' : ` → ${JSON.stringify(value)}`
  lines.unshift(`${message}${suffix}`)
  output.textContent = lines.join('\n')
}

const adapter = memoryAdapter()
const storage = createStorage({ adapter })
const counter = storage.define('counter', { default: 0 })

document.querySelector('#run-core')!.addEventListener('click', async () => {
  await storage.set('theme', 'dark')
  log('set("theme", "dark")')
  log('get("theme")', await storage.get('theme'))
  await storage.remove('theme')
  log('remove("theme")')
  log('get("theme")', await storage.get('theme'))
})

document.querySelector('#increment')!.addEventListener('click', async () => {
  const value = await counter.update(current => current + 1)
  log('counter.update(n + 1)', value)
})

document.querySelector('#migrate')!.addEventListener('click', async () => {
  const v1 = createStorage({ adapter, version: 1 })
  await v1.set('profile', { name: 'Ada', plan: 'free' })
  log('v1.set("profile", { name, plan: "free" })')

  const v2 = createStorage({
    adapter,
    version: 2,
    migrations: {
      2: data => ({ ...(data as { name: string }), plan: 'pro', migrated: true }),
    },
  })
  log('v2.get("profile")', await v2.get('profile'))
  log('legacy key read through v2', await v2.get('profile'))
})

document.querySelector('#local-storage')!.addEventListener('click', async () => {
  try {
    const persistent = createStorage({ adapter: localStorageAdapter() })
    await persistent.set('demo', { savedAt: new Date().toISOString() })
    log('localStorage.set("demo")')
    log('localStorage.get("demo")', await persistent.get('demo'))
  } catch (error) {
    log(`localStorage unavailable — ${(error as Error).message}`)
  }
})

document.querySelector('#clear-log')!.addEventListener('click', () => {
  lines.length = 0
  output.textContent = ''
})

log('Ready — memory adapter is isolated per page load')
