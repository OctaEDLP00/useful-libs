# PLAN: Port de ideas del CLI autoskills → @useful-libs/rl

Fuente: `.trash/autoskills/packages/autoskills/{ui,main,colors}.ts`

## Fase 1 — Interacción (`src/rl.ts`, `src/types.ts`)

- [x] **1.1 Guard `settled`**: cortar el bucle `for (const key of keys)` tras
  resolve/reject en multiselect/menú (hoy un `\r` + teclas extra en el mismo
  chunk siguen procesándose). Silenciar `runOnKeypress` post-settle.
- [x] **1.2 Hide cursor**: `\x1b[?25l` al iniciar `interactiveMultiselect`,
  `interactiveMenu` y `password`; `\x1b[?25h` en todos los paths de salida
  (confirm, cancel, SIGINT). Exportar `HIDE_CURSOR`/`SHOW_CURSOR`.
- [x] **1.3 Wrap-around + vim keys**: `wrap?: boolean` (default `true`) en
  `MultiselectConfig` y nueva `MenuConfig` (2º parámetro opcional de `menu()`).
  Cursor cíclico `(cursor ± 1 + n) % n`; con `wrap: false`, clamp actual.
  `j`/`k` como alias de ↓/↑ siempre activos.
- [x] **1.4 Shortcuts personalizados**:
  ```ts
  interface MultiselectShortcut {
    key: string      // 'n', 'i'...
    label: string    // 'new'
    fn: (options: MultiselectOption[]) => boolean[]
  }
  // MultiselectConfig.shortcuts?: MultiselectShortcut[]
  ```
  Orden de matching: enter/ctrl-c/space/a → shortcuts usuario → j/k/flechas.
  `fn` define el array `checked` completo; opciones `disabled` forzadas a
  `false`. Hint line dinámica:
  `↑/↓ move · space toggle · a all · [n] new · enter confirm (x/y)`.
- [x] **1.5 Separador entre grupos**: línea en blanco al cambiar `opt.group`
  (no antes del primero).

## Fase 2 — Subpaquete `src/utils/`

```
src/utils/
  ansi.ts     → HIDE_CURSOR, SHOW_CURSOR, stripAnsi*, visiblePad,
                truncateVisible, wrapText
  format.ts   → formatTime(ms), summarizeError(stderr, output?)
  table.ts    → table({ headers, rows, width? })
  columns.ts  → columnsList(items, { cols=3, gap=3 })
  index.ts    → re-exports
```
\* `stripAnsi` y `visualLines` se mueven aquí desde `rl.ts`; `visualLines`
queda interno (no exportado).

- `summarizeError`: filtra ruido npm (`^npm warn/notice/http`,
  `added N packages`, `up to date`, vacías…), primera línea útil truncada
  a 80 chars.
- `table`: alineación con `visiblePad`, celdas truncadas, filas envueltas
  con `wrapText`, ancho `stdout.columns || 100`.

## Fase 3 — Banner (`src/banner.ts`)

- [x] `printBanner({ lines, subtitle?, animate? })`: onda de grises
  (~28ms/frame), fallback estático si `!isTTY` o `NO_COLOR`, cursor
  oculto durante la animación. Función suelta (como `loading`).

## Fase 4 — Integración

- [x] `types.ts`: `MultiselectShortcut`, `MultiselectConfig.wrap/shortcuts`,
  `MenuConfig`, tipos de tabla/columns/banner.
- [x] `index.ts`: exportar `./src/utils/index.js` y `./src/banner.js`.
- [x] **Tests** (fake-stdin, ~14 nuevos): settled guard, wrap true/false,
  j/k, shortcuts (fn + disabled + hint line + prioridad), separador grupos,
  hide/show cursor, formatTime, visiblePad/truncateVisible/wrapText con ANSI,
  summarizeError, table, columnsList, banner estático.
- [x] **README**: ampliar "Multiselect" (shortcuts/wrap/j/k/grupos), añadir
  "Text & display utilities" y "Banner".
- [x] **Ejemplos** (`examples/rl-example`):
  - `example-basic.ts`: sección multiselect con grupos + shortcuts.
  - Nuevo `example-display.ts` + script `example:display` (ejecutable vía
    `serve-example.sh rl-example display`).
  - `autoskills-cli.ts`: caja ╔══ → `printBanner`.
- [x] **Verificación**: vitest --run, tsc --noEmit (rl + rl-example),
  flujo PTY real (autoskills + example-display).
