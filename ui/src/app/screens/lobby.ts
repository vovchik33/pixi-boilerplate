import { Application, Container, Graphics, Text, Sprite } from 'pixi.js'
import { loadAsset } from '../utils/assets'
import { BaseScreen } from '../utils/screens/base-screen'

export interface Stage {
	id: number
	name: string
	unlocked: boolean
	completed: boolean
	bestScore?: number
}

export class LobbyScreen extends BaseScreen {
	private title: Text
	private stages: Stage[] = []
	private stageButtons: (Sprite | Graphics)[] = []
	private stageLabels: Text[] = []
	private clickableImage: Sprite | Graphics | null = null
	private onStageSelectCallback: ((stageId: number) => void) | null = null
	private pathContainer: Container | null = null
	private isCreatingButtons: boolean = false

	constructor(app: Application) {
		super(app)

		this.title = new Text({ 
			text: 'Select Stage', 
			style: { 
				fill: 0xffffff, 
				fontSize: 48,
				fontFamily: 'Arial',
				fontWeight: 'bold'
			} 
		})

		this.getOverlay().addChild(this.title)
		this.getOverlay().eventMode = 'static'

		// Initialize with default stages (async, but don't await in constructor)
		this.setStages([
			{ id: 1, name: 'Stage 1', unlocked: true, completed: false },
			{ id: 2, name: 'Stage 2', unlocked: false, completed: false },
			{ id: 3, name: 'Stage 3', unlocked: false, completed: false },
		]).catch(err => {
			console.error('Error setting initial stages:', err)
		})

		// Create clickable image
		this.createClickableImage()
	}

	private async createClickableImage(): Promise<void> {
		try {
			// Try to load lobby image
			const texture = await loadAsset('lobby.png')
			this.clickableImage = new Sprite(texture)
		} catch (error) {
			// Fallback to graphics image - green rectangle
			const graphics = new Graphics()
			const size = Math.min(this.app.renderer.width, this.app.renderer.height) * 0.3
			graphics.roundRect(0, 0, size, size, 20).fill({ color: 0x4caf50 })
			this.clickableImage = graphics
		}

		if (this.clickableImage) {
			this.getOverlay().addChild(this.clickableImage)
			this.clickableImage.eventMode = 'static'
			this.clickableImage.cursor = 'pointer'
			this.clickableImage.on('pointertap', () => {
				// Clicking image selects first unlocked stage
				const unlockedStage = this.stages.find(s => s.unlocked)
				if (unlockedStage && this.onStageSelectCallback) {
					this.onStageSelectCallback(unlockedStage.id)
				}
			})
		}
	}

	async setStages(stages: Stage[]): Promise<void> {
		this.stages = stages
		await this.createStageButtons()
		this.createLayout()
	}

	private async createStageButtons(): Promise<void> {
		// Prevent concurrent calls
		if (this.isCreatingButtons) {
			return
		}
		this.isCreatingButtons = true

		// Clear existing buttons and labels
		this.stageButtons.forEach(btn => {
			if (btn.parent) {
				btn.parent.removeChild(btn)
			}
			// Remove all event listeners
			btn.removeAllListeners()
		})
		this.stageLabels.forEach(label => {
			if (label.parent) {
				label.parent.removeChild(label)
			}
		})
		this.stageButtons = []
		this.stageLabels = []

		// Clear path container
		if (this.pathContainer) {
			this.pathContainer.removeChildren()
			if (this.pathContainer.parent) {
				this.pathContainer.parent.removeChild(this.pathContainer)
			}
		}
		this.pathContainer = new Container()
		this.getOverlay().addChildAt(this.pathContainer, 1)

		// Create buttons for each stage
		for (let i = 0; i < this.stages.length; i++) {
			const stage = this.stages[i]
			
			let button: Sprite | Graphics
			try {
				const texture = await loadAsset('stage-button.png')
				button = new Sprite(texture)
			} catch (error) {
				// Fallback to graphics button
				const graphics = new Graphics()
				const color = stage.unlocked ? (stage.completed ? 0x4caf50 : 0xffc107) : 0x757575
				graphics.circle(0, 0, 40).fill({ color })
				button = graphics
			}

			button.eventMode = 'static'
			button.cursor = stage.unlocked ? 'pointer' : 'default'
			
			if (stage.unlocked) {
				button.on('pointertap', () => {
					if (this.onStageSelectCallback) {
						this.onStageSelectCallback(stage.id)
					}
				})
			}

			const label = new Text({ 
				text: stage.name, 
				style: { 
					fill: 0xffffff, 
					fontSize: 18,
					fontFamily: 'Arial',
					fontWeight: 'bold'
				} 
			})
			
			// Make label non-interactive so it doesn't catch events
			label.eventMode = 'none'

			// Add lock icon if locked
			if (!stage.unlocked) {
				const lockText = new Text({ 
					text: '🔒', 
					style: { 
						fontSize: 24
					} 
				})
				lockText.anchor.set(0.5)
				lockText.eventMode = 'none' // Don't catch events
				button.addChild(lockText)
			}

			// Add checkmark if completed
			if (stage.completed) {
				const checkText = new Text({ 
					text: '✓', 
					style: { 
						fill: 0xffffff,
						fontSize: 32,
						fontWeight: 'bold'
					} 
				})
				checkText.anchor.set(0.5)
				checkText.eventMode = 'none' // Don't catch events
				button.addChild(checkText)
			}

			this.stageButtons.push(button)
			this.stageLabels.push(label)
			this.getOverlay().addChild(button)
			this.getOverlay().addChild(label)
		}

		// Draw path connecting stages
		this.drawPath()
		
		this.isCreatingButtons = false
	}

	private drawPath(): void {
		if (!this.pathContainer || this.stageButtons.length < 2) return

		const graphics = new Graphics()
		graphics.stroke({ width: 4, color: 0xffffff, alpha: 0.5 })

		for (let i = 0; i < this.stageButtons.length - 1; i++) {
			const currentBtn = this.stageButtons[i]
			const nextBtn = this.stageButtons[i + 1]
			
			if ('position' in currentBtn && 'position' in nextBtn) {
				graphics.moveTo(currentBtn.position.x, currentBtn.position.y)
				graphics.lineTo(nextBtn.position.x, nextBtn.position.y)
			}
		}

		this.pathContainer.addChild(graphics)
	}

	onStageSelect(callback: (stageId: number) => void): void {
		this.onStageSelectCallback = callback
	}

	init(): void {
		// Called when screen is about to be shown
		// Initialize any screen-specific logic here
	}

	complete(): void {
		// Called when screen is about to be hidden
		// Clean up any screen-specific logic here
	}

	protected onShow(): void {
		this.createLayout()
	}

	createLayout(): void {
		const width = this.app.renderer.width
		const height = this.app.renderer.height

		// Center title
		this.title.anchor.set(0.5)
		this.title.position.set(width / 2, 80)

		// Position clickable image at top center
		if (this.clickableImage) {
			if ('anchor' in this.clickableImage && this.clickableImage.anchor) {
				this.clickableImage.anchor.set(0.5)
			}
			if ('position' in this.clickableImage) {
				this.clickableImage.position.set(width / 2, 180)
			}
		}

		// Arrange stages horizontally or vertically based on screen size
		const isLandscape = width > height
		const spacing = isLandscape ? 150 : 120
		const startX = isLandscape 
			? (width - (this.stages.length - 1) * spacing) / 2
			: width / 2
		const startY = isLandscape 
			? height / 2
			: (height - (this.stages.length - 1) * spacing) / 2 + 250

		// Position stage buttons
		for (let i = 0; i < this.stageButtons.length; i++) {
			const button = this.stageButtons[i]
			const label = this.stageLabels[i]

			if (isLandscape) {
				button.position.set(startX + i * spacing, startY)
				label.anchor.set(0.5)
				label.position.set(startX + i * spacing, startY + 60)
			} else {
				button.position.set(startX, startY + i * spacing)
				label.anchor.set(0.5)
				label.position.set(startX, startY + i * spacing + 60)
			}

			if ('anchor' in button && button.anchor) {
				button.anchor.set(0.5)
			}
		}

		// Redraw path
		if (this.pathContainer) {
			this.pathContainer.removeChildren()
			this.drawPath()
		}
	}
}
