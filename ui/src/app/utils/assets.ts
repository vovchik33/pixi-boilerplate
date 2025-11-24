import { Assets, Texture } from 'pixi.js'

/**
 * Centralized asset loading function
 * Tries multiple paths to find assets for compatibility across different environments
 * 
 * @param assetPath - Path to the asset file (e.g., 'button.png', 'background.png')
 * @returns Promise resolving to the loaded asset texture
 * @throws Error if asset cannot be loaded from any path
 */
export async function loadAsset(assetPath: string): Promise<Texture> {
	try {
		// Try the standard assets path first (for built apps)
		return await Assets.load(`./assets/${assetPath}`)
	} catch (e1) {
		try {
			// Fallback to absolute path (for dev server)
			return await Assets.load(`/assets/${assetPath}`)
		} catch (e2) {
			try {
				// Fallback to src path (for development)
				return await Assets.load(`./src/app/assets/${assetPath}`)
			} catch (e3) {
				console.error(`Failed to load asset: ${assetPath}`, e3)
				throw new Error(`Asset not found: ${assetPath}`)
			}
		}
	}
}

/**
 * Load multiple assets at once
 * 
 * @param assetPaths - Array of asset paths to load
 * @returns Promise resolving to an object mapping asset paths to textures
 */
export async function loadAssets(assetPaths: string[]): Promise<Record<string, Texture>> {
	const assets: Record<string, Texture> = {}
	
	await Promise.all(
		assetPaths.map(async (path) => {
			try {
				assets[path] = await loadAsset(path)
			} catch (error) {
				console.error(`Failed to load asset: ${path}`, error)
			}
		})
	)
	
	return assets
}

/**
 * Preload assets with progress callback
 * 
 * @param assetPaths - Array of asset paths to load
 * @param onProgress - Callback function called with progress (0-1)
 * @returns Promise resolving when all assets are loaded
 */
export async function loadAssetsWithProgress(
	assetPaths: string[],
	onProgress?: (progress: number) => void
): Promise<Record<string, Texture>> {
	const assets: Record<string, Texture> = {}
	const total = assetPaths.length
	
	for (let i = 0; i < assetPaths.length; i++) {
		const path = assetPaths[i]
		try {
			assets[path] = await loadAsset(path)
			if (onProgress) {
				onProgress((i + 1) / total)
			}
		} catch (error) {
			console.error(`Failed to load asset: ${path}`, error)
			if (onProgress) {
				onProgress((i + 1) / total)
			}
		}
	}
	
	return assets
}

