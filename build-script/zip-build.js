import { execSync } from 'child_process'
import fs from 'fs'
import path from 'path'

const projectRoot = process.cwd()
const buildDir = path.resolve(projectRoot, 'dist')
const tempDir = path.resolve(projectRoot, 'dist-temp')
const tempAppDir = path.join(tempDir, 'app')

console.log(`\n[zip-build] Starting packaging process for partner-template-app...`)

try {
  // 1. Clean any existing temp directory
  if (fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true, force: true })
  }
  fs.mkdirSync(tempAppDir, { recursive: true })
  
  // 1.5 Automatically copy configuration files (.macle.config.json, app-config.json, project.config.json)
  const configFiles = ['.macle.config.json', 'app-config.json', 'project.config.json']
  const configSources = [
    path.join(projectRoot, 'macle-config'),
    projectRoot
  ]
  
  configFiles.forEach(cfgFile => {
    let foundSrc = null
    for (const srcDir of configSources) {
      const p = path.join(srcDir, cfgFile)
      if (fs.existsSync(p)) {
        foundSrc = p
        break
      }
    }
    
    if (foundSrc) {
      // Ensure buildDir exists
      if (!fs.existsSync(buildDir)) {
        fs.mkdirSync(buildDir, { recursive: true })
      }
      // Copy to build directory
      const buildDest = path.join(buildDir, cfgFile)
      fs.copyFileSync(foundSrc, buildDest)
      console.log(`[zip-build] Automatically copied config file ${cfgFile} to build directory.`)
      
      // Copy to temp app directory for zipping
      const tempDest = path.join(tempAppDir, cfgFile)
      fs.copyFileSync(foundSrc, tempDest)
    }
  })

  // 2. Copy all files from dist/ to dist-temp/app/
  const files = fs.readdirSync(buildDir)
  files.forEach(file => {
    // Avoid copying any pre-existing app.zip, mock bridges, or config files
    if (file === 'app.zip') return
    if (file === 'MM-bridge-mock.js') return
    if (configFiles.includes(file)) return
    
    const src = path.join(buildDir, file)
    const dest = path.join(tempAppDir, file)
    
    if (fs.statSync(src).isDirectory()) {
      fs.cpSync(src, dest, { recursive: true })
    } else {
      fs.copyFileSync(src, dest)
    }
  })
  console.log('[zip-build] Copied build files to temporary app directory.')

  // 3. Zip the temp app/ directory into dist/app.zip
  const zipPath = path.join(buildDir, 'app.zip')
  // Clean old zip if exists
  if (fs.existsSync(zipPath)) {
    fs.unlinkSync(zipPath)
  }

  console.log('[zip-build] Compressing app directory into app.zip...')
  // Run native zip command excluding DS_Store and other metadata
  execSync(`zip -r "${zipPath}" app -x "*.DS_Store" -x "**/._*" -x "*__MACOSX*" -x "*/.DS_Store"`, {
    cwd: tempDir,
    stdio: 'inherit'
  })
  console.log(`[zip-build] Successfully created zip package at: ${zipPath}`)

} catch (err) {
  console.error('[zip-build] Error during packaging:', err)
  process.exit(1)
} finally {
  // 4. Clean up temp folder
  if (fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true, force: true })
    console.log('[zip-build] Cleaned up temporary files.')
  }
}
