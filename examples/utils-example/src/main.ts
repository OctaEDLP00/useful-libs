import './style.css'
import { sleep } from '@useful-libs/sleep'
import { memoize } from '@useful-libs/memoize'
import { throttle, debounce } from '@useful-libs/throttle'
import { deepEqual } from '@useful-libs/deep-equal'
import { codeToHtml } from 'shiki'

const themes = { light: 'github-light', dark: 'github-dark' } as const

const usageSnippet = `import { sleep } from '@useful-libs/sleep'
import { memoize } from '@useful-libs/memoize'
import { throttle, debounce } from '@useful-libs/throttle'
import { deepEqual } from '@useful-libs/deep-equal'

await sleep(100)
const double = memoize((n: number) => n * 2)
const onScroll = throttle(() => console.log('scroll'), 100)
const onSearch = debounce(() => console.log('search'), 300)
deepEqual({ a: 1 }, { a: 1 }) // true`

// 1. sleep
const sleepStart = Date.now()
await sleep(10)
const sleptMs = Date.now() - sleepStart
const slept = `await sleep(10) → resolved after ~${sleptMs}ms`

// 2. memoize
let calls = 0
const double = memoize((n: number) => {
  calls++
  return n * 2
})
const memoized = [
  `double(5) → ${await double(5)} (fn calls: ${calls})`,
  `double(5) → ${await double(5)} (fn calls: ${calls})`,
  `double(6) → ${await double(6)} (fn calls: ${calls})`,
].join('\n')

// 3. throttle + debounce
let throttled = 0
const throttledFn = throttle(() => throttled++, 50)
throttledFn()
throttledFn()
throttledFn()
const throttledFirst = throttled
await sleep(60)
throttledFn()
const throttledStr = [
  `3 rapid calls → ran ${throttledFirst}x (at most once per 50ms)`,
  `1 call after 60ms idle → ran ${throttled}x total`,
].join('\n')

let debounced = 0
const debouncedFn = debounce(() => debounced++, 50)
debouncedFn()
debouncedFn()
debouncedFn()
await sleep(80)
const debouncedStr = `3 rapid calls + 80ms idle → ran ${debounced}x (once after inactivity)`

// 4. deep-equal
const compared = [
  `deepEqual({a:1,b:{c:2}}, {b:{c:2},a:1}) → ${deepEqual({ a: 1, b: { c: 2 } }, { b: { c: 2 }, a: 1 })}`,
  `deepEqual([1,2], [1,2]) → ${deepEqual([1, 2], [1, 2])}`,
  `deepEqual(1, '1') → ${deepEqual(1, '1')}`,
].join('\n')

const [usageHtml, sleepHtml, memoizeHtml, throttleHtml, deepEqualHtml] = await Promise.all([
  codeToHtml(usageSnippet, { lang: 'typescript', themes }),
  codeToHtml(slept, { lang: 'text', themes }),
  codeToHtml(memoized, { lang: 'text', themes }),
  codeToHtml([throttledStr, debouncedStr].join('\n'), { lang: 'text', themes }),
  codeToHtml(compared, { lang: 'text', themes }),
])

document.querySelector<HTMLElement>('#snippet-usage')!.innerHTML = usageHtml
document.querySelector<HTMLElement>('#sleep-output')!.innerHTML = sleepHtml
document.querySelector<HTMLElement>('#memoize-output')!.innerHTML = memoizeHtml
document.querySelector<HTMLElement>('#throttle-output')!.innerHTML = throttleHtml
document.querySelector<HTMLElement>('#deep-equal-output')!.innerHTML = deepEqualHtml
document.querySelector<HTMLElement>('#stats')!.textContent =
  '4 libs · sleep, memoize, throttle + debounce, deep-equal'

console.log({ slept, memoized, throttledStr, debouncedStr, compared })
