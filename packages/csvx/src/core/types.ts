/** A single CSV row: header names mapped to string cell values. */
export type CSVRow = Record<string, string>

/** Options for {@link CSVTable.toTable}. */
export interface ToTableOptions {
  /** Caption rendered as `<caption>`. */
  caption?: string
  /** CSS class for the `<table>` element. */
  tableClass?: string
  /** Render headers as `<thead>`. @default true */
  header?: boolean
  /** Escape HTML in headers and cells. @default true */
  escape?: boolean
}
