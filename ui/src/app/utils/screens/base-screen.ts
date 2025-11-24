import { Application, Container } from 'pixi.js'

export abstract class BaseScreen {
	protected app: Application
	protected overlay: Container
	private isVisibleState: boolean = false
	private showDuration: number = 300 // Default 300ms
	private hideDuration: number = 300 // Default 300ms

	constructor(app: Application) {
		this.app = app
		this.overlay = new Container()
		this.overlay.visible = false
		this.overlay.alpha = 0
		app.stage.addChild(this.overlay)
	}

	/**
	 * Show the screen with optional fade-in animation
	 * @param duration - Animation duration in milliseconds (default: 300ms)
	 */
	show(duration?: number): void {
		if (this.isVisibleState) return

		const animDuration = duration ?? this.showDuration
		this.isVisibleState = true
		this.overlay.visible = true

		if (animDuration > 0) {
			// Fade in animation
			this.overlay.alpha = 0
			this.animateAlpha(0, 1, animDuration)
		} else {
			this.overlay.alpha = 1
		}

		this.onShow()
	}

	/**
	 * Hide the screen with optional fade-out animation
	 * @param duration - Animation duration in milliseconds (default: 300ms)
	 */
	hide(duration?: number): void {
		if (!this.isVisibleState) return

		const animDuration = duration ?? this.hideDuration
		this.isVisibleState = false

		if (animDuration > 0) {
			// Fade out animation
			this.animateAlpha(1, 0, animDuration, () => {
				this.overlay.visible = false
			})
		} else {
			this.overlay.alpha = 0
			this.overlay.visible = false
		}

		this.onHide()
	}

	/**
	 * Set the default show animation duration
	 */
	setShowDuration(duration: number): void {
		this.showDuration = duration
	}

	/**
	 * Set the default hide animation duration
	 */
	setHideDuration(duration: number): void {
		this.hideDuration = duration
	}

	/**
	 * Check if screen is currently visible
	 */
	getVisible(): boolean {
		return this.isVisibleState
	}

	/**
	 * Get the overlay container
	 */
	getOverlay(): Container {
		return this.overlay
	}

	/**
	 * Called when screen is shown (override in subclasses)
	 */
	protected onShow(): void {
		// Override in subclasses if needed
	}

	/**
	 * Called when screen is hidden (override in subclasses)
	 */
	protected onHide(): void {
		// Override in subclasses if needed
	}

	/**
	 * Initialize the screen - called before showing
	 * Must be implemented by subclasses
	 */
	abstract init(): void

	/**
	 * Complete the screen - called before hiding
	 * Must be implemented by subclasses
	 */
	abstract complete(): void

	/**
	 * Layout method - must be implemented by subclasses
	 */
	abstract createLayout(): void

	/**
	 * Animate alpha value
	 */
	private animateAlpha(from: number, to: number, duration: number, onComplete?: () => void): void {
		const startTime = Date.now()
		const startAlpha = from
		const deltaAlpha = to - from

		const animate = () => {
			const elapsed = Date.now() - startTime
			const progress = Math.min(elapsed / duration, 1)
			
			// Ease out cubic for smooth animation
			const easedProgress = 1 - Math.pow(1 - progress, 3)
			this.overlay.alpha = startAlpha + deltaAlpha * easedProgress

			if (progress < 1) {
				requestAnimationFrame(animate)
			} else {
				if (onComplete) {
					onComplete()
				}
			}
		}

		animate()
	}
}

