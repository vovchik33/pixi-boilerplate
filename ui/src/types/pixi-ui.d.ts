// Type definitions for @pixi/ui
// Official types are located at node_modules/@pixi/ui/lib/src/index.d.ts
// The package.json incorrectly points to lib/index.d.ts which doesn't exist
// This declaration file provides the correct types based on the official source

declare module '@pixi/ui' {
	import { Container, FederatedPointerEvent } from 'pixi.js'
	import { Signal } from 'typed-signals'

	export class ButtonEvents {
		protected _isMouseIn: boolean
		protected _isDown: boolean
		onDown: Signal<(btn?: this, e?: FederatedPointerEvent) => void>
		onUp: Signal<(btn?: this, e?: FederatedPointerEvent) => void>
		onUpOut: Signal<(btn?: this, e?: FederatedPointerEvent) => void>
		onOut: Signal<(btn?: this, e?: FederatedPointerEvent) => void>
		onPress: Signal<(btn?: this, e?: FederatedPointerEvent) => void>
		onHover: Signal<(btn?: this, e?: FederatedPointerEvent) => void>
		constructor()
		get isDown(): boolean
	}

	export class Button extends ButtonEvents {
		protected _view: Container | undefined
		constructor(view?: Container)
		set view(view: Container)
		get view(): Container | undefined
		set enabled(enabled: boolean)
		get enabled(): boolean
	}

	export class ButtonContainer extends Container {
		button: Button
		onDown: Signal<(btn?: Button, e?: FederatedPointerEvent) => void>
		onUp: Signal<(btn?: Button, e?: FederatedPointerEvent) => void>
		onUpOut: Signal<(btn?: Button, e?: FederatedPointerEvent) => void>
		onOut: Signal<(btn?: Button, e?: FederatedPointerEvent) => void>
		onPress: Signal<(btn?: Button, e?: FederatedPointerEvent) => void>
		onHover: Signal<(btn?: Button, e?: FederatedPointerEvent) => void>
		constructor(view?: Container)
		set enabled(enabled: boolean)
		get enabled(): boolean
	}

	// Export other components - add as needed
	export class CheckBox extends Container {}
	export class CircularProgressBar extends Container {}
	export class Dialog extends Container {}
	export class DoubleSlider extends Container {}
	export class FancyButton extends Button {}
	export class Input extends Container {}
	export class List extends Container {}
	export class MaskedFrame extends Container {}
	export class ProgressBar extends Container {}
	export class RadioGroup extends Container {}
	export class ScrollBox extends Container {}
	export class Select extends Container {}
	export class Slider extends Container {}
	export class Switcher extends Container {}
}

