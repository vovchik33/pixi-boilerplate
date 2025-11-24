import { Application, Sprite, Assets, Graphics, Texture } from 'pixi.js'
import { IntroScreen } from './screens/intro'
import { ResultsScreen } from './screens/results'
import { GameStorage } from './storage/game-storage'
import { GameManager } from './screens/main'

// Centralized asset loading function
async function loadAsset(assetPath: string): Promise<Texture> {
	try {
		// Try the standard assets path first
		return await Assets.load(`./assets/${assetPath}`)
	} catch (e1) {
		try {
			// Fallback to full path
			return await Assets.load(`./src/pixiboilerplate/assets/${assetPath}`)
		} catch (e2) {
			try {
				// Fallback to absolute path
				return await Assets.load(`/assets/${assetPath}`)
			} catch (e3) {
				console.error(`Failed to load asset: ${assetPath}`, e3)
				throw e3
			}
		}
	}
}

class GlobalBackgroundManager {
	private app: Application
	private background: Sprite | null = null
	private lastOrientation: boolean = false
	private lastWidth: number = 0
	private lastHeight: number = 0

	constructor(app: Application) {
		this.app = app
	}

	async initialize(): Promise<void> {
		await this.loadBackground()
	}

	async checkAndUpdateBackground(): Promise<void> {
		const currentWidth = this.app.renderer.width
		const currentHeight = this.app.renderer.height
		const currentOrientation = currentWidth > currentHeight
		
		const sizeChanged = currentWidth !== this.lastWidth || currentHeight !== this.lastHeight
		const orientationChanged = currentOrientation !== this.lastOrientation
		
		if (orientationChanged) {
			console.log('Global background: orientation changed, reloading background...')
			this.lastWidth = currentWidth
			this.lastHeight = currentHeight
			this.lastOrientation = currentOrientation
			
			// Remove old background
			if (this.background && this.background.parent) {
				this.background.parent.removeChild(this.background)
			}
			this.background = null
			
			// Load new background
			await this.loadBackground()
		} else if (sizeChanged) {
			console.log('Global background: size changed, rescaling background...')
			this.lastWidth = currentWidth
			this.lastHeight = currentHeight
			
			// Just rescale the existing background
			this.scaleBackground()
		}
	}

	private async loadBackground(): Promise<void> {
		try {
			console.log('Loading global background image...')
			
			// Determine if screen is in landscape orientation
			const isLandscape = this.app.renderer.width > this.app.renderer.height
			const backgroundFile = isLandscape ? 'background-horizontal.png' : 'background-vertical.png'
			console.log(`Global background orientation: ${isLandscape ? 'landscape' : 'portrait'}, using ${backgroundFile}`)
			
			// Load the appropriate background image using centralized function
			const texture = await loadAsset(backgroundFile)
			this.background = new Sprite(texture)
			
			console.log('Global background image loaded:', texture.width, 'x', texture.height)
			
			// Add background as the first child (behind everything)
			this.app.stage.addChildAt(this.background, 0)
			
			// Scale background to fit the screen
			this.scaleBackground()
			
			console.log('Global background sprite created and positioned')
		} catch (error) {
			console.error('Failed to load global background image:', error)
			
			// Fallback to a simple colored background
			console.log('Creating fallback global background...')
			const graphics = new Graphics()
			graphics.rect(0, 0, this.app.renderer.width, this.app.renderer.height)
			graphics.fill({ color: 0x2c3e50 }) // Dark blue-gray background
			const fallbackTexture = this.app.renderer.generateTexture(graphics)
			graphics.destroy()
			
			this.background = new Sprite(fallbackTexture)
			this.app.stage.addChildAt(this.background, 0)
			this.scaleBackground()
		}
	}

	private scaleBackground(): void {
		if (!this.background) {
			console.log('No global background to scale')
			return
		}
		
		const screenWidth = this.app.renderer.width
		const screenHeight = this.app.renderer.height
		const imageWidth = this.background.texture.width
		const imageHeight = this.background.texture.height
		
		console.log(`Scaling global background: screen ${screenWidth}x${screenHeight}, image ${imageWidth}x${imageHeight}`)
		
		// Calculate scale to cover the entire screen while maintaining aspect ratio
		const scaleX = screenWidth / imageWidth
		const scaleY = screenHeight / imageHeight
		const scale = Math.max(scaleX, scaleY)
		
		console.log(`Global background scale: ${scale} (scaleX: ${scaleX}, scaleY: ${scaleY})`)
		
		this.background.scale.set(scale)
		
		// Center the background
		this.background.anchor.set(0.5)
		this.background.position.set(screenWidth / 2, screenHeight / 2)
		
		console.log(`Global background positioned at: ${screenWidth / 2}, ${screenHeight / 2}`)
	}
}

export async function bootstrap(): Promise<void> {
	const app = new Application()
	await app.init({ background: '#0e0e10', resizeTo: window })
	const appContainer = document.getElementById('app')
	if (appContainer) appContainer.appendChild(app.canvas)

	// Initialize global background manager
	const backgroundManager = new GlobalBackgroundManager(app)
	await backgroundManager.initialize()

	const gameManager = new GameManager(app)
	const introScreen = new IntroScreen(app)
	const resultsScreen = new ResultsScreen(app)
	
	// Initialize intro screen timing
	introScreen.show()

	introScreen.onStart(async () => {
		introScreen.hide()
		await gameManager.startGame()
	})

	resultsScreen.onPlayAgain(() => {
		resultsScreen.hide()
		introScreen.show()
	})

	resultsScreen.onDropResults(() => {
		GameStorage.clearAllData()
		// Stay on results screen and recalculate with cleared data
		const currentTime = introScreen.getElapsedTime()
		const bestTime = GameStorage.getBestTime() // Will be null after clearing
		const bestMoves = GameStorage.getBestMoves() // Will be null after clearing
		// Show results without current time to hide average
		resultsScreen.showWithoutCurrentTime(currentTime, bestTime, 0, bestMoves) // 0 moves for reaction time test
	})

	// Re-layout each frame
	app.ticker.add(async () => {
		// Check and update global background
		await backgroundManager.checkAndUpdateBackground()
		
		await gameManager.layout()
		introScreen.layout(app)
		resultsScreen.layout(app)
		gameManager.layoutBanner()
		
		// Update top panel timer
		gameManager.updateTopPanelTimer()
		
		// Check if game is solved and show results
		if (gameManager.isVisible() && gameManager.isSolved()) {
			const gameResult = gameManager.handleGameComplete()
			const bestTime = GameStorage.getBestTime()
			const bestMoves = GameStorage.getBestMoves()
			
			gameManager.hide()
			resultsScreen.show(gameResult.time, bestTime, gameResult.moves, bestMoves)
		}
	})
}
