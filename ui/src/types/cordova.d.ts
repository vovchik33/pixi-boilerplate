// Type definitions for Cordova
interface Cordova {
	exec: (success: Function, fail: Function, service: string, action: string, args?: any[]) => void
	[key: string]: any
}

interface Window {
	cordova?: Cordova
}

