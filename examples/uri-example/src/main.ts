import './style.css'
import { codeToHtml } from 'shiki'
import { URLManager } from '@useful-libs/uri'

const themes = { light: 'github-light', dark: 'github-dark' } as const

const usageSnippet = /* js */`import { URLManager } from '@useful-libs/uri'

const url = new URLManager('https://www.example.com:8080/path?foo=1#section')
url.getProtocol() // 'https:'
url.getParam('foo') // '1'
url.getParams() // '{ foo: 1 }'
url.setParams({ baz: 'new' })
url.removeParam('baz')
url.isSecure() // true
url.normalize({ removeWWW: true })`

const url = new URLManager('https://www.example.com:8080/path/to/page?foo=1&bar=hello#section')
const lines: Array<string> = []

lines.push(`URL: ${url}`)
lines.push(`Protocol: ${url.getProtocol()}`)
lines.push(`Hostname: ${url.getHostname()}`)
lines.push(`Port: ${url.getPort()}`)
lines.push(`Path: ${url.getPath()}`)
lines.push(`Hash: ${url.getHash()}`)
lines.push(`Params: ${JSON.stringify(url.getParams())}`)
lines.push(`Specific param 'foo': ${url.getParam('foo')}`)

url.setParams({ baz: 'new' })
lines.push(`After setParam({ baz: 'new' }): ${url}`)

url.removeParam('baz')
lines.push(`After removeParam('bar'): ${url}`)

lines.push(`Is secure: ${url.isSecure()}`)

url.normalize({ removeWWW: true, lowercase: true, trailingSlash: false })
lines.push(`After normalize: ${url}`)

lines.push(`Match path '/path/to/page': ${url.matchPath('/path/to/page')}`)

const [usageHtml, outputHtml] = await Promise.all([
  codeToHtml(usageSnippet, { lang: 'typescript', themes }),
  codeToHtml(lines.join('\n'), { lang: 'text', themes }),
])

document.querySelector<HTMLElement>('#snippet-usage')!.innerHTML = usageHtml
document.querySelector<HTMLElement>('#uri-output')!.innerHTML = outputHtml
document.querySelector<HTMLElement>('#stats')!.textContent =
  `${lines.length} inspections · chainable URLManager`

console.log(lines.join('\n'))
