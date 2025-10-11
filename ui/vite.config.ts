import { defineConfig } from 'vite'
import { copyFileSync, mkdirSync } from 'fs'
import { join } from 'path'

export default defineConfig({
  build: {
    outDir: 'dist',
    rollupOptions: {
      plugins: [
        {
          name: 'copy-assets',
          generateBundle() {
            // Copy background images to dist/assets
            const assetsDir = 'dist/assets'
            mkdirSync(assetsDir, { recursive: true })
            
            copyFileSync(
              'src/fifteen-puzzle/assets/background-vertical.png',
              join(assetsDir, 'background-vertical.png')
            )
            
            copyFileSync(
              'src/fifteen-puzzle/assets/background-horizontal.png',
              join(assetsDir, 'background-horizontal.png')
            )
          }
        }
      ]
    }
  }
})
