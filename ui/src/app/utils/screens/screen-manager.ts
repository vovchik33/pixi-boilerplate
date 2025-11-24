import { Application } from 'pixi.js'
import { BaseScreen } from './base-screen'

export enum ScreenType {
	INTRO = 'intro',
	LOBBY = 'lobby',
	MAIN = 'main',
	RESULTS = 'results'
}

export type ScreenEventHandler = (screen: BaseScreen, type: ScreenType) => void

export class ScreenManager {
	private app: Application
	private screens: Map<ScreenType, BaseScreen> = new Map()
	private onInitHandlers: Map<ScreenType, ScreenEventHandler> = new Map()
	private onCompleteHandlers: Map<ScreenType, ScreenEventHandler> = new Map()
	private currentScreen: ScreenType | null = null
	private transitionDuration: number = 300

	constructor(app: Application) {
		this.app = app
	}

	/**
	 * Register a screen with the manager
	 * All screens are hidden by default
	 * @param type - Screen type to register
	 * @param screen - Screen instance
	 */
	register(type: ScreenType, screen: BaseScreen): void {
		this.screens.set(type, screen)
		// Ensure all screens start hidden
		screen.hide(0)
	}

	/**
	 * Start the screen manager by showing the intro screen
	 * Can be called manually to show intro screen
	 */
	start(): void {
		if (this.screens.has(ScreenType.INTRO) && this.currentScreen === null) {
			this.show(ScreenType.INTRO, 0) // Show immediately without animation on startup
		}
	}

	/**
	 * Show a specific screen and hide the current one
	 * @param type - Screen type to show
	 * @param duration - Optional transition duration (overrides default)
	 */
	show(type: ScreenType, duration?: number): void {
		const screen = this.screens.get(type)
		if (!screen) {
			console.error(`Screen ${type} not registered`)
			return
		}

		// Complete and hide current screen if exists
		if (this.currentScreen && this.currentScreen !== type) {
			const currentScreenInstance = this.screens.get(this.currentScreen)
			if (currentScreenInstance) {
				// Call complete before hiding
				currentScreenInstance.complete()
				
				// Call onComplete handler if registered
				const onCompleteHandler = this.onCompleteHandlers.get(this.currentScreen)
				if (onCompleteHandler) {
					onCompleteHandler(currentScreenInstance, this.currentScreen)
				}
				
				currentScreenInstance.hide(duration ?? this.transitionDuration)
			}
		}

		// Initialize and show new screen
		this.currentScreen = type
		
		// Call init before showing
		screen.init()
		
		// Call onInit handler if registered
		const onInitHandler = this.onInitHandlers.get(type)
		if (onInitHandler) {
			onInitHandler(screen, type)
		}
		
		screen.show(duration ?? this.transitionDuration)
	}

	/**
	 * Hide a specific screen
	 * @param type - Screen type to hide
	 * @param duration - Optional transition duration
	 */
	hide(type: ScreenType, duration?: number): void {
		const screen = this.screens.get(type)
		if (screen) {
			// Call complete before hiding
			screen.complete()
			
			// Call onComplete handler if registered
			const onCompleteHandler = this.onCompleteHandlers.get(type)
			if (onCompleteHandler) {
				onCompleteHandler(screen, type)
			}
			
			screen.hide(duration ?? this.transitionDuration)
			if (this.currentScreen === type) {
				this.currentScreen = null
			}
		}
	}

	/**
	 * Register an onInit event handler for a specific screen
	 * @param type - Screen type
	 * @param handler - Handler function called when screen is initialized
	 */
	onInit(type: ScreenType, handler: ScreenEventHandler): void {
		this.onInitHandlers.set(type, handler)
	}

	/**
	 * Register an onComplete event handler for a specific screen
	 * @param type - Screen type
	 * @param handler - Handler function called when screen is completed
	 */
	onComplete(type: ScreenType, handler: ScreenEventHandler): void {
		this.onCompleteHandlers.set(type, handler)
	}

	/**
	 * Remove an onInit event handler for a specific screen
	 * @param type - Screen type
	 */
	removeOnInit(type: ScreenType): void {
		this.onInitHandlers.delete(type)
	}

	/**
	 * Remove an onComplete event handler for a specific screen
	 * @param type - Screen type
	 */
	removeOnComplete(type: ScreenType): void {
		this.onCompleteHandlers.delete(type)
	}

	/**
	 * Get the currently visible screen
	 */
	getCurrentScreen(): ScreenType | null {
		return this.currentScreen
	}

	/**
	 * Check if a specific screen is visible
	 */
	isVisible(type: ScreenType): boolean {
		const screen = this.screens.get(type)
		return screen ? screen.getVisible() : false
	}

	/**
	 * Set default transition duration for all screen changes
	 */
	setTransitionDuration(duration: number): void {
		this.transitionDuration = duration
	}

	/**
	 * Update layout for all screens (call in game loop)
	 */
	updateLayout(): void {
		this.screens.forEach(screen => {
			screen.createLayout()
		})
	}

	/**
	 * Hide all screens
	 */
	hideAll(duration?: number): void {
		this.screens.forEach((screen, type) => {
			// Call complete before hiding
			screen.complete()
			
			// Call onComplete handler if registered
			const onCompleteHandler = this.onCompleteHandlers.get(type)
			if (onCompleteHandler) {
				onCompleteHandler(screen, type)
			}
			
			screen.hide(duration ?? this.transitionDuration)
		})
		this.currentScreen = null
	}
}

