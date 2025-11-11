import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const buildDir = path.join(__dirname, '..', 'build')

// Este script organiza los archivos de build si es necesario
// Por ahora solo verifica que la carpeta build exista y contiene las carpetas de los paquetes

const packages = ['dom', 'intl', 'magnifying-glass', 'neocolors', 'vanilla-react-hook']

console.log('📦 Organizando archivos de build...')

try {
  if (!fs.existsSync(buildDir)) {
    fs.mkdirSync(buildDir, { recursive: true })
    console.log(`✅ Directorio ${buildDir} creado`)
  }

  packages.forEach(pkg => {
    const pkgBuildDir = path.join(buildDir, pkg)
    if (fs.existsSync(pkgBuildDir)) {
      console.log(`✅ ${pkg}: archivos construidos en ${pkgBuildDir}`)
    }
  })

  console.log('✨ Build finalizado exitosamente')
} catch (error) {
  console.error(
    '❌ Error organizando build:',
    error instanceof Error ? error.message : 'Unknown error',
  )
  process.exit(1)
}
