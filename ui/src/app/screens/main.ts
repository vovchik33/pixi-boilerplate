import { Application, Container, Graphics, Text, Sprite } from 'pixi.js'
import { loadAsset } from '../utils/assets'
import { BaseScreen } from '../utils/screens/base-screen'

export interface GameResult {
	score: number
	time: number
	moves?: number
	completed: boolean
}

export class MainScreen extends BaseScreen {
	private gameContainer: Container
	private scoreText: Text | null = null
	private timeText: Text | null = null
	private clickableImage: Sprite | Graphics | null = null
	private currentStage: number = 1
	private startTime: number = 0
	private isGameActive: boolean = false
	private onCompleteCallback: (() => void) | null = null

	constructor(app: Application) {
		super(app)
		this.gameContainer = new Container()
		this.getOverlay().addChild(this.gameContainer)
		this.getOverlay().eventMode = 'static'
	}

	startGame(stageId: number): void {
		this.currentStage = stageId
		this.startTime = Date.now()
		this.isGameActive = true
		
		// Create UI elements
		this.createUI()
		
		// Initialize your game here
		this.initGame(stageId)
	}

	private createUI(): void {
		// Clear existing UI
		this.gameContainer.removeChildren()

		// Create score display
		this.scoreText = new Text({ 
			text: 'Score: 0', 
			style: { 
				fill: 0xffffff, 
				fontSize: 24,
				fontFamily: 'Arial',
				fontWeight: 'bold'
			} 
		})
		this.scoreText.position.set(20, 20)

		// Create timer display
		this.timeText = new Text({ 
			text: 'Time: 0s', 
			style: { 
				fill: 0xffffff, 
				fontSize: 24,
				fontFamily: 'Arial',
				fontWeight: 'bold'
			} 
		})
		this.timeText.position.set(20, 60)

		this.gameContainer.addChild(this.scoreText, this.timeText)
	}

	private initGame(stageId: number): void {
		// Initialize your game logic here
		// This is where you would set up the game board, sprites, etc.
		console.log(`Starting game for stage ${stageId}`)
		
		// Example: Create a simple game area
		const gameArea = new Graphics()
		gameArea.roundRect(0, 0, this.app.renderer.width - 40, this.app.renderer.height - 200, 10)
			.stroke({ color: 0xffffff, width: 2 })
		gameArea.position.set(20, 120)
		this.gameContainer.addChild(gameArea)

		// Create clickable image
		this.createClickableImage()

		// Add your game elements here
	}

	private async createClickableImage(): Promise<void> {
		try {
			// Try to load main game image
			const texture = await loadAsset('main.png')
			this.clickableImage = new Sprite(texture)
		} catch (error) {
			// Fallback to graphics image - orange rectangle
			const graphics = new Graphics()
			const size = Math.min(this.app.renderer.width, this.app.renderer.height) * 0.35
			graphics.roundRect(0, 0, size, size, 20).fill({ color: 0xff9800 })
			this.clickableImage = graphics
		}

		if (this.clickableImage) {
			this.gameContainer.addChild(this.clickableImage)
			this.clickableImage.eventMode = 'static'
			this.clickableImage.cursor = 'pointer'
			this.clickableImage.on('pointertap', () => {
				// Clicking image completes the game
				if (this.onCompleteCallback) {
					this.onCompleteCallback()
				}
			})
		}
	}

	onComplete(callback: () => void): void {
		this.onCompleteCallback = callback
	}

	update(): void {
		if (!this.isGameActive) return

		// Update timer
		if (this.timeText) {
			const elapsed = Math.floor((Date.now() - this.startTime) / 1000)
			this.timeText.text = `Time: ${elapsed}s`
		}

		// Update your game logic here
	}

	setScore(score: number): void {
		if (this.scoreText) {
			this.scoreText.text = `Score: ${score}`
		}
	}

	getCurrentStage(): number {
		return this.currentStage
	}

	getGameResult(): GameResult {
		const elapsed = Date.now() - this.startTime
		return {
			score: 0, // Calculate your score
			time: Math.floor(elapsed / 1000),
			moves: 0, // Track moves if applicable
			completed: true // Set based on game completion
		}
	}

	completeGame(): GameResult {
		this.isGameActive = false
		return this.getGameResult()
	}

	init(): void {
		// Called when screen is about to be shown
		// Initialize any screen-specific logic here
	}

	complete(): void {
		// Called when screen is about to be hidden
		this.isGameActive = false
		// Remove clickable image when hiding
		if (this.clickableImage && this.clickableImage.parent) {
			this.clickableImage.parent.removeChild(this.clickableImage)
			this.clickableImage = null
		}
	}

	protected onHide(): void {
		// Additional cleanup if needed
	}

	isSolved(): boolean {
		// Implement your game completion check here
		return false
	}

	createLayout(): void {
		// Position clickable image in center
		if (this.clickableImage) {
			if ('anchor' in this.clickableImage && this.clickableImage.anchor) {
				this.clickableImage.anchor.set(0.5)
			}
			if ('position' in this.clickableImage) {
				this.clickableImage.position.set(
					this.app.renderer.width / 2,
					this.app.renderer.height / 2 + 50
				)
			}
		}
	}
}
