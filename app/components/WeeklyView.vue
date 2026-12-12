<script setup lang="ts">
/**
 * WeeklyView displays a comprehensive weekly overview of time tracking data including daily summaries and navigation controls.
 */
import type { DateString, DayStats, WeekDay } from '~/types/index.ts'
import { convertToDateString } from '~/utils/convertToDateString.ts'
import { formatWorkTime } from '~/utils/formatWorkTime.ts'

import DaySummaryCard from './DaySummaryCard.vue'
import WeekRangeButtons from './WeekRangeButtons.vue'

const props = withDefaults(
	defineProps<{
		/** The start date of the week. */
		weekStart: Date
		/** The end date of the week. */
		weekEnd: Date
		/** Array of daily statistics for the week. */
		dailyStats: DayStats[]
		/** The currently selected date (YYYY-MM-DD). */
		selectedDate: string
		/** Whether the data is loading. @default false */
		loading?: boolean
	}>(),
	{
		loading: false,
	},
)

defineEmits<{
	/** Emitted when the user requests the previous week. */
	previousWeek: []
	/** Emitted when the user requests the next week. */
	nextWeek: []
	/** Emitted when a day is selected, with the date (YYYY-MM-DD). */
	selectDay: [date: DateString]
}>()

// fallow-ignore-next-line complexity
const weekDays = computed<WeekDay[]>(() => {
	const days: WeekDay[] = []
	const current = new Date(props.weekStart)
	const today = convertToDateString(new Date())

	for (let i = 0; i < 7; i++) {
		const dateString = convertToDateString(current)
		const dayStats = props.dailyStats.find((stats) => stats.date === dateString)

		days.push({
			date: dateString,
			dayName: current.toLocaleDateString('en-US', { weekday: 'short' }),
			isToday: dateString === today,
			totalDuration: dayStats?.totalDuration || 0,
			sessionCount: dayStats?.sessionCount || 0,
		})

		current.setDate(current.getDate() + 1)
	}

	return days
})

const weekTotal = computed<number>(() => {
	return props.dailyStats.reduce((total, day) => total + day.totalDuration, 0)
})
</script>

<template>
	<div class="space-y-4">
		<div class="flex items-center justify-between">
			<WeekRangeButtons
				:loading="loading"
				:start="weekStart"
				:end="weekEnd"
				@previous-week="$emit('previousWeek')"
				@next-week="$emit('nextWeek')"
			/>

			<span
				v-if="loading"
				role="status"
				class="text-sm text-muted"
				>Loading weekly stats…</span
			>
			<div
				v-else
				class="flex items-center gap-3"
			>
				<span class="text-sm text-toned">Week total</span
				><strong class="text-2xl tabular-nums font-semibold">{{
					formatWorkTime(weekTotal)
				}}</strong>
			</div>
		</div>
		<div class="grid grid-cols-1 sm:grid-cols-7 gap-2">
			<DaySummaryCard
				v-for="day in weekDays"
				:key="day.date"
				:week-day="day"
				:selected="selectedDate === day.date"
				:disabled="loading"
				@select-day="$emit('selectDay', $event)"
			/>
		</div>
	</div>
</template>
