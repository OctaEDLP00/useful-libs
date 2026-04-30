import type { CSVRow } from './types.d.js'
import { CSVParser } from './CSVParser.js'
import { CSVSerializer } from './CSVSerializer.js'

export class CSVTable<T extends CSVRow = CSVRow> {
  private rows: T[]

  constructor(rows: T[]) {
    this.rows = rows
  }

  /**
   *
   * @param text
   * @returns
   */
  static fromCSV<T extends CSVRow = CSVRow>(text: string): CSVTable<T> {
    return new CSVTable(CSVParser.parse(text) as T[])
  }

  /**
   *
   * @returns
   */
  toCSV(): string {
    return CSVSerializer.stringify(this.rows)
  }

  /**
   * @template T
   * @returns {T[]}
   */
  toJSON(): T[] {
    return this.rows
  }

  /**
   * @param fn
   * @returns {CSVTable<T>}
   */
  map(fn: (row: T) => T): CSVTable<T> {
    return new CSVTable(this.rows.map(fn))
  }

  /**
   * @param fn
   * @return {CSVTable<T>}
   */
  filter(fn: (row: T) => boolean): CSVTable<T> {
    return new CSVTable(this.rows.filter(fn))
  }

  /**
   * @template T
   * @param {keyof T} field
   * @returns {number}
   */
  addition(field: keyof T): number {
    return this.rows.reduce((acc, r) => acc + Number(r[field] ?? 0), 0)
  }

  /**
   * @template T
   * @param {keyof T} field
   * @returns {number}
   */
  substraction(field: keyof T): number {
    return this.rows.reduce((acc, r) => acc - Number(r[field] ?? 0), 0)
  }

  /**
   * @template T
   * @param {keyof T} field
   * @returns {number}
   */
  multiplication(field: keyof T): number {
    return this.rows.reduce((acc, r) => acc * Number(r[field] ?? 0), 0)
  }

  /**
   * @template T
   * @param {keyof T} field
   * @returns {number}
   */
  division(field: keyof T): number {
    return this.rows.reduce((acc, r) => {
      const value = Number(r[field] ?? 0)
      if (value === 0) {
        throw new Error(`Division by zero for field: ${String(field)}`)
      }
      return acc / value
    }, 0)
  }



}
