import { Application, Graphics, Text, Sprite, Texture } from 'pixi.js'
import { Button } from '@pixi/ui'
import { loadAssetsWithProgress } from '../utils/assets'
import { BaseScreen } from '../utils/screens/base-screen'

export class IntroScreen extends BaseScreen {
	private title: Text
	private subtitle: Text
	private loadingText: Text
	private startBtn: Button | null = null
	private clickableImage: Sprite | Graphics | null = null
	private onStartCallback: (() => void) | null = null
	private isLoading: boolean = true
	private loadProgress: number = 0
	private loadedAssets: Record<string, Texture> = {}

	constructor(app: Application) {
		super(app)
		
		this.title = new Text({ 
			text: 'My App', 
			style: { 
				fill: 0xffffff, 
				fontSize: 56,
				fontFamily: 'Arial',
				fontWeight: 'bold'
			} 
		})
		
		this.subtitle = new Text({ 
			text: 'Welcome to the game', 
			style: { 
				fill: 0xbdbdbd, 
				fontSize: 24,
				fontFamily: 'Arial'
			} 
		})
		
		this.loadingText = new Text({ 
			text: 'Loading...', 
			style: { 
				fill: 0xffffff, 
				fontSize: 20,
				fontFamily: 'Arial'
			} 
		})

		this.getOverlay().addChild(this.title, this.subtitle, this.loadingText)
		this.getOverlay().eventMode = 'static'

		// Start loading assets and call layout when promise resolves
		this.loadAssets().then(() => {
			this.createLayout()
		})
	}

	private async loadAssets(): Promise<void> {
		try {
			// Define assets to load
			const assetsToLoad = [
				'button.png',
				'intro.png',
			]

			// Load all assets and store the returned textures
			this.loadedAssets = await loadAssetsWithProgress(assetsToLoad, (progress) => {
				this.loadProgress = progress
				this.loadingText.text = `Loading... ${Math.round(progress * 100)}%`
			})

			// Check if required assets were loaded
			if (!this.loadedAssets['button.png'] || !this.loadedAssets['intro.png']) {
				throw new Error('Required assets failed to load')
			}

			// Loading complete
			this.createStartButton(this.loadedAssets['button.png'])
			this.createClickableImage(this.loadedAssets['intro.png'])
			this.isLoading = false
			this.loadingText.visible = false
		} catch (error) {
			console.error('Failed to load assets:', error)
			// Show error message and don't create any UI elements
			this.isLoading = false
			this.loadingText.text = 'Failed to load assets. Please refresh the page.'
			this.loadingText.style.fill = 0xff0000
		}
	}

	private createStartButton(buttonTexture: Texture): void {
		// Create button view with texture
		const buttonView = new Sprite(buttonTexture)
		
		// Create button text label
		const buttonText = new Text({ 
			text: 'Start', 
			style: { 
				fill: 0xffffff, 
				fontSize: 28, 
				fontWeight: 'bold',
				fontFamily: 'Arial',
				stroke: { color: 0x000000, width: 2 }
			} 
		})
		buttonText.anchor.set(0.5)
		
		// Add text to button - it will be automatically centered
		buttonView.addChild(buttonText)

		// Create Button component from @pixi/ui
		this.startBtn = new Button(buttonView)
		this.startBtn.onPress.connect(() => {
			if (this.onStartCallback) {
				this.onStartCallback()
			}
		})

		// Add the button's view to the overlay (Button wraps a view, not the Button itself)
		this.getOverlay().addChild(this.startBtn.view)
	}

	private createClickableImage(introTexture: Texture): void {
		this.clickableImage = new Sprite(introTexture)

		this.getOverlay().addChild(this.clickableImage)
		this.clickableImage.eventMode = 'static'
		this.clickableImage.cursor = 'pointer'
		this.clickableImage.on('pointertap', () => {
			if (this.onStartCallback) {
				this.onStartCallback()
			}
		})
	}

	onStart(callback: () => void): void {
		this.onStartCallback = callback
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

		// Center subtitle
		this.subtitle.anchor.set(0.5)
		this.subtitle.position.set(width / 2, height / 2 - 140)

		// Center loading text
		this.loadingText.anchor.set(0.5)
		this.loadingText.position.set(width / 2, height / 2 - 80)

		// Position clickable image
		if (this.clickableImage) {
			if ('anchor' in this.clickableImage && this.clickableImage.anchor) {
				this.clickableImage.anchor.set(0.5)
			}
			if ('position' in this.clickableImage) {
				this.clickableImage.position.set(width / 2, height / 2)
			}
		}

		// Position start button
		if (this.startBtn) {
			this.startBtn.view.x = width / 2
			this.startBtn.view.y = height / 2 + 200
			if (this.startBtn.view.anchor) {
				this.startBtn.view.anchor.set(0.5)
			}
		}
	}
}
