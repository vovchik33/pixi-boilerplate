import { Application, Container, Graphics, Text } from 'pixi.js'
import { GameStorage } from '../storage/game-storage'

export class ResultsScreen {
	private overlay: Container
	private title: Text
	private timeText: Text
	private movesText: Text
	private bestTimeText: Text
	private bestMovesText: Text
	private statsText: Text
	private playAgainBtn: Graphics
	private playAgainLabel: Text
	private dropResultsBtn: Graphics
	private dropResultsLabel: Text
	private onPlayAgainCallback: (() => void) | null = null
	private onDropResultsCallback: (() => void) | null = null

	constructor(app: Application) {
		this.overlay = new Container()
		app.stage.addChild(this.overlay)
		this.overlay.visible = false

		this.title = new Text({ text: 'Congratulations!', style: { fill: 0x8bc34a, fontSize: 48 } })
		this.timeText = new Text({ text: 'Time: 00:00', style: { fill: 0xffffff, fontSize: 24 } })
		this.movesText = new Text({ text: 'Moves: 0', style: { fill: 0xffffff, fontSize: 24 } })
		this.bestTimeText = new Text({ text: 'Best Time: --:--', style: { fill: 0xbdbdbd, fontSize: 20 } })
		this.bestMovesText = new Text({ text: 'Best Moves: --', style: { fill: 0xbdbdbd, fontSize: 20 } })
		this.statsText = new Text({ text: 'Games played: 0', style: { fill: 0x9e9e9e, fontSize: 18 } })
		
		this.playAgainBtn = new Graphics()
		this.playAgainLabel = new Text({ text: 'Play Again', style: { fill: 0x0e0e10, fontSize: 28 } })
		
		this.dropResultsBtn = new Graphics()
		this.dropResultsLabel = new Text({ text: 'Drop Results', style: { fill: 0xffffff, fontSize: 24 } })

		this.overlay.addChild(this.title, this.timeText, this.movesText, this.bestTimeText, this.bestMovesText, this.statsText, this.playAgainBtn, this.playAgainLabel, this.dropResultsBtn, this.dropResultsLabel)
		this.overlay.eventMode = 'static'

		this.playAgainBtn.eventMode = 'static'
		this.playAgainBtn.cursor = 'pointer'
		this.playAgainBtn.on('pointertap', () => {
			if (this.onPlayAgainCallback) {
				this.onPlayAgainCallback()
			}
		})

		this.dropResultsBtn.eventMode = 'static'
		this.dropResultsBtn.cursor = 'pointer'
		this.dropResultsBtn.on('pointertap', () => {
			if (this.onDropResultsCallback) {
				this.onDropResultsCallback()
			}
		})
	}

	public onPlayAgain(callback: () => void): void {
		this.onPlayAgainCallback = callback
	}

	public onDropResults(callback: () => void): void {
		this.onDropResultsCallback = callback
	}

	public show(completionTime: number, bestTime: number | null, moves: number = 0, bestMoves: number | null = null): void {
		this.timeText.text = `Time: ${this.formatTime(completionTime)}`
		this.movesText.text = `Moves: ${moves}`
		this.bestTimeText.text = bestTime ? `Best Time: ${this.formatTime(bestTime)}` : 'Best Time: --:--'
		this.bestMovesText.text = bestMoves ? `Best Moves: ${bestMoves}` : 'Best Moves: --'
		
		const totalGames = GameStorage.getTotalGames()
		const averageTime = GameStorage.getAverageTime(completionTime)
		let statsText = `Games played: ${totalGames}`
		if (averageTime) {
			statsText += ` | Avg: ${this.formatTime(averageTime)}`
		}
		this.statsText.text = statsText
		
		this.overlay.visible = true
	}

	public showWithoutCurrentTime(completionTime: number, bestTime: number | null, moves: number = 0, bestMoves: number | null = null): void {
		this.timeText.text = `Time: ${this.formatTime(completionTime)}`
		this.movesText.text = `Moves: ${moves}`
		this.bestTimeText.text = bestTime ? `Best Time: ${this.formatTime(bestTime)}` : 'Best Time: --:--'
		this.bestMovesText.text = bestMoves ? `Best Moves: ${bestMoves}` : 'Best Moves: --'
		
		const totalGames = GameStorage.getTotalGames()
		// Don't include current time in average calculation
		const averageTime = GameStorage.getAverageTime()
		let statsText = `Games played: ${totalGames}`
		if (averageTime) {
			statsText += ` | Avg: ${this.formatTime(averageTime)}`
		}
		this.statsText.text = statsText
		
		this.overlay.visible = true
	}

	public hide(): void {
		this.overlay.visible = false
	}

	private formatTime(seconds: number): string {
		const mins = Math.floor(seconds / 60)
		const secs = Math.floor(seconds % 60)
		const ms = Math.floor((seconds % 1) * 1000)
		return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`
	}

	public layout(app: Application): void {
		const overlayBg = new Graphics()
		overlayBg.clear().rect(0, 0, app.renderer.width, app.renderer.height).fill({ color: 0x000000, alpha: 0.8 })
		
		// Remove old background and add new one
		if (this.overlay.children[0] !== overlayBg) {
			this.overlay.removeChildAt(0)
			this.overlay.addChildAt(overlayBg, 0)
		}

		this.title.anchor.set(0.5)
		this.title.position.set(app.renderer.width / 2, app.renderer.height * 0.3)
		
		this.timeText.anchor.set(0.5)
		this.timeText.position.set(app.renderer.width / 2, this.title.y + 60)
		
		this.movesText.anchor.set(0.5)
		this.movesText.position.set(app.renderer.width / 2, this.timeText.y + 40)
		
		this.bestTimeText.anchor.set(0.5)
		this.bestTimeText.position.set(app.renderer.width / 2, this.movesText.y + 40)
		
		this.bestMovesText.anchor.set(0.5)
		this.bestMovesText.position.set(app.renderer.width / 2, this.bestTimeText.y + 30)
		
		this.statsText.anchor.set(0.5)
		this.statsText.position.set(app.renderer.width / 2, this.bestMovesText.y + 30)
		
		const btnW = 200, btnH = 64, r = 12
		this.playAgainBtn.clear().roundRect(0, 0, btnW, btnH, r).fill({ color: 0xffc107 })
		this.playAgainBtn.position.set(app.renderer.width / 2 - btnW / 2, this.statsText.y + 50)
		
		this.playAgainLabel.anchor.set(0.5)
		this.playAgainLabel.position.set(this.playAgainBtn.x + btnW / 2, this.playAgainBtn.y + btnH / 2)

		// Drop Results button (red)
		const dropBtnW = 180, dropBtnH = 50
		this.dropResultsBtn.clear().roundRect(0, 0, dropBtnW, dropBtnH, r).fill({ color: 0xf44336 })
		this.dropResultsBtn.position.set(app.renderer.width / 2 - dropBtnW / 2, this.playAgainBtn.y + 80)
		
		this.dropResultsLabel.anchor.set(0.5)
		this.dropResultsLabel.position.set(this.dropResultsBtn.x + dropBtnW / 2, this.dropResultsBtn.y + dropBtnH / 2)
	}
}
