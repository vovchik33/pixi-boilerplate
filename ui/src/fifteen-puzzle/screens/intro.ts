import { Application, Container, Graphics, Text, Sprite, Assets } from 'pixi.js'

export class IntroScreen {
	private overlay: Container
	private title: Text
	private subtitle: Text
	private startBtn: Sprite | null = null
	private startLabel: Text
	private onStartCallback: (() => void) | null = null
	private showTime: number = 0
	private lastOrientation: boolean = false
	private lastWidth: number = 0
	private lastHeight: number = 0
	private orientationChangeTimeout: number | null = null
	private needsLayout: boolean = false

	constructor(app: Application) {
		this.overlay = new Container()
		app.stage.addChild(this.overlay)

		this.title = new Text({ text: '15 Puzzle', style: { fill: 0xffffff, fontSize: 56 } })
		this.subtitle = new Text({ text: 'Arrange tiles 1..15', style: { fill: 0xbdbdbd, fontSize: 24 } })
		this.startLabel = new Text({ 
			text: 'Start', 
			style: { 
				fill: 0xffffff, 
				fontSize: 28, 
				fontWeight: 'bold',
				stroke: { color: 0x000000, width: 2 }
			} 
		})

		this.overlay.addChild(this.title, this.subtitle)
		this.overlay.eventMode = 'static'

		// Load button image
		this.loadButtonImage()
	}

	private async loadButtonImage(): Promise<void> {
		try {
			console.log('Loading button image...')
			const texture = await Assets.load('./src/fifteen-puzzle/assets/button-2.png')
			this.startBtn = new Sprite(texture)
			
			// Add button to overlay
			this.overlay.addChild(this.startBtn)
			
			// Add label on top of button
			this.overlay.addChild(this.startLabel)
			
			// Set up button interaction
			this.startBtn.eventMode = 'static'
			this.startBtn.cursor = 'pointer'
			this.startBtn.on('pointertap', () => {
				if (this.onStartCallback) {
					this.onStartCallback()
				}
			})
			
			console.log('Button image loaded successfully')
		} catch (error) {
			console.error('Failed to load button image:', error)
			
			// Fallback to graphics button
			const graphics = new Graphics()
			graphics.roundRect(0, 0, 200, 64, 12).fill({ color: 0xffc107 })
			this.startBtn = graphics as any
			this.overlay.addChild(this.startBtn)
			
			// Add label on top of button
			this.overlay.addChild(this.startLabel)
			
			this.startBtn.eventMode = 'static'
			this.startBtn.cursor = 'pointer'
			this.startBtn.on('pointertap', () => {
				if (this.onStartCallback) {
					this.onStartCallback()
				}
			})
		}
	}

	public onStart(callback: () => void): void {
		this.onStartCallback = callback
	}

	public show(): void {
		this.showTime = Date.now()
		this.overlay.visible = true
	}

	public hide(): void {
		this.overlay.visible = false
	}

	public getElapsedTime(): number {
		return (Date.now() - this.showTime) / 1000
	}

	public layout(app: Application): void {
		// Check for viewport changes (size or orientation)
		const currentWidth = app.renderer.width
		const currentHeight = app.renderer.height
		const currentOrientation = currentWidth > currentHeight
		
		const sizeChanged = currentWidth !== this.lastWidth || currentHeight !== this.lastHeight
		const orientationChanged = currentOrientation !== this.lastOrientation
		
		if (sizeChanged || orientationChanged) {
			console.log('Intro screen: viewport changed, scheduling layout...')
			this.lastWidth = currentWidth
			this.lastHeight = currentHeight
			this.lastOrientation = currentOrientation
			
			// Clear any existing timeout
			if (this.orientationChangeTimeout) {
				clearTimeout(this.orientationChangeTimeout)
			}
			
			// Add delay for orientation changes to let viewport stabilize
			if (orientationChanged) {
				console.log('Intro screen: orientation changed, waiting for viewport to stabilize...')
				this.needsLayout = true
				this.orientationChangeTimeout = setTimeout(() => {
					console.log('Intro screen: viewport stabilized, recalculating layout...')
					this.performLayout(app)
					this.orientationChangeTimeout = null
				}, 300) // 300ms delay
				return
			} else {
				// For size changes (not orientation), layout immediately
				this.needsLayout = true
			}
		}

		// Perform layout if needed
		if (this.needsLayout) {
			this.performLayout(app)
			this.needsLayout = false
		}
	}

	private performLayout(app: Application): void {
		console.log('Intro screen: performing layout with dimensions', app.renderer.width, 'x', app.renderer.height)
		
		const overlayBg = new Graphics()
		overlayBg.clear().rect(0, 0, app.renderer.width, app.renderer.height).fill({ color: 0x000000, alpha: 0.6 })
		
		// Remove old background and add new one
		if (this.overlay.children[0] !== overlayBg) {
			this.overlay.removeChildAt(0)
			this.overlay.addChildAt(overlayBg, 0)
		}

		this.title.anchor.set(0.5)
		this.title.position.set(app.renderer.width / 2, app.renderer.height * 0.35)
		
		this.subtitle.anchor.set(0.5)
		this.subtitle.position.set(app.renderer.width / 2, this.title.y + 48)
		
		// Position button
		if (this.startBtn) {
			// Calculate button size based on screen dimensions and orientation
			const isPortrait = app.renderer.height > app.renderer.width
			const screenWidth = app.renderer.width
			const screenHeight = app.renderer.height
			
			// Use different sizing for portrait vs landscape
			let targetWidth: number
			if (isPortrait) {
				// In portrait, use a larger button (30% of screen width, max 300px)
				targetWidth = Math.min(screenWidth * 0.3, 300)
			} else {
				// In landscape, use a smaller button (20% of screen width, max 250px)
				targetWidth = Math.min(screenWidth * 0.2, 250)
			}
			
			console.log(`Intro screen: ${isPortrait ? 'portrait' : 'landscape'} mode, button width: ${targetWidth}px`)
			
			// Scale button to target width while maintaining aspect ratio
			const scale = targetWidth / this.startBtn.texture.width
			this.startBtn.scale.set(scale)
			
			// Center button
			this.startBtn.anchor.set(0.5)
			this.startBtn.position.set(app.renderer.width / 2, this.subtitle.y + 48 + (this.startBtn.texture.height * scale) / 2)
			
			// Position label on button and scale text size
			this.startLabel.anchor.set(0.5)
			this.startLabel.position.set(this.startBtn.x, this.startBtn.y)
			
			// Scale label text size based on button size
			const baseFontSize = 28
			const scaledFontSize = Math.max(20, Math.floor(baseFontSize * scale))
			this.startLabel.style.fontSize = scaledFontSize
			
			console.log(`Intro screen: label font size scaled to ${scaledFontSize}px (scale: ${scale.toFixed(2)})`)
		}
	}
}
