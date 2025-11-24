import { Application, Container, Graphics, Text, Sprite, Assets, Ticker } from 'pixi.js'
import { GameStorage, GameResult } from '../storage/game-storage'

// Centralized asset loading function
async function loadAsset(assetPath: string): Promise<any> {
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

type Board = number[]

const GRID_SIZE = 4
const EMPTY = 0

class Tile extends Container {
	public value: number
	private tileSprite: Sprite | null = null
	private lastSize: number = 0

	constructor(value: number) {
		super()
		this.value = value
		this.eventMode = 'static'
		this.cursor = 'pointer'
	}

	async draw(size: number): Promise<void> {
		// Only redraw if size has changed
		if (Math.abs(size - this.lastSize) < 1) {
			console.log(`Tile ${this.value} size unchanged (${size}), skipping redraw`)
			return
		}
		
		console.log(`Tile ${this.value} size changed from ${this.lastSize} to ${size}, redrawing...`)
		this.lastSize = size
		
		try {
			// Clear all children to ensure clean redraw
			this.removeChildren()
			
			// Load the specific tile image for this value
			const texture = await loadAsset(`tile-${this.value}.png`)
			this.tileSprite = new Sprite(texture)
			
			// Scale the sprite to fit the tile size
			const scale = size / texture.width
			this.tileSprite.scale.set(scale)
			
			// Add sprite as the only child
			this.addChild(this.tileSprite)
			
			console.log(`Tile ${this.value} redrawn with size ${size}, scale ${scale.toFixed(2)} using tile-${this.value}.png`)
		} catch (error) {
			console.error(`Failed to load tile image for value ${this.value}:`, error)
			
			// Clear all children first
			this.removeChildren()
			
			// Fallback to colored rectangle with number
			const graphics = new Graphics()
			graphics.roundRect(0, 0, size, size, 12).fill({ color: 0xffc107 })
			this.tileSprite = graphics as any
			this.addChild(this.tileSprite)
			
			// Add text label as fallback
			const textLabel = new Text({ 
				text: String(this.value), 
				style: { 
					fill: 0x263238, 
					fontSize: Math.max(20, Math.floor(size * 0.35)), 
					align: 'center' 
				} 
			})
			textLabel.anchor.set(0.5)
			textLabel.position.set(size / 2, size / 2)
			this.addChild(textLabel)
		}
	}

}

function createSolvedBoard(): Board {
	const nums: number[] = []
	for (let i = 1; i < GRID_SIZE * GRID_SIZE; i++) nums.push(i)
	nums.push(EMPTY)
	return nums
}

function indexToRC(index: number): { r: number; c: number } {
	return { r: Math.floor(index / GRID_SIZE), c: index % GRID_SIZE }
}

function rcToIndex(r: number, c: number): number {
	return r * GRID_SIZE + c
}

function manhattan(a: number, b: number): number {
	const ar = Math.floor(a / GRID_SIZE), ac = a % GRID_SIZE
	const br = Math.floor(b / GRID_SIZE), bc = b % GRID_SIZE
	return Math.abs(ar - br) + Math.abs(ac - bc)
}

function getNeighbors(emptyIndex: number): number[] {
	const { r, c } = indexToRC(emptyIndex)
	const n: number[] = []
	if (r > 0) n.push(rcToIndex(r - 1, c))
	if (r < GRID_SIZE - 1) n.push(rcToIndex(r + 1, c))
	if (c > 0) n.push(rcToIndex(r, c - 1))
	if (c < GRID_SIZE - 1) n.push(rcToIndex(r, c + 1))
	return n
}

function shuffleSolvable(board: Board, steps = 200): void {
	let empty = board.indexOf(EMPTY)
	for (let i = 0; i < steps; i++) {
		const neighbors = getNeighbors(empty)
		const pick = neighbors[Math.floor(Math.random() * neighbors.length)]
		board[empty] = board[pick]
		board[pick] = EMPTY
		empty = pick
	}
}

export class GameManager {
	private app: Application
	private gameLayer: Container
	private board: Board
	private tiles: (Tile | null)[]
	private banner: Text
	private gameFieldBackground: Sprite | null = null
	private topPanel: Sprite | null = null
	private gamesCountText: Text
	private timerText: Text
	private movesText: Text
	private gameStartTime: number = 0
	private moveCount: number = 0
	private bestTime: number | null = null
	private layoutScheduled: boolean = false
	private needsLayout: boolean = false
	private lastOrientation: boolean = false // false = portrait, true = landscape
	private lastWidth: number = 0
	private lastHeight: number = 0
	private orientationChangeTimeout: number | null = null
	private needsTileCleanup: boolean = false
	private isTablet: boolean = false

	constructor(app: Application) {
		this.app = app
		this.board = createSolvedBoard()
		this.tiles = new Array(GRID_SIZE * GRID_SIZE).fill(null)
		this.bestTime = GameStorage.getBestTime()

		// Detect if running on tablet
		this.isTablet = this.detectTablet()
		console.log('GameManager: Device type:', this.isTablet ? 'Tablet' : 'Mobile/Desktop')

		// Create game layer
		this.gameLayer = new Container()
		this.gameLayer.visible = false
		app.stage.addChild(this.gameLayer)

		// Add window resize event listener
		this.setupResizeListener()


		// Create solved banner
		this.banner = new Text({ text: 'Solved!', style: { fill: 0x8bc34a, fontSize: 48 } })
		this.banner.visible = false
		this.gameLayer.addChild(this.banner)

		// Create top panel text elements
		this.gamesCountText = new Text({ text: 'Games: 0', style: { fill: 0xffffff, fontSize: 24, align: 'center' } })
		this.timerText = new Text({ text: '00:00', style: { fill: 0xffffff, fontSize: 24, align: 'center' } })
		this.movesText = new Text({ text: 'Moves: 0', style: { fill: 0xffffff, fontSize: 24, align: 'center' } })
		
		// Load game field background and top panel
		this.loadGameFieldBackground()
		this.loadTopPanel()
	}

	private detectTablet(): boolean {
		// Method 1: Check screen size (tablets typically have larger screens)
		const screenWidth = window.screen.width
		const screenHeight = window.screen.height
		const minDimension = Math.min(screenWidth, screenHeight)
		const maxDimension = Math.max(screenWidth, screenHeight)
		
		// Tablets typically have screens >= 768px in the smaller dimension
		const isLargeScreen = minDimension >= 768
		
		// Method 2: Check user agent for tablet indicators
		const userAgent = navigator.userAgent.toLowerCase()
		const isTabletUA = userAgent.includes('tablet') || 
			userAgent.includes('ipad') || 
			userAgent.includes('android') && !userAgent.includes('mobile')
		
		// Method 3: Check touch capability and screen size
		const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0
		const isTouchDevice = hasTouch && isLargeScreen
		
		// Method 4: Check device pixel ratio (tablets often have higher DPR)
		const devicePixelRatio = window.devicePixelRatio || 1
		const isHighDPR = devicePixelRatio >= 1.5
		
		// Combine indicators
		const isTablet = isLargeScreen && (isTabletUA || isTouchDevice || isHighDPR)
		
		console.log('GameManager tablet detection:', {
			screenSize: `${screenWidth}x${screenHeight}`,
			isLargeScreen,
			isTabletUA,
			isTouchDevice,
			isHighDPR,
			devicePixelRatio,
			result: isTablet
		})
		
		return isTablet
	}

	private setupResizeListener(): void {
		// Add window resize event listener to trigger layout recalculation
		window.addEventListener('resize', () => {
			console.log('GameManager: Window resize detected, scheduling layout...')
			// Add a small delay to let the viewport stabilize after resize
			setTimeout(() => {
				this.scheduleLayout()
			}, 100)
		})
		
		// Also listen for orientation change events
		window.addEventListener('orientationchange', () => {
			console.log('GameManager: Orientation change detected, scheduling layout...')
			// Add a small delay to let the viewport stabilize
			setTimeout(() => {
				this.scheduleLayout()
			}, 100)
		})
	}

	public async startGame(): Promise<void> {
		// Shuffle the board
		shuffleSolvable(this.board)
		
		// Use initializeBoard to set up the game with current board state
		await this.initializeBoard(this.board)
		
		// Start timing
		this.gameStartTime = Date.now()
		this.moveCount = 0
		
		// Update top panel stats
		this.updateTopPanelStats()
		
		// Show top panel
		this.showTopPanel()
		
		// Show game layer
		this.gameLayer.visible = true
		
		console.log('Game started with board:', this.board)
	}

	public async initializeBoard(values: number[]): Promise<void> {
		// Validate input
		if (values.length !== GRID_SIZE * GRID_SIZE) {
			console.error(`Invalid board size. Expected ${GRID_SIZE * GRID_SIZE} values, got ${values.length}`)
			return
		}
		
		// Check if values contain exactly one empty (0) and numbers 1-15
		const sortedValues = [...values].sort((a, b) => a - b)
		const expectedValues = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
		const isValid = JSON.stringify(sortedValues) === JSON.stringify(expectedValues)
		
		if (!isValid) {
			console.error('Invalid board values. Must contain exactly one 0 and numbers 1-15')
			return
		}
		
		// Set the board values
		this.board = [...values]
		console.log('Board initialized with values:', this.board)
		
		// Reset game state
		this.gameStartTime = Date.now()
		this.moveCount = 0
		
		// Clear existing tiles
		this.clearTiles()
		
		// Initialize tiles array
		this.tiles = new Array(GRID_SIZE * GRID_SIZE).fill(null)
		
		
		// Show game layer
		this.gameLayer.visible = true
		
		// Schedule initial layout
		this.scheduleLayout()
	}

	public hide(): void {
		this.gameLayer.visible = false
	}

	public isVisible(): boolean {
		return this.gameLayer.visible
	}

	public getMoveCount(): number {
		return this.moveCount
	}

	public getGameTime(): number {
		return (Date.now() - this.gameStartTime) / 1000
	}

	public getBoardState(): number[] {
		return [...this.board]
	}

	public handleGameComplete(): GameResult {
		const completionTime = this.getGameTime()
		
		// Create game result
		const gameResult: GameResult = {
			time: completionTime,
			date: Date.now(),
			moves: this.moveCount
		}
		
		// Save to storage
		GameStorage.addGameResult(gameResult)
		GameStorage.setBestTime(completionTime)
		
		// Update best time and best moves (calculated from history)
		this.bestTime = GameStorage.getBestTime()
		
		return gameResult
	}

	private clearTiles(): void {
		// Remove all tiles and reset the array
		for (let i = 0; i < this.tiles.length; i++) {
			if (this.tiles[i]) {
				this.gameLayer.removeChild(this.tiles[i]!)
				this.tiles[i] = null
			}
		}
	}

	private clearAllTiles(): void {
		// Remove all tiles including banner for complete cleanup
		for (let i = 0; i < this.tiles.length; i++) {
			if (this.tiles[i]) {
				this.gameLayer.removeChild(this.tiles[i]!)
				this.tiles[i] = null
			}
		}
		// Also remove banner
		if (this.banner && this.banner.parent) {
			this.gameLayer.removeChild(this.banner)
		}
		// Recreate banner
		this.banner = new Text({ text: 'Solved!', style: { fill: 0x8bc34a, fontSize: 48 } })
		this.banner.visible = false
		this.gameLayer.addChild(this.banner)
	}

	private async loadGameFieldBackground(): Promise<void> {
		try {
			console.log('Loading game field background...')
			
			// Determine if screen is in landscape orientation
			const isLandscape = this.app.renderer.width > this.app.renderer.height
			const backgroundFile = isLandscape ? 'game-field-background-horizontal.png' : 'game-field-background-vertical.png'
			console.log(`Game field orientation: ${isLandscape ? 'landscape' : 'portrait'}, using ${backgroundFile}`)
			
			const texture = await loadAsset(backgroundFile)
			this.gameFieldBackground = new Sprite(texture)
			
			// Add game field background behind tiles but above global background
			this.gameLayer.addChildAt(this.gameFieldBackground, 0)
			
			console.log('Game field background loaded successfully')
		} catch (error) {
			console.error('Failed to load game field background:', error)
		}
	}

	private async loadTopPanel(): Promise<void> {
		try {
			console.log('Loading top panel image...')
			const texture = await loadAsset('top-panel.png')
			this.topPanel = new Sprite(texture)
			
			// Add top panel to game layer at the top (highest z-order)
			this.gameLayer.addChild(this.topPanel)
			
			// Add text elements to top panel (above the panel image)
			this.gameLayer.addChild(this.gamesCountText)
			this.gameLayer.addChild(this.timerText)
			this.gameLayer.addChild(this.movesText)
			
			console.log('Top panel and text elements added to game layer')
			
			console.log('Top panel loaded successfully')
		} catch (error) {
			console.error('Failed to load top panel:', error)
			
			// Create fallback top panel with colored background
			const graphics = new Graphics()
			graphics.rect(0, 0, this.app.renderer.width, 80)
			graphics.fill({ color: 0x2c3e50, alpha: 0.9 })
			this.topPanel = graphics as any
			this.gameLayer.addChild(this.topPanel)
			
			// Add text elements to fallback panel
			this.gameLayer.addChild(this.gamesCountText)
			this.gameLayer.addChild(this.timerText)
			this.gameLayer.addChild(this.movesText)
			
			console.log('Fallback top panel created')
		}
	}

	private scaleGameFieldBackground(): void {
		if (!this.gameFieldBackground) return
		
		const screenWidth = this.app.renderer.width
		const screenHeight = this.app.renderer.height
		const imageWidth = this.gameFieldBackground.texture.width
		const imageHeight = this.gameFieldBackground.texture.height
		
		console.log(`Scaling game field background: screen ${screenWidth}x${screenHeight}, image ${imageWidth}x${imageHeight}`)
		
		// Calculate target size based on tablet detection and orientation
		let targetWidth: number
		let targetHeight: number
		
		if (this.isTablet) {
			const isPortrait = screenHeight > screenWidth
			if (isPortrait) {
				// Tablet portrait: 60% of screen width
				targetWidth = screenWidth * 0.6
				targetHeight = targetWidth * (imageHeight / imageWidth) // Maintain aspect ratio
			} else {
				// Tablet landscape: 60% of screen width
				targetWidth = screenWidth * 0.6
				targetHeight = targetWidth * (imageHeight / imageWidth) // Maintain aspect ratio
			}
		} else {
			// Mobile: scale to fit screen while maintaining aspect ratio
			const scaleX = screenWidth / imageWidth
			const scaleY = screenHeight / imageHeight
			const scale = Math.min(scaleX, scaleY) // Fit within screen
			targetWidth = imageWidth * scale
			targetHeight = imageHeight * scale
		}
		
		// Calculate scale based on target size
		const scaleX = targetWidth / imageWidth
		const scaleY = targetHeight / imageHeight
		const scale = Math.min(scaleX, scaleY) // Maintain aspect ratio
		
		this.gameFieldBackground.scale.set(scale)
		
		// Center the background
		this.gameFieldBackground.anchor.set(0.5)
		this.gameFieldBackground.position.set(screenWidth / 2, screenHeight / 2)
		
		console.log(`Game field background scaled to ${scale.toFixed(2)} (target: ${targetWidth.toFixed(0)}x${targetHeight.toFixed(0)}) and positioned at center`)
	}

	private scaleTopPanel(): void {
		if (!this.topPanel) {
			console.log('Top panel not available for scaling')
			return
		}
		
		const screenWidth = this.app.renderer.width
		const screenHeight = this.app.renderer.height
		const imageWidth = this.topPanel.texture.width
		const imageHeight = this.topPanel.texture.height
		
		console.log(`Scaling top panel: screen ${screenWidth}x${screenHeight}, image ${imageWidth}x${imageHeight}`)
		
		// Calculate target size based on tablet detection and orientation (same as game field)
		let targetWidth: number
		let targetHeight: number
		
		if (this.isTablet) {
			const isPortrait = screenHeight > screenWidth
			if (isPortrait) {
				// Tablet portrait: 60% of screen width
				targetWidth = screenWidth * 0.6
				targetHeight = targetWidth * (imageHeight / imageWidth) // Maintain aspect ratio
			} else {
				// Tablet landscape: 60% of screen width
				targetWidth = screenWidth * 0.6
				targetHeight = targetWidth * (imageHeight / imageWidth) // Maintain aspect ratio
			}
		} else {
			// Mobile: scale to fit screen while maintaining aspect ratio
			const scaleX = screenWidth / imageWidth
			const scaleY = screenHeight / imageHeight
			const scale = Math.min(scaleX, scaleY) // Fit within screen
			targetWidth = imageWidth * scale
			targetHeight = imageHeight * scale
		}
		
		// Calculate scale based on target size
		const scaleX = targetWidth / imageWidth
		const scaleY = targetHeight / imageHeight
		const scale = Math.min(scaleX, scaleY) // Maintain aspect ratio
		
		this.topPanel.scale.set(scale)
		
		// Center the top panel horizontally and position at top
		this.topPanel.anchor.set(0.5, 0)
		this.topPanel.position.set(screenWidth / 2, 0)
		
		// Make sure top panel is visible
		this.topPanel.visible = true
		
		// Position text elements on the panel
		const panelHeight = imageHeight * scale
		const centerY = panelHeight / 2
		const panelWidth = imageWidth * scale
		const leftOffset = (screenWidth - panelWidth) / 2
		
		// Left: Games count
		this.gamesCountText.anchor.set(0, 0.5)
		this.gamesCountText.position.set(leftOffset + panelWidth * 0.1, centerY)
		this.gamesCountText.visible = true
		
		// Center: Timer
		this.timerText.anchor.set(0.5, 0.5)
		this.timerText.position.set(screenWidth / 2, centerY)
		this.timerText.visible = true
		
		// Right: Moves count
		this.movesText.anchor.set(1, 0.5)
		this.movesText.position.set(leftOffset + panelWidth * 0.9, centerY)
		this.movesText.visible = true
		
		console.log(`Top panel scaled to ${scale.toFixed(2)} (target: ${targetWidth.toFixed(0)}x${targetHeight.toFixed(0)}) and positioned at top, visible: ${this.topPanel.visible}`)
	}

	private updateTopPanelStats(): void {
		// Update games count
		const totalGames = GameStorage.getTotalGames()
		this.gamesCountText.text = `Games: ${totalGames}`
		
		// Update timer
		if (this.gameStartTime > 0) {
			const elapsed = (Date.now() - this.gameStartTime) / 1000
			const minutes = Math.floor(elapsed / 60)
			const seconds = Math.floor(elapsed % 60)
			this.timerText.text = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
		} else {
			this.timerText.text = '00:00'
		}
		
		// Update moves count
		this.movesText.text = `Moves: ${this.moveCount}`
	}

	public updateTopPanelTimer(): void {
		// Only update timer if game is active
		if (this.gameStartTime > 0 && this.gameLayer.visible) {
			const elapsed = (Date.now() - this.gameStartTime) / 1000
			const minutes = Math.floor(elapsed / 60)
			const seconds = Math.floor(elapsed % 60)
			this.timerText.text = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
		}
	}

	public showTopPanel(): void {
		if (this.topPanel) {
			this.topPanel.visible = true
		}
		if (this.gamesCountText) {
			this.gamesCountText.visible = true
		}
		if (this.timerText) {
			this.timerText.visible = true
		}
		if (this.movesText) {
			this.movesText.visible = true
		}
		console.log('Top panel made visible')
	}

	public hideTopPanel(): void {
		if (this.topPanel) {
			this.topPanel.visible = false
		}
		if (this.gamesCountText) {
			this.gamesCountText.visible = false
		}
		if (this.timerText) {
			this.timerText.visible = false
		}
		if (this.movesText) {
			this.movesText.visible = false
		}
		console.log('Top panel hidden')
	}

	public isTopPanelVisible(): boolean {
		return this.topPanel ? this.topPanel.visible : false
	}

	private computeTileSize(): { tileSize: number; offsetX: number; offsetY: number; gapSize: number } {
		// Calculate the inner area of the game field background frame
		let frameInnerWidth: number
		let frameInnerHeight: number
		let frameOffsetX: number
		let frameOffsetY: number
		
		if (this.gameFieldBackground) {
			// Use the scaled game field background dimensions
			const scaledWidth = this.gameFieldBackground.texture.width * this.gameFieldBackground.scale.x
			const scaledHeight = this.gameFieldBackground.texture.height * this.gameFieldBackground.scale.y
			
			// The game field background is already scaled to the appropriate size
			// Now calculate the inner playable area within the frame
			// Assume the frame border takes up about 20% of the image, so 80% is playable
			const frameRatio = 0.8 // 80% of the scaled background is the inner playable area
			
			frameInnerWidth = scaledWidth * frameRatio
			frameInnerHeight = scaledHeight * frameRatio
			
			// Center the frame area within the scaled background
			frameOffsetX = (this.app.renderer.width - frameInnerWidth) / 2
			frameOffsetY = (this.app.renderer.height - frameInnerHeight) / 2
			
			console.log(`GameManager: Using scaled background ${scaledWidth.toFixed(0)}x${scaledHeight.toFixed(0)}, inner area ${frameInnerWidth.toFixed(0)}x${frameInnerHeight.toFixed(0)}`)
		} else {
			// Fallback to screen-based calculation with tablet adjustments
			let padding: number
			if (this.isTablet) {
				const isPortrait = this.app.renderer.height > this.app.renderer.width
				// Tablet: use larger padding for smaller game area
				padding = Math.floor(Math.min(this.app.renderer.width, this.app.renderer.height) * (isPortrait ? 0.2 : 0.3))
			} else {
				// Mobile: use default padding
				padding = Math.floor(Math.min(this.app.renderer.width, this.app.renderer.height) * 0.05)
			}
			
			frameInnerWidth = this.app.renderer.width - padding * 2
			frameInnerHeight = this.app.renderer.height - padding * 2
			frameOffsetX = padding
			frameOffsetY = padding
		}
		
		const usableW = frameInnerWidth
		const usableH = frameInnerHeight
		
		// Calculate tile size accounting for gaps (10% of tile width between tiles)
		// Total width = (tileSize * GRID_SIZE) + (gapSize * (GRID_SIZE - 1))
		// gapSize = tileSize * 0.1
		// So: usableW = tileSize * GRID_SIZE + tileSize * 0.1 * (GRID_SIZE - 1)
		// usableW = tileSize * (GRID_SIZE + 0.1 * (GRID_SIZE - 1))
		// tileSize = usableW / (GRID_SIZE + 0.1 * (GRID_SIZE - 1))
		const tileSize = Math.floor(Math.min(usableW, usableH) / (GRID_SIZE + 0.1 * (GRID_SIZE - 1)))
		const gapSize = Math.floor(tileSize * 0.1)
		
		const gridW = tileSize * GRID_SIZE + gapSize * (GRID_SIZE - 1)
		const gridH = tileSize * GRID_SIZE + gapSize * (GRID_SIZE - 1)
		const offsetX = Math.floor(frameOffsetX + (frameInnerWidth - gridW) / 2)
		const offsetY = Math.floor(frameOffsetY + (frameInnerHeight - gridH) / 2)
		
		console.log(`Tile layout: frame area ${frameInnerWidth}x${frameInnerHeight}, tiles at (${offsetX}, ${offsetY}), size: ${tileSize}`)
		
		return { tileSize, offsetX, offsetY, gapSize }
	}

	public scheduleLayout(): void {
		this.needsLayout = true
	}


	public async layout(): Promise<void> {
		if (!this.gameLayer.visible) return;

		// Check for viewport changes (size or orientation)
		const currentWidth = this.app.renderer.width
		const currentHeight = this.app.renderer.height
		
		// Skip layout if viewport has invalid dimensions
		if (currentWidth === 0 || currentHeight === 0) {
			console.log('GameManager: Viewport has zero size, skipping layout')
			return
		}
		
		const currentOrientation = currentWidth > currentHeight
		
		const sizeChanged = currentWidth !== this.lastWidth || currentHeight !== this.lastHeight
		const orientationChanged = currentOrientation !== this.lastOrientation
		
		if (sizeChanged || orientationChanged) {
			console.log('Viewport changed, scheduling layout...')
			this.lastWidth = currentWidth
			this.lastHeight = currentHeight
			this.lastOrientation = currentOrientation
			
			// Update game field background on orientation change (like global background)
			if (orientationChanged) {
				console.log('Game field: orientation changed, reloading background...')
				
				// Remove old game field background
				if (this.gameFieldBackground && this.gameFieldBackground.parent) {
					this.gameLayer.removeChild(this.gameFieldBackground)
					this.gameFieldBackground = null
				}
				
				// Load new game field background for current orientation
				await this.loadGameFieldBackground()
			}
			
			// Clear any existing timeout
			if (this.orientationChangeTimeout) {
				clearTimeout(this.orientationChangeTimeout)
			}
			
			// Add delay for orientation changes to let viewport stabilize
			if (orientationChanged) {
				console.log('Orientation changed, waiting for viewport to stabilize...')
				this.needsTileCleanup = true
				this.orientationChangeTimeout = setTimeout(() => {
					console.log('Viewport stabilized, scheduling layout...')
					this.scheduleLayout()
					this.orientationChangeTimeout = null
				}, 300) // 300ms delay
			} else {
				// For size changes (not orientation), layout immediately
				this.scheduleLayout()
			}
		}


		if (!this.needsLayout) return;

		// Clear tiles if needed (after orientation change)
		if (this.needsTileCleanup) {
			console.log('Clearing tiles after orientation change...')
			this.clearAllTiles()
			this.needsTileCleanup = false
		}

		// Scale and position game field background
		this.scaleGameFieldBackground()
		
		// Scale and position top panel
		this.scaleTopPanel()

		const { tileSize, offsetX, offsetY, gapSize } = this.computeTileSize()
		
		
		console.log('Running layout')
		console.log('Screen dimensions:', this.app.renderer.width, 'x', this.app.renderer.height)
		this.needsLayout = false
		
		// Update existing tiles or create new ones
		for (let i = 0; i < this.board.length; i++) {
			const val = this.board[i]
			if (val === EMPTY) {
				// Remove tile if it exists and position is now empty
				if (this.tiles[i]) {
					this.gameLayer.removeChild(this.tiles[i]!)
					this.tiles[i] = null
				}
				continue
			}
			
			// Create new tile if it doesn't exist
			if (!this.tiles[i]) {
				const tile = new Tile(val)
				this.tiles[i] = tile
				this.gameLayer.addChild(tile as any)
				
				// Bind to current position i
				tile.on('pointertap', () => this.tryMove(i))
			}
			
			// Always redraw tiles with new size (for resize events)
			const { r, c } = indexToRC(i)
			await this.tiles[i]!.draw(tileSize)
			
			// Position tiles with gaps between them
			const x = offsetX + c * (tileSize + gapSize)
			const y = offsetY + r * (tileSize + gapSize)
			
			// Position tile directly without animation
			this.tiles[i]!.position.set(x, y)
			
			// Log positioning only for first few tiles to avoid spam
			if (i < 3) {
				console.log(`Tile ${this.tiles[i]!.value} at grid (${r}, ${c}) -> screen (${x}, ${y}) size: ${tileSize}`)
			}
		}
	}

	private swap(i: number, j: number): void {
		console.log('swap', i, j);
		
		const tmp = this.board[i]
		this.board[i] = this.board[j]
		this.board[j] = tmp
	}

	private tryMove(index: number): void {
		const empty = this.board.indexOf(EMPTY)
		const tileValue = this.board[index]
		console.log(`Clicked tile: ${tileValue} at position ${index}`)
		console.log(`Board before move: [${this.board.join(', ')}]`)
		
		if (manhattan(index, empty) !== 1) {
			console.log(`Cannot move tile ${tileValue} - not adjacent to empty space`)
			return
		}
		
		console.log(`Moving tile ${tileValue} from position ${index} to empty position ${empty}`)
		this.swap(index, empty)
		this.moveCount++
		console.log(`Move count: ${this.moveCount}`)
		console.log(`Board after move: [${this.board.join(', ')}]`)
		
		// Update top panel stats
		this.updateTopPanelStats()
		
		this.scheduleLayout()
	}


	public isSolved(): boolean {
		for (let i = 0; i < this.board.length - 1; i++) if (this.board[i] !== i + 1) return false
		return this.board[this.board.length - 1] === EMPTY
	}

	public layoutBanner(): void {
		if (!this.gameLayer.visible) return;

		this.banner.anchor.set(0.5)
		this.banner.position.set(this.app.renderer.width / 2, this.app.renderer.height * 0.1)
	}
}
