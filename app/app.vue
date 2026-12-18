<script setup lang="ts">
import { Timer } from '@lucide/vue'
import type { NavigationMenuItem } from '@nuxt/ui'

import { useTimerFavicon } from '~/composables/useTimerFavicon.ts'
import { useTimerShortcut } from '~/composables/useTimerShortcut.ts'
import { useTimerState } from '~/composables/useTimerState.ts'
const { loadActiveSession } = useTimerState()
useTimerFavicon()
useTimerShortcut()

onMounted(async () => {
	await loadActiveSession()
})

// Global meta tags
useSeoMeta({
	title: 'Time Tracker - Freelance Time Management',
	description:
		'Professional time tracking application for freelance engineers with flexible timer system and detailed analytics',
	ogTitle: 'Time Tracker - Freelance Time Management',
	ogDescription:
		'Professional time tracking application for freelance engineers with flexible timer system and detailed analytics',
	ogType: 'website',
	twitterCard: 'summary_large_image',
})

// Global head configuration
useHead({
	htmlAttrs: {
		lang: 'en',
	},
	meta: [
		{ name: 'viewport', content: 'width=device-width, initial-scale=1' },
		{ name: 'format-detection', content: 'telephone=no' },
		{ name: 'theme-color', content: '#0f172a' },
	],
})

const items: NavigationMenuItem[][] = [
	[
		{
			label: 'Dashboard',
			icon: 'i-lucide-clock',
			to: { name: 'index' },
		},
		{
			label: 'Weekly',
			icon: 'i-lucide-calendar',
			to: { name: 'weekly' },
		},
		{
			label: 'Monthly',
			icon: 'i-lucide-calendar-days',
			to: { name: 'monthly' },
		},
	],
]
</script>

<template>
	<UApp>
		<UHeader title="Time Tracker">
			<template #title>
				<Timer class="w-6 h-6 text-primary" />
				<h1 class="text-xl font-semibold">Time Tracker</h1>
			</template>

			<template #right>
				<nav class="flex items-center space-x-2">
					<UNavigationMenu
						color="neutral"
						variant="link"
						:items="items"
						class="w-full"
					/>
					<UColorModeButton />
				</nav>
			</template>
		</UHeader>
		<UMain class="py-8 px-6">
			<NuxtPage />
		</UMain>
	</UApp>
</template>

<style>
html {
	font-family: 'Inter', system-ui, sans-serif;
}

body {
	margin: 0;
	padding: 0;
	min-height: 100vh;
}

* {
	box-sizing: border-box;
}
</style>
