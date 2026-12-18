<script setup lang="ts">
/**
 * TimerDisplay shows the current session timer, today's total time, and timer controls.
 */

import type { Milliseconds } from '~/types/index.ts'
import { formatDuration } from '~/utils/formatDuration.ts'
import { formatWorkTime } from '~/utils/formatWorkTime.ts'

withDefaults(
	defineProps<{
		/** Indicates if the timer is currently running. */
		isRunning: boolean
		/** Duration of the current session in milliseconds. */
		currentSessionDuration: Milliseconds
		/** Total duration for today in milliseconds. */
		todaysTotalDuration: Milliseconds
		/** Total duration for this week in milliseconds. */
		weekTotalDuration: Milliseconds
	}>(),
	{},
)

defineEmits<{
	toggleTimer: []
}>()
</script>

<template>
	<section>
		<h2 class="text-lg font-semibold leading-8">Current session</h2>
		<div class="my-6 text-6xl tracking-tight tabular-nums font-semibold">
			{{ formatDuration(currentSessionDuration) }}
		</div>
		<UButton
			class="w-full justify-center transition-colors duration-150 motion-reduce:transition-none"
			:label="isRunning ? 'Stop' : 'Start'"
			:icon="isRunning ? 'i-lucide-square' : 'i-lucide-play'"
			:variant="isRunning ? 'soft' : 'solid'"
			size="xl"
			@click="$emit('toggleTimer')"
		/>
		<p class="mt-3 text-center text-sm text-toned">
			Press <kbd class="rounded border border-default px-1.5 py-0.5 font-mono">Space</kbd>
			to start or stop
		</p>
		<dl class="grid grid-cols-2 border-t border-default mt-6 pt-5 tabular-nums">
			<div>
				<dt class="text-sm text-toned">Today</dt>
				<dd class="mt-1 text-2xl font-semibold">{{ formatWorkTime(todaysTotalDuration) }}</dd>
			</div>
			<div>
				<dt class="text-sm text-toned">This week</dt>
				<dd class="mt-1 text-2xl font-semibold">{{ formatWorkTime(weekTotalDuration) }}</dd>
			</div>
		</dl>
	</section>
</template>
