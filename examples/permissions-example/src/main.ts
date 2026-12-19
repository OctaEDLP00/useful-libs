import './style.css'
import { isSecureContext, permissions } from '@useful-libs/permissions'
import type { PermissionQueryResult } from '@useful-libs/permissions'

const PERMISSIONS = [
  'geolocation',
  'notifications',
  'camera',
  'microphone',
  'clipboard-read',
  'clipboard-write',
  'midi',
  'push',
  'persistent-storage',
  'wake-lock',
]

const tableBody = document.querySelector<HTMLTableSectionElement>('#permissions')!
const logElement = document.querySelector<HTMLPreElement>('#log')!
const secureContextElement = document.querySelector<HTMLElement>('#secure-context')!
const quirksElement = document.querySelector<HTMLElement>('#quirks')!

const lines: Array<string> = []

function log(message: string) {
  const time = new Date().toLocaleTimeString()
  lines.unshift(`[${time}] ${message}`)
  logElement.textContent = lines.join('\n')
}

function stateCell(result: PermissionQueryResult): string {
  const reason = result.supported ? '' : result.reason
  return `<span class="state-${result.state}">${result.state}</span>${reason ? ` (${reason})` : ''}`
}

function renderRow(name: string, result: PermissionQueryResult) {
  const capability = permissions.capability(name)
  const tr = document.createElement('tr')
  tr.innerHTML = `<td><code>${name}</code></td><td>${capability.supported ? 'yes' : 'no'}</td><td>${stateCell(result)}</td><td>${capability.reason ?? ''}</td>`
  tableBody.append(tr)
}

async function refresh() {
  tableBody.replaceChildren()
  for (const name of PERMISSIONS) {
    try {
      const result = await permissions.query(name)
      renderRow(name, result)
    } catch (error) {
      const tr = document.createElement('tr')
      tr.innerHTML = `<td><code>${name}</code></td><td>?</td><td class="state-denied">error</td><td>${(error as Error).message}</td>`
      tableBody.append(tr)
      log(`${name}: query failed — ${(error as Error).message}`)
    }
  }
  log('Refreshed permission states')
}

secureContextElement.textContent = String(isSecureContext())
quirksElement.textContent = `${permissions.names().length} adapters registered`

document.querySelector('#refresh')!.addEventListener('click', () => {
  void refresh()
})

document.querySelector('#request-notifications')!.addEventListener('click', async () => {
  try {
    const result = await permissions.request('notifications')
    log(`notifications: ${result.state}${result.supported ? '' : ' (unsupported)'}`)
    void refresh()
  } catch (error) {
    log(`notifications request failed — ${(error as Error).message}`)
  }
})

let unwatch: (() => void) | undefined
document.querySelector('#watch-geolocation')!.addEventListener('click', async () => {
  if (unwatch) {
    unwatch()
    unwatch = undefined
    log('Stopped watching geolocation')
    return
  }

  try {
    unwatch = await permissions.watch('geolocation', next => {
      log(`geolocation changed → ${next.state}`)
      void refresh()
    })
    log('Watching geolocation changes')
  } catch (error) {
    log(`watch failed — ${(error as Error).message}`)
  }
})

void refresh()
