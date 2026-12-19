const MIME_TYPES: Record<string, string> = {
  html: 'text/html',
  htm: 'text/html',
  css: 'text/css',
  csv: 'text/csv',
  txt: 'text/plain',
  md: 'text/markdown',
  ics: 'text/calendar',
  yaml: 'text/yaml',
  yml: 'text/yaml',
  js: 'text/javascript',
  mjs: 'text/javascript',
  json: 'application/json',
  jsonld: 'application/ld+json',
  map: 'application/json',
  webmanifest: 'application/manifest+json',
  xml: 'application/xml',
  xhtml: 'application/xhtml+xml',
  pdf: 'application/pdf',
  zip: 'application/zip',
  gz: 'application/gzip',
  tar: 'application/x-tar',
  bz: 'application/x-bzip',
  bz2: 'application/x-bzip2',
  rar: 'application/vnd.rar',
  '7z': 'application/x-7z-compressed',
  jar: 'application/java-archive',
  wasm: 'application/wasm',
  rtf: 'application/rtf',
  sh: 'application/x-sh',
  php: 'application/x-httpd-php',
  epub: 'application/epub+zip',
  ogx: 'application/ogg',
  png: 'image/png',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  gif: 'image/gif',
  bmp: 'image/bmp',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  avif: 'image/avif',
  ico: 'image/vnd.microsoft.icon',
  tif: 'image/tiff',
  tiff: 'image/tiff',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  oga: 'audio/ogg',
  opus: 'audio/ogg',
  wav: 'audio/wav',
  weba: 'audio/webm',
  mid: 'audio/midi',
  midi: 'audio/midi',
  mp4: 'video/mp4',
  mpeg: 'video/mpeg',
  ogv: 'video/ogg',
  webm: 'video/webm',
  mov: 'video/quicktime',
  avi: 'video/x-msvideo',
  ts: 'video/mp2t',
  woff: 'font/woff',
  woff2: 'font/woff2',
  ttf: 'font/ttf',
  otf: 'font/otf',
  eot: 'application/vnd.ms-fontobject',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  odt: 'application/vnd.oasis.opendocument.text',
  ods: 'application/vnd.oasis.opendocument.spreadsheet',
  odp: 'application/vnd.oasis.opendocument.presentation',
  bin: 'application/octet-stream',
  cda: 'application/x-cdf',
  csh: 'application/x-csh',
  azw: 'application/vnd.amazon.ebook',
  abw: 'application/x-abiword',
  arc: 'application/x-freearc',
  vsd: 'application/vnd.visio',
  xul: 'application/vnd.mozilla.xul+xml',
  mpkg: 'application/vnd.apple.installer+xml',
}

/**
 * Looks up the MIME type for a file extension or path.
 *
 * Matching is case-insensitive; directories are ignored and only the
 * part after the last dot counts (`archive.tar.gz` → `gz`).
 *
 * @param path - Extension (`'png'`), filename (`'photo.jpg'`) or full path.
 * @returns The MIME type, or `undefined` when unknown.
 * @example
 * ```ts
 * lookup('photo.JPG') // 'image/jpeg'
 * lookup('/tmp/a/data.pdf') // 'application/pdf'
 * lookup('nope') // undefined
 * ```
 */
export function lookup(path: string): string | undefined {
  const base = path.split(/[\\/]/).pop() ?? ''
  const dot = base.lastIndexOf('.')
  const ext = (dot <= 0 ? base : base.slice(dot + 1)).toLowerCase()
  if (!ext) return undefined
  return MIME_TYPES[ext]
}

/**
 * Returns the preferred extension for a MIME type.
 *
 * Parameters (`'; charset=utf-8'`) are ignored; when several extensions
 * share a type the first (most common) wins.
 *
 * @param mimeType - MIME type, optionally with parameters.
 * @returns The extension without dot, or `undefined` when unknown.
 * @example
 * ```ts
 * extension('text/html; charset=utf-8') // 'html'
 * extension('application/unknown') // undefined
 * ```
 */
export function extension(mimeType: string): string | undefined {
  const clean = mimeType.split(';')[0].trim().toLowerCase()
  for (const [ext, type] of Object.entries(MIME_TYPES)) {
    if (type === clean) return ext
  }
  return undefined
}
