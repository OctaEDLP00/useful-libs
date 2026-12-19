import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { parseAsync } from '../index.js'
import { NodeStreamCSVReader } from '../node.js'
import type { CSVRow } from '../src/core/types.js'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const csv = `name,age,city
Alice,30,New York
Bob,25,Los Angeles
Charlie,35,Chicago`

describe('parseAsync', () => {
  it('parses CSV text into rows', async () => {
    const rows = await parseAsync(csv)
    expect(rows).toHaveLength(3)
    expect(rows[0]).toEqual({ name: 'Alice', age: '30', city: 'New York' })
    expect(rows[1]).toEqual({ name: 'Bob', age: '25', city: 'Los Angeles' })
    expect(rows[2]).toEqual({ name: 'Charlie', age: '35', city: 'Chicago' })
  })

  it('handles empty text', async () => {
    expect(await parseAsync('')).toEqual([])
    expect(await parseAsync('   ')).toEqual([])
  })

  it('respects skipEmpty option', async () => {
    const text = 'a,b\n\n1,2\n\n3,4'
    expect(await parseAsync(text)).toHaveLength(2)
    expect(await parseAsync(text, { skipEmpty: false })).toHaveLength(4)
  })

  it('supports custom delimiter', async () => {
    const rows = await parseAsync('a;b\n1;2', { delimiter: ';' })
    expect(rows).toEqual([{ a: '1', b: '2' }])
  })

  it('respects trim option', async () => {
    const rows = await parseAsync('a,b\n 1 , 2 ', { trim: false })
    expect(rows[0]).toEqual({ a: ' 1 ', b: ' 2 ' })
  })
})

describe('NodeStreamCSVReader', () => {
  let tmpFile: string

  beforeEach(async () => {
    const dir = await import('node:fs/promises').then(fs => fs.mkdtemp(join(tmpdir(), 'csvx-')))
    tmpFile = join(dir, 'test.csv')
  })

  afterEach(async () => {
    const fs = await import('node:fs/promises')
    try {
      await fs.unlink(tmpFile)
    } catch {
      // temp file may already be gone
    }
  })

  it('reads rows via async iterable', async () => {
    const fs = await import('node:fs/promises')
    await fs.writeFile(tmpFile, csv)

    const rows: Array<CSVRow> = []
    for await (const row of NodeStreamCSVReader.read(tmpFile)) {
      rows.push(row)
    }
    expect(rows).toHaveLength(3)
    expect(rows[0].name).toBe('Alice')
  })

  it('readAll returns all rows at once', async () => {
    const fs = await import('node:fs/promises')
    await fs.writeFile(tmpFile, csv)

    const rows = await NodeStreamCSVReader.readAll(tmpFile)
    expect(rows).toHaveLength(3)
    expect(rows[2].name).toBe('Charlie')
  })

  it('handles single-line file (headers only)', async () => {
    const fs = await import('node:fs/promises')
    await fs.writeFile(tmpFile, 'a,b,c\n')

    const rows = await NodeStreamCSVReader.readAll(tmpFile)
    expect(rows).toHaveLength(0)
  })
})
