import { useActiveElement, useMagicKeys } from '@vueuse/core'
import { watch } from 'vue'

import { useTimerState } from './useTimerState.ts'

function isEditableElement(element: Element | null | undefined): boolean {
	if (!element) return false

	return (
		element.tagName === 'INPUT' ||
		element.tagName === 'TEXTAREA' ||
		element.tagName === 'SELECT' ||
		(element instanceof HTMLElement && element.isContentEditable)
	)
}

export function useTimerShortcut(): void {
	const { toggleTimer } = useTimerState()
	const activeElement = useActiveElement()
	const keys = useMagicKeys({
		passive: false,
		onEventFired(event) {
			if (event.code !== 'Space') return
			if (isEditableElement(event.target instanceof Element ? event.target : null)) return

			event.preventDefault()
		},
	})

	watch(
		() => keys.space?.value ?? false,
		(isPressed) => {
			if (!isPressed || isEditableElement(activeElement.value)) return

			void toggleTimer()
		},
	)
}
