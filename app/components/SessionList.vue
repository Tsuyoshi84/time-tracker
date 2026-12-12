<script setup lang="ts">
/**
 * SessionList displays and manages time tracking sessions, allowing users to view, edit, and delete session entries.
 */

import SessionEditModal from '~/components/SessionEditModal.vue'
import type { DateString, TimeSession } from '~/types/index.ts'
import { formatSessionTimeRange } from '~/utils/formatSessionTimeRange.ts'
import { formatTime } from '~/utils/formatTime.ts'
import { getSessionDurationDisplay } from '~/utils/getSessionDurationDisplay.ts'

import AppDateInput from './AppDateInput.vue'

withDefaults(
	defineProps<{
		/** Array of time sessions to display. */
		sessions: TimeSession[]
		/** Whether the component is loading. */
		loading?: boolean
		/** Error message from the last failed save attempt. */
		saveError?: string
	}>(),
	{
		loading: false,
		saveError: '',
	},
)

const selectedDate = defineModel<DateString>('selectedDate', { required: true })

const emit = defineEmits<{
	updateSession: [session: TimeSession, updates: Partial<TimeSession>]
	createSession: [payload: { startTime: Date; endTime: Date }]
	deleteSession: [session: TimeSession]
	clearSaveError: []
}>()

const isModalOpen = shallowRef(false)
const editingSession = shallowRef<TimeSession | null>(null)

function openCreateModal(): void {
	emit('clearSaveError')
	editingSession.value = null
	isModalOpen.value = true
}

function openEditModal(session: TimeSession): void {
	emit('clearSaveError')
	editingSession.value = session
	isModalOpen.value = true
}

function handleSave(payload: { startTime: Date; endTime: Date }): void {
	if (editingSession.value) {
		const updates = editingSession.value.isActive
			? { startTime: payload.startTime }
			: { startTime: payload.startTime, endTime: payload.endTime }

		emit('updateSession', editingSession.value, updates)
		return
	}

	emit('createSession', payload)
}

function closeModal(): void {
	isModalOpen.value = false
}

defineExpose({ closeModal })

watch(isModalOpen, (open) => {
	if (!open) {
		editingSession.value = null
	}
})

function getTimeRangeDisplay(session: TimeSession): string {
	if (session.endTime) {
		return formatSessionTimeRange(session.startTime, session.endTime)
	}

	return formatTime(session.startTime)
}
</script>

<template>
	<div class="space-y-4">
		<div class="flex items-center justify-between">
			<div class="flex items-center gap-3">
				<h2 class="text-lg font-semibold">Sessions</h2>
				<AppDateInput v-model="selectedDate" />
			</div>
			<UButton
				color="neutral"
				variant="outline"
				size="md"
				:disabled="loading"
				type="button"
				icon="i-lucide-plus"
				@click="openCreateModal"
			>
				Add session
			</UButton>
		</div>

		<div
			v-if="sessions.length === 0"
			class="text-center py-8 text-muted"
		>
			<p>No sessions for this day</p>
		</div>

		<div
			v-else
			class="divide-y divide-default border-y border-default"
		>
			<div
				v-for="session in sessions"
				:key="session.id"
				class="flex items-center gap-5 py-3 text-sm tabular-nums"
			>
				<button
					type="button"
					class="text-left hover:underline"
					:disabled="loading"
					@click="openEditModal(session)"
				>
					{{ getTimeRangeDisplay(session) }}
				</button>
				<span class="ml-auto flex items-center gap-2 font-medium">
					<span
						v-if="session.isActive"
						class="size-2 rounded-full bg-primary"
					/>
					{{ getSessionDurationDisplay(session) }}
				</span>
				<!-- Actions -->
				<div class="flex items-center gap-1 w-17 shrink-0">
					<UButton
						icon="i-lucide-pencil"
						size="md"
						color="neutral"
						variant="ghost"
						:disabled="loading"
						:title="session.isActive ? 'Edit start time' : 'Edit session'"
						:aria-label="session.isActive ? 'Edit start time' : 'Edit session'"
						@click="openEditModal(session)"
					/>
					<UButton
						v-if="!session.isActive"
						icon="i-lucide-trash-2"
						size="md"
						color="neutral"
						class="hover:text-error"
						variant="ghost"
						:disabled="loading"
						title="Delete session"
						aria-label="Delete session"
						@click="emit('deleteSession', session)"
					/>
				</div>
			</div>
		</div>

		<SessionEditModal
			v-model:open="isModalOpen"
			:session="editingSession"
			:default-date="selectedDate"
			:loading="loading"
			:save-error="saveError"
			@save="handleSave"
		/>
	</div>
</template>
