<script setup lang="ts">
import WeeklyView from '~/components/WeeklyView.vue'
import { useWeeklyStats } from '~/composables/useWeeklyStats.ts'
import { formatSessionTimeRange } from '~/utils/formatSessionTimeRange.ts'
import { formatTime } from '~/utils/formatTime.ts'
import { getSessionDurationDisplay } from '~/utils/getSessionDurationDisplay.ts'

const weeklyStats = useWeeklyStats()

onMounted(async () => {
	await weeklyStats.loadWeeklyStats()
})

// Extract values
const { selectedDate, weekStart, weekEnd, dailyStats, loading, navigateWeek } = weeklyStats

// Selected day details
const selectedDayStats = computed(() => {
	return dailyStats.value.find((day) => day.date === selectedDate.value)
})

const formattedSelectedDate = computed<string>(() => {
	const date = new Date(selectedDate.value)
	return date.toLocaleDateString('en-US', {
		weekday: 'long',
		year: 'numeric',
		month: 'long',
		day: 'numeric',
	})
})
</script>

<template>
	<div class="max-w-6xl mx-auto">
		<WeeklyView
			:week-start="weekStart"
			:week-end="weekEnd"
			:daily-stats="dailyStats"
			:selected-date="selectedDate"
			:loading="loading"
			@previous-week="navigateWeek.prev"
			@next-week="navigateWeek.next"
			@select-day="(date) => (selectedDate = date)"
		/>

		<section
			v-if="selectedDayStats"
			class="mt-8"
		>
			<h2 class="text-lg font-semibold mb-3">{{ formattedSelectedDate }}</h2>
			<p
				v-if="selectedDayStats.sessions.length === 0"
				class="text-muted py-4"
			>
				No sessions for this day
			</p>
			<div
				v-for="session in selectedDayStats.sessions"
				:key="session.id"
				class="flex items-center gap-2 py-4 text-sm tabular-nums border-t border-default"
			>
				<span class="mr-auto">{{
					session.endTime
						? formatSessionTimeRange(session.startTime, session.endTime)
						: formatTime(session.startTime)
				}}</span>
				<span
					v-if="session.isActive"
					class="size-2 rounded-full bg-primary"
				/>
				{{ getSessionDurationDisplay(session) }}
			</div>
		</section>
	</div>
</template>
