import './style.css'
import { codeToHtml } from 'shiki'
import { CSVParser, CSVSerializer, CSVTable, parseAsync } from '@useful-libs/csvx'

const csvData = `name,age,city
Alice,30,New York
Bob,25,Los Angeles
Charlie,35,Chicago`

const rows = CSVParser.parse(csvData)
const table = new CSVTable(rows)
const adults = table.filter(row => Number(row.age) >= 30)
const totalAge = table.addition('age')
const asyncRows = await parseAsync(csvData)
const reserialized = CSVSerializer.stringify(adults.toJSON())

const usageSnippet = `import { CSVParser, CSVSerializer, CSVTable } from '@useful-libs/csvx'

const rows = CSVParser.parse(csvText)
const table = new CSVTable(rows)
const adults = table.filter((row) => Number(row.age) >= 30)
const total = table.addition('age')
const out = CSVSerializer.stringify(adults.toJSON())`

const outputJson = JSON.stringify({ adults: adults.toJSON(), totalAge, asyncRows }, null, 2)
const tableHtml = adults.toTable({ caption: 'Adults (age ≥ 30)', tableClass: 'csv-grid' })

const themes = { light: 'github-light', dark: 'github-dark' } as const

const [usageHtml, csvHtml, jsonHtml, outCsvHtml] = await Promise.all([
  codeToHtml(usageSnippet, { lang: 'typescript', themes }),
  codeToHtml(csvData, { lang: 'csv', themes }),
  codeToHtml(outputJson, { lang: 'json', themes }),
  codeToHtml(reserialized, { lang: 'csv', themes }),
])

document.querySelector<HTMLElement>('#snippet-usage')!.innerHTML = usageHtml
document.querySelector<HTMLElement>('#csv-source')!.innerHTML = csvHtml
document.querySelector<HTMLElement>('#json-output')!.innerHTML = jsonHtml
document.querySelector<HTMLElement>('#csv-output')!.innerHTML = outCsvHtml
document.querySelector<HTMLElement>('#table-output')!.innerHTML = tableHtml
document.querySelector<HTMLElement>('#stats')!.textContent =
  `${rows.length} rows parsed · ${adults.toJSON().length} adults · total age ${totalAge}`

console.log({ rows: adults.toJSON(), totalAge, asyncRows, reserialized })
