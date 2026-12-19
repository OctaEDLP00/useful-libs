import './style.css'
import { createKeyboard } from '@useful-libs/keyboard'

interface ShortcutRow {
  combo: string
  description: string
  fired: number
}

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent)
document.querySelector('#mod-key')!.textContent = isMac ? 'Command (⌘)' : 'Ctrl'

const keyboard = createKeyboard()

const rows: Array<ShortcutRow> = [
  { combo: 'Mod+K', description: 'Open command palette', fired: 0 },
  { combo: 'Mod+Shift+P', description: 'Open command palette (shift)', fired: 0 },
  { combo: 'Escape', description: 'Close / cancel', fired: 0 },
  { combo: 'Shift+ArrowUp', description: 'Select previous item', fired: 0 },
  { combo: 'Alt+ArrowUp', description: 'Move line up', fired: 0 },
  { combo: 'F2', description: 'Rename (removable)', fired: 0 },
]

const shortcutsBody = document.querySelector<HTMLTableSectionElement>('#shortcuts')!
const logElement = document.querySelector<HTMLPreElement>('#log')!
const lastKey = document.querySelector<HTMLElement>('#last-key')!
const lines: Array<string> = []
let f2Handler: () => void = () => undefined

function log(message: string) {
  const time = new Date().toLocaleTimeString()
  lines.unshift(`[${time}] ${message}`)
  logElement.textContent = lines.join('\n')
}

function renderRows() {
  shortcutsBody.replaceChildren(
    ...rows.map(row => {
      const tr = document.createElement('tr')
      tr.innerHTML = `<td><code>${row.combo}</code></td><td>${row.description}</td><td>${row.fired}</td>`
      return tr
    }),
  )
}

for (const row of rows) {
  if (row.combo === 'F2') {
    f2Handler = () => {
      row.fired++
      renderRows()
      log('F2 fired — rename')
    }
    keyboard.on(row.combo, f2Handler)
    continue
  }

  keyboard.on(row.combo, () => {
    row.fired++
    renderRows()
    log(`${row.combo} fired — ${row.description}`)
  })
}

document.querySelector('#remove-f2')!.addEventListener('click', () => {
  keyboard.off('F2', f2Handler)
  log('F2 handler removed')
})

document.querySelector('#reset')!.addEventListener('click', () => {
  lines.length = 0
  for (const row of rows) row.fired = 0
  renderRows()
  logElement.textContent = ''
})

document.addEventListener('keydown', event => {
  const modifiers = [
    event.ctrlKey ? 'Ctrl' : '',
    event.metaKey ? 'Meta' : '',
    event.altKey ? 'Alt' : '',
    event.shiftKey ? 'Shift' : '',
  ]
    .filter(Boolean)
    .join(' + ')
  lastKey.textContent = modifiers ? `${modifiers} + ${event.key}` : event.key
})

renderRows()
log('Ready — press any shortcut')
