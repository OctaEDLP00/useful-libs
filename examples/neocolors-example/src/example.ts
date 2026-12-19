import { Neocolors, setColorEnabled } from '@useful-libs/neocolors'

const text = 'Hello from @useful-libs/neocolors'

console.log(`${new Neocolors(text).red()}`)
console.log(`${new Neocolors(text).bold()}`)
console.log(`${new Neocolors(text).green()}`)
console.log(`${new Neocolors(text).underline()}`)
console.log(`${new Neocolors(text).magenta()}`)
console.log(`${new Neocolors(text).dim()}`)
console.log(`${new Neocolors(text).white()}`)
console.log(`${new Neocolors(text).bgRed()}`)

// Chain styles — later colors override earlier ones
console.log(`${new Neocolors(text).bold().bgBlack().white()}`)

console.log()
console.log('Hex colors:')

console.log(`${new Neocolors('Custom hex').hex('#ff6600')}`)
console.log(`${new Neocolors('Hex with bg').hex('#ffffff').hexBg('#333333')}`)

// Toggle
console.log()
setColorEnabled(false)
console.log(`${new Neocolors('No color').red()}`)
setColorEnabled(null)
