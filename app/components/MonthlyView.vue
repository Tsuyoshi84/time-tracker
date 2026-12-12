<script setup lang="ts">
/**
 * MonthlyView displays a two-pane monthly overview with a month list and daily work details.
 */

import type { ListboxItem } from '@nuxt/ui'

import MonthlyDayRow from '~/components/MonthlyDayRow.vue'
import type { DateString, DayStats, MonthStats } from '~/types/index.ts'
import { convertToDateString } from '~/utils/convertToDateString.ts'
import { formatWorkTime } from '~/utils/formatWorkTime.ts'

const props = withDefaults(
	defineProps<{
		/** Filtered monthly statistics. */
		monthlyStats: MonthStats[]
		/** Daily statistics for the selected month. */
		dailyStats: DayStats[]
		/** Whether data is loading. */
		loading?: boolean
		/** Error message from the last failed load. */
		errorMessage?: string
	}>(),
	{
		loading: false,
		errorMessage: '',
	},
)

const selectedMonthStartDate = defineModel<DateString | undefined>('selectedMonthStartDate')

const monthListItems = computed<ListboxItem[]>(() =>
	props.monthlyStats.map((month) => ({
		label: month.monthLabel,
		description: formatWorkTime(month.totalDuration),
		value: month.startDate,
	})),
)

const selectedMonth = computed<MonthStats | undefined>(() =>
	props.monthlyStats.find((month) => month.startDate === selectedMonthStartDate.value),
)
const visibleDays = computed(() => {
	const today = convertToDateString(new Date())
	return props.dailyStats.filter((day) => day.date <= today || day.sessions.length > 0)
})
</script>

<template>
	<div
		v-if="loading"
		class="py-12"
	>
		<UEmpty
			loading
			icon="i-lucide-calendar-days"
			title="Loading monthly statistics"
			description="Please wait while your monthly data is loaded."
		/>
	</div>

	<div
		v-else-if="errorMessage"
		class="py-12 text-center"
	>
		<p class="text-error">{{ errorMessage }}</p>
	</div>

	<div
		v-else-if="monthlyStats.length === 0"
		class="py-12"
	>
		<UEmpty
			icon="i-lucide-calendar-days"
			title="No months to display"
			description="Months appear here once you have at least two sessions in a month, or one session in the current month."
		/>
	</div>

	<div
		v-else
		class="grid grid-cols-1 lg:grid-cols-[minmax(240px,320px)_1fr] items-start gap-8"
	>
		<UListbox
			v-model="selectedMonthStartDate"
			value-key="value"
			:items="monthListItems"
			class="w-full"
		/>
		<section>
			<template v-if="selectedMonth">
				<div class="mb-2 pb-4 flex items-center justify-between border-b border-default">
					<h2 class="text-xl font-semibold">{{ selectedMonth.monthLabel }}</h2>
					<p class="text-xl tabular-nums font-semibold">
						{{ formatWorkTime(selectedMonth.totalDuration) }}
					</p>
				</div>

				<UPageList divide>
					<MonthlyDayRow
						v-for="day in visibleDays"
						:key="day.date"
						:day-stats="day"
					/>
				</UPageList>
			</template>

			<UEmpty
				v-else
				icon="i-lucide-calendar"
				title="Select a month"
				description="Choose a month from the list to view daily work details."
			/>
		</section>
	</div>
</template>
