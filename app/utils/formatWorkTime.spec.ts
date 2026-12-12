import { describe, expect, it } from 'vitest'

import { formatWorkTime } from './formatWorkTime.ts'

describe('formatWorkTime', () => {
	it.each([
		[0, '0m'],
		[29_000, '<1m'],
		[119_999, '1m'],
		[3_660_000, '1h 01m'],
		[90_000_000, '25h 00m'],
	] as const)('formats %i ms as %s', (duration, expected) => {
		expect(formatWorkTime(duration)).toBe(expected)
	})
})
