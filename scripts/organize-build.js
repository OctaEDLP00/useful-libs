import fs from 'fs'
import path from 'path'

const root = process.cwd()
const buildDir = path.join(root, 'build')

if (!fs.existsSync(buildDir)) fs.mkdirSync(buildDir)

fs.readdirSync(path.join(root, 'packages')).forEach(pkg => {
  const distPath = path.join(root, 'packages', pkg, 'dist')
  const outPath = path.join(buildDir, pkg)

  if (fs.existsSync(distPath)) {
    fs.rmSync(outPath, { recursive: true, force: true })
    fs.renameSync(distPath, outPath)
  }
})
