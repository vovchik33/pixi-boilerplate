import { Application, Graphics, Text, Sprite } from 'pixi.js'
import { GameResult } from './main'
import { loadAsset } from '../utils/assets'
import { BaseScreen } from '../utils/screens/base-screen'

export class ResultsScreen extends BaseScreen {
	private title: Text
	private scoreText: Text
	private timeText: Text
	private bestScoreText: Text | null = null
	private bestTimeText: Text | null = null
	private restartBtn: Sprite | Graphics | null = null
	private restartLabel: Text
	private clickableImage: Sprite | Graphics | null = null
	private onRestartCallback: (() => void) | null = null

	constructor(app: Application) {
		super(app)

		this.title = new Text({ 
			text: 'Game Over', 
			style: { 
				fill: 0xffffff, 
				fontSize: 48,
				fontFamily: 'Arial',
				fontWeight: 'bold'
			} 
		})

		this.scoreText = new Text({ 
			text: 'Score: 0', 
			style: { 
				fill: 0xffffff, 
				fontSize: 32,
				fontFamily: 'Arial'
			} 
		})

		this.timeText = new Text({ 
			text: 'Time: 0s', 
			style: { 
				fill: 0xffffff, 
				fontSize: 32,
				fontFamily: 'Arial'
			} 
		})

		this.restartLabel = new Text({ 
			text: 'Restart', 
			style: { 
				fill: 0xffffff, 
				fontSize: 28, 
				fontWeight: 'bold',
				fontFamily: 'Arial',
				stroke: { color: 0x000000, width: 2 }
			} 
		})

		this.getOverlay().addChild(this.title, this.scoreText, this.timeText)
		this.getOverlay().eventMode = 'static'

		this.createRestartButton()
		this.createClickableImage()
	}

	private async createClickableImage(): Promise<void> {
		try {
			// Try to load results image
			const texture = await loadAsset('results.png')
			this.clickableImage = new Sprite(texture)
		} catch (error) {
			// Fallback to graphics image - purple rectangle
			const graphics = new Graphics()
			const size = Math.min(this.app.renderer.width, this.app.renderer.height) * 0.3
			graphics.roundRect(0, 0, size, size, 20).fill({ color: 0x9c27b0 })
			this.clickableImage = graphics
		}

		if (this.clickableImage) {
			this.getOverlay().addChild(this.clickableImage)
			this.clickableImage.eventMode = 'static'
			this.clickableImage.cursor = 'pointer'
			this.clickableImage.on('pointertap', () => {
				// Clicking image goes back to lobby
				if (this.onRestartCallback) {
					this.onRestartCallback()
				}
			})
		}
	}

	private async createRestartButton(): Promise<void> {
		try {
			const texture = await loadAsset('button.png')
			this.restartBtn = new Sprite(texture)
		} catch (error) {
			// Fallback to graphics button
			const graphics = new Graphics()
			graphics.roundRect(0, 0, 200, 64, 12).fill({ color: 0xffc107 })
			this.restartBtn = graphics
		}

		if (this.restartBtn) {
			this.getOverlay().addChild(this.restartBtn)
			this.getOverlay().addChild(this.restartLabel)
			
			// Make label non-interactive so it doesn't catch events
			this.restartLabel.eventMode = 'none'
			
			this.restartBtn.eventMode = 'static'
			this.restartBtn.cursor = 'pointer'
			this.restartBtn.on('pointertap', () => {
				if (this.onRestartCallback) {
					this.onRestartCallback()
				}
			})
		}
	}

	showResults(result: GameResult, bestScore?: number, bestTime?: number): void {
		this.scoreText.text = `Score: ${result.score}`
		this.timeText.text = `Time: ${result.time}s`

		// Show best scores if available
		if (bestScore !== undefined) {
			if (!this.bestScoreText) {
				this.bestScoreText = new Text({ 
					text: '', 
					style: { 
						fill: 0xffc107, 
						fontSize: 28,
						fontFamily: 'Arial',
						fontWeight: 'bold'
					} 
				})
				this.getOverlay().addChild(this.bestScoreText)
			}
			this.bestScoreText.text = `Best Score: ${bestScore}`
		}

		if (bestTime !== undefined) {
			if (!this.bestTimeText) {
				this.bestTimeText = new Text({ 
					text: '', 
					style: { 
						fill: 0xffc107, 
						fontSize: 28,
						fontFamily: 'Arial',
						fontWeight: 'bold'
					} 
				})
				this.getOverlay().addChild(this.bestTimeText)
			}
			this.bestTimeText.text = `Best Time: ${bestTime}s`
		}

		// Update title based on completion
		this.title.text = result.completed ? 'Congratulations!' : 'Game Over'

		// Call parent show method
		super.show()
	}

	onRestart(callback: () => void): void {
		this.onRestartCallback = callback
	}

	init(): void {
		// Called when screen is about to be shown
		// Initialize any screen-specific logic here
	}

	complete(): void {
		// Called when screen is about to be hidden
		// Clean up any screen-specific logic here
	}

	createLayout(): void {
		const width = this.app.renderer.width
		const height = this.app.renderer.height

		// Center title
		this.title.anchor.set(0.5)
		this.title.position.set(width / 2, height / 2 - 200)

		// Center score
		this.scoreText.anchor.set(0.5)
		this.scoreText.position.set(width / 2, height / 2 - 120)

		// Center time
		this.timeText.anchor.set(0.5)
		this.timeText.position.set(width / 2, height / 2 - 80)

		// Position best scores
		if (this.bestScoreText) {
			this.bestScoreText.anchor.set(0.5)
			this.bestScoreText.position.set(width / 2, height / 2 - 40)
		}

		if (this.bestTimeText) {
			this.bestTimeText.anchor.set(0.5)
			this.bestTimeText.position.set(width / 2, height / 2)
		}

		// Position clickable image
		if (this.clickableImage) {
			if ('anchor' in this.clickableImage && this.clickableImage.anchor) {
				this.clickableImage.anchor.set(0.5)
			}
			if ('position' in this.clickableImage) {
				this.clickableImage.position.set(width / 2, height / 2 + 50)
			}
		}

		// Position restart button
		if (this.restartBtn) {
			if ('anchor' in this.restartBtn && this.restartBtn.anchor) {
				this.restartBtn.anchor.set(0.5)
			}
			if ('position' in this.restartBtn) {
				this.restartBtn.position.set(width / 2, height / 2 + 180)
			}

			this.restartLabel.anchor.set(0.5)
			this.restartLabel.position.set(width / 2, height / 2 + 180)
		}
	}
}
