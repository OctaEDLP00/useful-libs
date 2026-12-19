import { describe, it, expect } from 'vitest'
import { CSVParser, CSVSerializer, CSVTable } from '../index.js'

const csv = `name,age,city
Alice,30,New York
Bob,25,Los Angeles`

describe('CSVParser', () => {
  it('should parse CSV text into rows', () => {
    const rows = CSVParser.parse(csv)
    expect(rows).toHaveLength(2)
    expect(rows[0]).toEqual({ name: 'Alice', age: '30', city: 'New York' })
    expect(rows[1]).toEqual({ name: 'Bob', age: '25', city: 'Los Angeles' })
  })

  it('should handle CRLF line endings', () => {
    const rows = CSVParser.parse('a,b\r\n1,2\r\n3,4')
    expect(rows).toHaveLength(2)
  })

  it('should handle empty text', () => {
    expect(CSVParser.parse('')).toEqual([])
    expect(CSVParser.parse('   ')).toEqual([])
  })

  it('should trim values', () => {
    const rows = CSVParser.parse('a,b\n 1 , 2 ')
    expect(rows[0]).toEqual({ a: '1', b: '2' })
  })

  it('should fill missing values with empty string', () => {
    const rows = CSVParser.parse('a,b\n1')
    expect(rows[0]).toEqual({ a: '1', b: '' })
  })

  it('should handle quoted fields containing commas', () => {
    const rows = CSVParser.parse('name,company\nAlice,"Microsoft, Inc."')
    expect(rows[0]).toEqual({ name: 'Alice', company: 'Microsoft, Inc.' })
  })

  it('should handle escaped quotes inside quoted fields', () => {
    const rows = CSVParser.parse('a,b\n1,"said ""hi"""')
    expect(rows[0]).toEqual({ a: '1', b: 'said "hi"' })
  })

  it('should handle quoted fields spanning multiple lines', () => {
    const rows = CSVParser.parse('a,b\n1,"line1\nline2\nline3"')
    expect(rows).toHaveLength(1)
    expect(rows[0]).toEqual({ a: '1', b: 'line1\nline2\nline3' })
  })

  it('should handle quoted headers', () => {
    const rows = CSVParser.parse('"first name",age\nAlice,30')
    expect(rows[0]).toEqual({ 'first name': 'Alice', age: '30' })
  })
})

describe('CSVSerializer', () => {
  it('should stringify rows back to CSV', () => {
    const rows = CSVParser.parse(csv)
    const result = CSVSerializer.stringify(rows)
    expect(result).toBe(csv)
  })

  it('should return empty string for empty rows', () => {
    expect(CSVSerializer.stringify([])).toBe('')
  })
})

describe('CSVTable', () => {
  it('should create from CSV string', () => {
    const table = CSVTable.fromCSV(csv)
    expect(table.toJSON()).toHaveLength(2)
  })

  it('should serialize back to CSV', () => {
    const table = CSVTable.fromCSV(csv)
    expect(table.toCSV()).toBe(csv)
  })

  it('should map rows', () => {
    const table = CSVTable.fromCSV(csv)
    const mapped = table.map(r => ({ ...r, age: String(Number(r.age) + 1) }))
    expect(mapped.toJSON()[0].age).toBe('31')
  })

  it('should filter rows', () => {
    const table = CSVTable.fromCSV(csv)
    const filtered = table.filter(r => r.city === 'New York')
    expect(filtered.toJSON()).toHaveLength(1)
  })

  it('should compute addition', () => {
    const table = CSVTable.fromCSV(csv)
    expect(table.addition('age')).toBe(55)
  })

  it('should compute substraction', () => {
    const table = CSVTable.fromCSV(csv)
    expect(table.substraction('age')).toBe(-55)
  })

  it('should compute multiplication', () => {
    const table = CSVTable.fromCSV(csv)
    expect(table.multiplication('age')).toBe(0) // starts from 0
  })

  it('should compute division', () => {
    const table = CSVTable.fromCSV('val\n100\n2')
    expect(table.division('val')).toBe(0) // starts from 0
  })

  it('should throw on division by zero', () => {
    const table = CSVTable.fromCSV('val\n10\n0')
    expect(() => table.division('val')).toThrow('Division by zero')
  })

  it('should serialize rows to an HTML table', () => {
    const table = CSVTable.fromCSV('name,age\nAlice,30\nBob,25')
    expect(table.toTable()).toBe(
      '<table><thead><tr><th>name</th><th>age</th></tr></thead>' +
        '<tbody><tr><td>Alice</td><td>30</td></tr><tr><td>Bob</td><td>25</td></tr></tbody></table>',
    )
  })

  it('should escape HTML in headers and cells by default', () => {
    const table = CSVTable.fromCSV('a,b\n1,"<script>alert(1)</script>"')
    const html = table.toTable()
    expect(html).toContain('&lt;script&gt;')
    expect(html).not.toContain('<script>')
  })

  it('should support caption, table class and headerless output', () => {
    const table = CSVTable.fromCSV('name,age\nAlice,30')
    expect(table.toTable({ caption: 'Users & admins', tableClass: 'grid' })).toBe(
      '<table class="grid"><caption>Users &amp; admins</caption>' +
        '<thead><tr><th>name</th><th>age</th></tr></thead>' +
        '<tbody><tr><td>Alice</td><td>30</td></tr></tbody></table>',
    )
    expect(table.toTable({ header: false })).toBe(
      '<table><tbody><tr><td>Alice</td><td>30</td></tr></tbody></table>',
    )
  })

  it('should return an empty table when there are no rows', () => {
    expect(new CSVTable([]).toTable()).toBe('<table></table>')
  })
})
