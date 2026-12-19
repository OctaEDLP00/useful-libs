import {
  contrastRatio,
  hexToRgb,
  hslToRgb,
  luminance,
  rgbToHex,
  rgbToHsl,
} from '@useful-libs/color'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/color - color math         ║')
console.log('╚══════════════════════════════════════════╝\n')

const swatch = (hex: string) => {
  const { r, g, b } = hexToRgb(hex)
  return `\x1b[48;2;${r};${g};${b}m      \x1b[0m`
}

console.log('— Conversions —')
for (const hex of ['#ff0000', '#3b82f6', '#22c55e', '#f59e0b']) {
  const rgb = hexToRgb(hex)
  const hsl = rgbToHsl(rgb)
  console.log(
    `  ${swatch(hex)} ${hex} => rgb(${rgb.r}, ${rgb.g}, ${rgb.b}) => hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
  )
}

console.log('\n— Round-trips —')
const rgb = hexToRgb('#8b5cf6')
console.log('  hexToRgb("#8b5cf6")             =>', rgb)
console.log('  rgbToHex(rgb)                   =>', rgbToHex(rgb))
console.log('  rgbToHsl(rgb)                   =>', rgbToHsl(rgb))
console.log('  hslToRgb(rgbToHsl(rgb))         =>', hslToRgb(rgbToHsl(rgb)))

console.log('\n— Luminance & contrast (WCAG) —')
const pairs: Array<[string, string]> = [
  ['#000000', '#ffffff'],
  ['#1e293b', '#f8fafc'],
  ['#3b82f6', '#ffffff'],
  ['#94a3b8', '#ffffff'],
]
for (const [fg, bg] of pairs) {
  const ratio = contrastRatio(hexToRgb(fg), hexToRgb(bg))
  const verdict =
    ratio >= 4.5 ? 'AA normal'
    : ratio >= 3 ? 'AA large only'
    : 'fails AA'
  console.log(
    `  ${swatch(fg)} on ${swatch(bg)} ${fg} / ${bg} => ${ratio.toFixed(2)}:1 (${verdict})`,
  )
}

console.log('\n  luminance("#ffffff")          =>', luminance(hexToRgb('#ffffff')))
console.log('  luminance("#000000")          =>', luminance(hexToRgb('#000000')))
