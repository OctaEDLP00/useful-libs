import './style.css'
import { codeToHtml } from 'shiki'
import { URLManager } from '@useful-libs/uri'

const themes = { light: 'github-light', dark: 'github-dark' } as const

const usageSnippet = /* js */ `import { URLManager } from '@useful-libs/uri'

const url = new URLManager(
  'https://www.example.com:8080/path/to/page?foo=1&count=12&utm_source=newsletter&ref=partner&campaign_id=spring#section',
)
url.getProtocol() // 'https'
url.getParam('foo') // '1'
url.getNumericParam('count') // 12
url.getHash() // '#section'
url.getHash(true) // 'section'
url.addTracking('ref')
url.clearTracking('campaign_id') // removes built-in and custom tracking params
url.isInternal('example.com') // true
url.matchPath('/path/to/:page') // { matches: true, params: { page: 'page' } }
url.normalize({ removeWWW: true })
URLManager.joinPath('api/', '/v1/') // 'api/v1'`

const url = new URLManager(
  'https://www.example.com:8080/path/to/page?foo=1&count=12&utm_source=newsletter&ref=partner&campaign_id=spring#section',
)
const lines: Array<string> = []

lines.push(`URL: ${url}`)
lines.push(`Protocol: ${url.getProtocol()}`)
lines.push(`Hostname: ${url.getHostname()}`)
lines.push(`Port: ${url.getPort()}`)
lines.push(`Path: ${url.getPath()}`)
lines.push(`Hash (with #): ${url.getHash()}`)
lines.push(`Hash (without #): ${url.getHash(true)}`)
lines.push(`Params: ${JSON.stringify(url.getParams())}`)
lines.push(`Specific param 'foo': ${url.getParam('foo')}`)
lines.push(`Numeric param 'count': ${url.getNumericParam('count')}`)
lines.push(`Root domain: ${url.getDomain()}`)
lines.push(`Is internal to example.com: ${url.isInternal('example.com')}`)

url.setParams({ baz: 'new' })
lines.push(`After setParams({ baz: 'new' }): ${url}`)

url.removeParam('baz')
lines.push(`After removeParam('baz'): ${url}`)

url.addTracking('ref')
url.clearTracking('campaign_id')
lines.push(`After clearing built-in and custom tracking params: ${url}`)

lines.push(`Is secure: ${url.isSecure()}`)

url.normalize({ removeWWW: true, lowercase: true, trailingSlash: false })
lines.push(`After normalize: ${url}`)
const matchPath = url.matchPath('/path/to/:page')
lines.push(`Match path '/path/to/:page': ${JSON.stringify(matchPath)}`)
lines.push(`Joined path: ${URLManager.joinPath('api/', '/v1/')}`)

const [usageHtml, outputHtml] = await Promise.all([
  codeToHtml(usageSnippet, { lang: 'typescript', themes }),
  codeToHtml(lines.join('\n'), { lang: 'text', themes }),
])

document.querySelector<HTMLElement>('#snippet-usage')!.innerHTML = usageHtml
document.querySelector<HTMLElement>('#uri-output')!.innerHTML = outputHtml
document.querySelector<HTMLElement>('#stats')!.textContent =
  `${lines.length} inspections · chainable URLManager`

console.log(lines.join('\n'))
