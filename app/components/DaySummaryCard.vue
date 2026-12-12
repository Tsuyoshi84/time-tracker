<script setup lang="ts">
/**
 * DaySummaryCard displays a summary of tracked time and sessions for a single day in the week view.
 */

import type { DateString, WeekDay } from '~/types/index.ts'
import { formatDate } from '~/utils/formatDate.ts'
import { formatWorkTime } from '~/utils/formatWorkTime.ts'

const props = defineProps<{
	/** The week day. */
	weekDay: WeekDay
	/** Whether this day is selected. */
	selected: boolean
	/** Whether the card is disabled (e.g., loading). */
	disabled: boolean
}>()

const emit = defineEmits<{ selectDay: [date: DateString] }>()

function formatDateLabel(dateString: string): string {
	return formatDate(new Date(dateString))
}
</script>

<template>
	<button
		type="button"
		class="py-4 rounded-lg text-center transition-colors border hover:bg-elevated w-full"
		:class="props.selected ? 'border-primary bg-primary/5' : 'border-default'"
		:aria-current="props.weekDay.isToday ? 'date' : undefined"
		:aria-pressed="props.selected ? 'true' : 'false'"
		:tabindex="props.disabled ? -1 : 0"
		:aria-disabled="props.disabled ? 'true' : 'false'"
		@click="!props.disabled && emit('selectDay', props.weekDay.date)"
	>
		<span
			class="block text-sm"
			:class="props.weekDay.isToday ? 'text-primary' : 'text-toned'"
		>
			{{ formatDateLabel(props.weekDay.date) }} ({{ props.weekDay.dayName }})
		</span>
		<span
			class="block my-1 text-xl font-semibold tabular-nums"
			:class="props.weekDay.totalDuration ? 'text-default' : 'text-dimmed'"
		>
			{{ props.weekDay.totalDuration ? formatWorkTime(props.weekDay.totalDuration) : '—' }}
		</span>
		<span class="block text-sm text-muted min-h-5">
			<template v-if="props.weekDay.sessionCount"
				>{{ props.weekDay.sessionCount }} session{{
					props.weekDay.sessionCount !== 1 ? 's' : ''
				}}</template
			>
		</span>
	</button>
</template>
