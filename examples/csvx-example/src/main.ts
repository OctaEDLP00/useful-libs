import './style.css'
import {
  CSVParser,
  CSVTable,
} from '@useful-libs/csvx'
import hljs from 'highlight.js/lib/core';
import json from 'highlight.js/lib/languages/json';

hljs.registerLanguage('json', json);

const csvData = `name,age,city
Alice,30,New York
Bob,25,Los Angeles
Charlie,35,Chicago`
const rows = CSVParser.parse(csvData)
const table = new CSVTable(rows)

const code = document.querySelector<HTMLPreElement>('#app pre code')

const highlightedCode = hljs.highlight(
  JSON.stringify(table.toJSON(), null, 2),
  { language: 'json' }
).value

console.log(highlightedCode)

code!.innerHTML = highlightedCode
