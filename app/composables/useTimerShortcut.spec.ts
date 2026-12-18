import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick } from 'vue'

import { useTimerShortcut } from './useTimerShortcut.ts'

const { toggleTimer } = vi.hoisted(() => ({
	toggleTimer: vi.fn<() => Promise<void>>(),
}))

vi.mock('./useTimerState.ts', () => ({
	useTimerState: () => ({ toggleTimer }),
}))

describe('useTimerShortcut', () => {
	afterEach(() => {
		cleanup()
		vi.resetAllMocks()
	})

	it('toggles the timer when Space is pressed', async () => {
		render(
			defineComponent({
				setup() {
					useTimerShortcut()
					return () => null
				},
			}),
		)

		globalThis.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ' }))
		await nextTick()

		expect(toggleTimer).toHaveBeenCalledOnce()
	})

	it('does not toggle the timer while typing in an input', async () => {
		render(
			defineComponent({
				setup() {
					useTimerShortcut()
					return () => null
				},
			}),
		)

		const input = document.createElement('input')
		document.body.append(input)
		input.focus()

		globalThis.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ' }))
		await nextTick()

		expect(toggleTimer).not.toHaveBeenCalled()
		input.remove()
	})
})
