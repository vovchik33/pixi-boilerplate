export interface GameResult {
	time: number
	date: number
	moves: number
}

export class GameStorage {
	private static readonly BEST_TIME_KEY = 'pixiboilerplate-best-time'
	private static readonly GAME_HISTORY_KEY = 'pixiboilerplate-history'
	private static readonly MAX_HISTORY = 50

	public static getBestTime(): number | null {
		const stored = localStorage.getItem(this.BEST_TIME_KEY)
		return stored ? parseFloat(stored) : null
	}

	public static setBestTime(time: number): void {
		const currentBest = this.getBestTime()
		if (currentBest === null || time < currentBest) {
			localStorage.setItem(this.BEST_TIME_KEY, time.toString())
		}
	}

	public static getBestMoves(): number | null {
		const history = this.getGameHistory()
		
		// Filter out results with 0 moves (reaction time tests)
		const puzzleResults = history.filter(result => result.moves > 0)
		console.log("Puzzle results for best moves calculation:", puzzleResults)
		
		if (puzzleResults.length === 0) {
			console.log("No puzzle games found, best moves: null")
			return null
		}
		
		// Find the minimum moves from puzzle games
		const bestMoves = Math.min(...puzzleResults.map(result => result.moves))
		console.log("Best moves calculated from history:", bestMoves)
		return bestMoves
	}

	public static getGameHistory(): GameResult[] {
		const stored = localStorage.getItem(this.GAME_HISTORY_KEY)
		if (!stored) {
			console.log("Game History: [] (empty)")
			return []
		}
		
		try {
			const history = JSON.parse(stored)
			const result = Array.isArray(history) ? history : []
			console.log("Game History:", result)
			return result
		} catch {
			console.log("Game History: [] (parse error)")
			return []
		}
	}

	public static addGameResult(result: GameResult): void {
		const history = this.getGameHistory()
		history.unshift(result) // Add to beginning
		
		// Keep only the most recent games
		if (history.length > this.MAX_HISTORY) {
			history.splice(this.MAX_HISTORY)
		}
		
		console.log("Adding game result:", result)
		console.log("Updated history:", history)
		localStorage.setItem(this.GAME_HISTORY_KEY, JSON.stringify(history))
	}

	public static getAverageTime(currentTime?: number): number | null {
		const history = this.getGameHistory()
		
		// Use only the last 2 results for average calculation
		const recentResults = history.slice(0, 2)
		console.log("Recent results for average (last 2):", recentResults)
		
		// Calculate total time including current time if provided
		let totalTime = recentResults.reduce((sum, result) => sum + result.time, 0)
		let count = recentResults.length
		
		if (currentTime !== undefined) {
			console.log("Including current time in average:", currentTime)
			totalTime += currentTime
			count += 1
		}
		
		const average = count > 0 ? totalTime / count : null
		console.log("Average calculation:", { totalTime, count, average })
		
		// Return null only if no data at all (no recent results and no current time)
		return average
	}

	public static getTotalGames(): number {
		return this.getGameHistory().length
	}

	public static clearAllData(): void {
		console.log("Clearing all game data")
		localStorage.removeItem(this.BEST_TIME_KEY)
		localStorage.removeItem(this.GAME_HISTORY_KEY)
		console.log("Game data cleared")
	}
}
