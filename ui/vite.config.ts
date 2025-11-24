import { defineConfig } from 'vite'
import { copyFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'fs'
import { join, resolve } from 'path'

export default defineConfig({
  build: {
    outDir: '../www',
    rollupOptions: {
      plugins: [
        {
          name: 'copy-all-assets',
          writeBundle() {
            console.log('Copying all assets...')
            // Copy all assets from src/pixiboilerplate/assets to ../www/assets
            const assetsDir = resolve('../www/assets')
            mkdirSync(assetsDir, { recursive: true })
            
            const sourceDir = 'src/pixiboilerplate/assets'
            
            if (existsSync(sourceDir)) {
              const files = readdirSync(sourceDir)
              
              files.forEach(file => {
                const sourcePath = join(sourceDir, file)
                const destPath = join(assetsDir, file)
                
                if (statSync(sourcePath).isFile()) {
                  copyFileSync(sourcePath, destPath)
                  console.log(`Copied ${file}`)
                }
              })
            } else {
              console.warn('Assets directory not found at:', sourceDir)
            }
          }
        }
      ]
    }
  }
})
