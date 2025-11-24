/**
 * Simple storage utility for game data
 * Uses localStorage for web and can be extended for native storage
 */
export class GameStorage {
	private static readonly STORAGE_KEY_PREFIX = 'game_'

	/**
	 * Save a value to storage
	 */
	static set(key: string, value: any): void {
		try {
			const storageKey = this.STORAGE_KEY_PREFIX + key
			localStorage.setItem(storageKey, JSON.stringify(value))
		} catch (error) {
			console.error('Failed to save to storage:', error)
		}
	}

	/**
	 * Get a value from storage
	 */
	static get<T>(key: string, defaultValue?: T): T | null {
		try {
			const storageKey = this.STORAGE_KEY_PREFIX + key
			const item = localStorage.getItem(storageKey)
			if (item === null) {
				return defaultValue ?? null
			}
			return JSON.parse(item) as T
		} catch (error) {
			console.error('Failed to read from storage:', error)
			return defaultValue ?? null
		}
	}

	/**
	 * Remove a value from storage
	 */
	static remove(key: string): void {
		try {
			const storageKey = this.STORAGE_KEY_PREFIX + key
			localStorage.removeItem(storageKey)
		} catch (error) {
			console.error('Failed to remove from storage:', error)
		}
	}

	/**
	 * Clear all game data
	 */
	static clearAll(): void {
		try {
			const keys = Object.keys(localStorage)
			keys.forEach(key => {
				if (key.startsWith(this.STORAGE_KEY_PREFIX)) {
					localStorage.removeItem(key)
				}
			})
		} catch (error) {
			console.error('Failed to clear storage:', error)
		}
	}

	/**
	 * Save best score for a stage
	 */
	static saveBestScore(stageId: number, score: number): void {
		const currentBest = this.getBestScore(stageId)
		if (!currentBest || score > currentBest) {
			this.set(`stage_${stageId}_best_score`, score)
		}
	}

	/**
	 * Get best score for a stage
	 */
	static getBestScore(stageId: number): number | null {
		return this.get<number>(`stage_${stageId}_best_score`)
	}

	/**
	 * Save best time for a stage
	 */
	static saveBestTime(stageId: number, time: number): void {
		const currentBest = this.getBestTime(stageId)
		if (!currentBest || time < currentBest) {
			this.set(`stage_${stageId}_best_time`, time)
		}
	}

	/**
	 * Get best time for a stage
	 */
	static getBestTime(stageId: number): number | null {
		return this.get<number>(`stage_${stageId}_best_time`)
	}

	/**
	 * Mark stage as completed
	 */
	static markStageCompleted(stageId: number): void {
		this.set(`stage_${stageId}_completed`, true)
		// Unlock next stage
		this.set(`stage_${stageId + 1}_unlocked`, true)
	}

	/**
	 * Check if stage is completed
	 */
	static isStageCompleted(stageId: number): boolean {
		return this.get<boolean>(`stage_${stageId}_completed`) ?? false
	}

	/**
	 * Check if stage is unlocked
	 */
	static isStageUnlocked(stageId: number): boolean {
		if (stageId === 1) return true // First stage is always unlocked
		return this.get<boolean>(`stage_${stageId}_unlocked`) ?? false
	}
}

