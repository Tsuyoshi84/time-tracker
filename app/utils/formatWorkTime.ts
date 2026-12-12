/** Compact elapsed time for summaries and saved sessions. */
export function formatWorkTime(milliseconds: number): string {
	if (milliseconds <= 0) return '0m'
	if (milliseconds < 60_000) return '<1m'

	const minutes = Math.floor(milliseconds / 60_000)
	const hours = Math.floor(minutes / 60)
	return hours ? `${hours}h ${String(minutes % 60).padStart(2, '0')}m` : `${minutes}m`
}
