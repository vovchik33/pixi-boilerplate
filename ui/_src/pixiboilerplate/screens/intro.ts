import { Application, Container, Graphics, Text, Sprite, Assets } from 'pixi.js'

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
	private isTablet: boolean = false

	constructor(app: Application) {
		this.overlay = new Container()
		app.stage.addChild(this.overlay)

		// Detect if running on tablet
		this.isTablet = this.detectTablet()
		console.log('Device type:', this.isTablet ? 'Tablet' : 'Mobile/Desktop')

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

		// Add window resize event listener
		this.setupResizeListener()

		// Load button image
		this.loadButtonImage()
	}

	private async loadButtonImage(): Promise<void> {
		try {
			console.log('Loading button image...')
			const texture = await loadAsset('button-2.png')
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
		
		console.log('Tablet detection:', {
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
			console.log('IntroScreen: Window resize detected, scheduling layout...')
			this.needsLayout = true
		})
		
		// Also listen for orientation change events
		window.addEventListener('orientationchange', () => {
			console.log('IntroScreen: Orientation change detected, scheduling layout...')
			// Add a small delay to let the viewport stabilize
			setTimeout(() => {
				this.needsLayout = true
			}, 100)
		})
	}

	public onStart(callback: () => void): void {
		this.onStartCallback = callback
	}

	public show(): void {
		this.showTime = Date.now()
		this.overlay.visible = true
		// Force layout when screen is shown, but with a delay to ensure viewport is initialized
		setTimeout(() => {
			this.needsLayout = true
			console.log('Intro screen: shown, needsLayout set to true after delay')
		}, 100) // 100ms delay to let viewport initialize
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
		
		console.log('Intro screen: layout called with viewport', currentWidth, 'x', currentHeight)
		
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
			console.log('Intro screen: performing layout because needsLayout is true')
			this.performLayout(app)
			this.needsLayout = false
		}
		
		// If screen is visible but layout hasn't run yet, force it
		if (this.overlay.visible && !this.needsLayout && (currentWidth > 0 && currentHeight > 0)) {
			console.log('Intro screen: screen visible with valid viewport, forcing layout')
			this.performLayout(app)
		}
	}

	private performLayout(app: Application): void {
		console.log('Intro screen: performing layout with dimensions', app.renderer.width, 'x', app.renderer.height)
		
		// Check if viewport has zero size
		if (app.renderer.width === 0 || app.renderer.height === 0) {
			console.log('Intro screen: viewport has zero size, skipping layout')
			return
		}
		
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
			console.log('Intro screen: positioning button, current position:', this.startBtn.position.x, this.startBtn.position.y)
			
			// Calculate button size based on device type, screen dimensions and orientation
			const isPortrait = app.renderer.height > app.renderer.width
			const screenWidth = app.renderer.width
			const screenHeight = app.renderer.height
			
			// Use different sizing for tablet vs mobile and portrait vs landscape
			let targetWidth: number
			if (this.isTablet) {
				// Tablet sizing - larger buttons
				if (isPortrait) {
					// Tablet portrait: 25% of screen width, max 400px
					targetWidth = Math.min(screenWidth * 0.25, 400)
				} else {
					// Tablet landscape: 20% of screen width, max 350px
					targetWidth = Math.min(screenWidth * 0.2, 350)
				}
			} else {
				// Mobile/Desktop sizing
				if (isPortrait) {
					// Mobile portrait: 30% of screen width, max 300px
					targetWidth = Math.min(screenWidth * 0.3, 300)
				} else {
					// Mobile landscape: 20% of screen width, max 250px
					targetWidth = Math.min(screenWidth * 0.2, 250)
				}
			}
			
			console.log(`Intro screen: ${this.isTablet ? 'tablet' : 'mobile'} ${isPortrait ? 'portrait' : 'landscape'} mode, button width: ${targetWidth}px`)
			
			// Scale button to target width while maintaining aspect ratio
			const scale = targetWidth / this.startBtn.texture.width
			this.startBtn.scale.set(scale)
			
			// Center button
			this.startBtn.anchor.set(0.5)
			const buttonY = this.subtitle.y + 48 + (this.startBtn.texture.height * scale) / 2
			this.startBtn.position.set(app.renderer.width / 2, buttonY)
			
			console.log(`Intro screen: button positioned at (${app.renderer.width / 2}, ${buttonY}) with scale ${scale.toFixed(2)}`)
			
			// Position label on button and scale text size
			this.startLabel.anchor.set(0.5)
			this.startLabel.position.set(this.startBtn.x, this.startBtn.y)
			
			// Scale label text size based on button size
			const baseFontSize = 28
			const scaledFontSize = Math.max(20, Math.floor(baseFontSize * scale))
			this.startLabel.style.fontSize = scaledFontSize
			
			console.log(`Intro screen: label font size scaled to ${scaledFontSize}px (scale: ${scale.toFixed(2)})`)
		} else {
			console.log('Intro screen: no button to position')
		}
	}
}
