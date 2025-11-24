import { Application } from 'pixi.js'
import { IntroScreen } from './screens/intro'
import { LobbyScreen, Stage } from './screens/lobby'
import { MainScreen, GameResult } from './screens/main'
import { ResultsScreen } from './screens/results'
import { GameStorage } from './storage/game-storage'
import { ScreenManager, ScreenType } from './utils/screens/screen-manager'

let app: Application | null = null

/**
 * Initialize and start the Pixi.js application
 */
export async function bootstrap(): Promise<void> {
	// Get the app container element
	const container = document.getElementById('app')
	if (!container) {
		throw new Error('App container element not found')
	}

	// Create Pixi.js application
	app = new Application()

	// Initialize the application
	await app.init({
		width: window.innerWidth,
		height: window.innerHeight,
		backgroundColor: 0x0e0e10,
		resolution: window.devicePixelRatio || 1,
		autoDensity: true,
		antialias: true,
	})

	// Append the canvas to the container
	container.appendChild(app.canvas)

	// Handle window resize
	window.addEventListener('resize', () => {
		if (app) {
			app.renderer.resize(window.innerWidth, window.innerHeight)
		}
	})

	// Handle orientation change
	window.addEventListener('orientationchange', () => {
		setTimeout(() => {
			if (app) {
				app.renderer.resize(window.innerWidth, window.innerHeight)
			}
		}, 100)
	})

	// Wait for Cordova deviceready event if available
	if (window.cordova) {
		document.addEventListener('deviceready', onDeviceReady, false)
	} else {
		// If not Cordova, start immediately
		onDeviceReady()
	}

	function onDeviceReady() {
		console.log('Application ready')
		initApp()
	}

	function initApp() {
		if (!app) return

		// Create screen manager
		const screenManager = new ScreenManager(app)
		
		// Set default transition duration (300ms)
		screenManager.setTransitionDuration(300)

		// Initialize screens
		const introScreen = new IntroScreen(app)
		const lobbyScreen = new LobbyScreen(app)
		const mainScreen = new MainScreen(app)
		const resultsScreen = new ResultsScreen(app)

		// Register screens with manager
		// All screens are hidden by default
		screenManager.register(ScreenType.INTRO, introScreen)
		screenManager.register(ScreenType.LOBBY, lobbyScreen)
		screenManager.register(ScreenType.MAIN, mainScreen)
		screenManager.register(ScreenType.RESULTS, resultsScreen)

		// Start with intro screen (explicitly show it)
		screenManager.start()

		// Register event handlers for screens
		screenManager.onInit(ScreenType.INTRO, (screen, type) => {
			console.log(`Initializing ${type} screen`)
		})

		screenManager.onInit(ScreenType.LOBBY, async (screen, type) => {
			console.log(`Initializing ${type} screen`)
			await updateLobbyStages()
		})

		screenManager.onInit(ScreenType.MAIN, (screen, type) => {
			console.log(`Initializing ${type} screen`)
		})

		screenManager.onInit(ScreenType.RESULTS, (screen, type) => {
			console.log(`Initializing ${type} screen`)
		})

		screenManager.onComplete(ScreenType.INTRO, (screen, type) => {
			console.log(`Completing ${type} screen`)
		})

		screenManager.onComplete(ScreenType.LOBBY, (screen, type) => {
			console.log(`Completing ${type} screen`)
		})

		screenManager.onComplete(ScreenType.MAIN, (screen, type) => {
			console.log(`Completing ${type} screen`)
		})

		screenManager.onComplete(ScreenType.RESULTS, (screen, type) => {
			console.log(`Completing ${type} screen`)
		})

		// Load stages from storage
		const loadStages = (): Stage[] => {
			const stages: Stage[] = []
			for (let i = 1; i <= 3; i++) {
				stages.push({
					id: i,
					name: `Stage ${i}`,
					unlocked: GameStorage.isStageUnlocked(i),
					completed: GameStorage.isStageCompleted(i),
					bestScore: GameStorage.getBestScore(i) ?? undefined,
				})
			}
			return stages
		}

		// Update lobby stages
		const updateLobbyStages = async () => {
			await lobbyScreen.setStages(loadStages())
		}

		// Intro screen is automatically shown when registered
		// If you need to manually start, you can call: screenManager.start()

		// Intro screen -> Lobby screen
		introScreen.onStart(() => {
			screenManager.show(ScreenType.LOBBY)
		})

		// Lobby screen -> Main screen
		lobbyScreen.onStageSelect((stageId: number) => {
			mainScreen.startGame(stageId)
			screenManager.show(ScreenType.MAIN)
		})

		// Main screen -> Results screen (when image is clicked)
		mainScreen.onComplete(() => {
			if (screenManager.isVisible(ScreenType.MAIN)) {
				const gameResult = mainScreen.completeGame()
				const currentStage = mainScreen.getCurrentStage()
				
				// Save results
				if (gameResult.score > 0) {
					GameStorage.saveBestScore(currentStage, gameResult.score)
				}
				if (gameResult.time > 0) {
					GameStorage.saveBestTime(currentStage, gameResult.time)
				}
				if (gameResult.completed) {
					GameStorage.markStageCompleted(currentStage)
				}

				const bestScore = GameStorage.getBestScore(currentStage) ?? undefined
				const bestTime = GameStorage.getBestTime(currentStage) ?? undefined

				resultsScreen.showResults(gameResult, bestScore, bestTime)
				screenManager.show(ScreenType.RESULTS)
			}
		})

		// Results screen -> Lobby screen (restart)
		resultsScreen.onRestart(async () => {
			await updateLobbyStages()
			screenManager.show(ScreenType.LOBBY)
		})

		// Game loop - update screens and layout
		app.ticker.add(() => {
			// Update main screen
			mainScreen.update()

			// Update layout for all screens
			screenManager.updateLayout()
		})
	}
}
