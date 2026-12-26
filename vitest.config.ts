import { resolve } from 'node:path'

import { defineVitestProject } from '@nuxt/test-utils/config'
import { defineConfig } from 'vitest/config'

const unitTestPaths = [
	'shared/**/*.spec.ts',
	'app/utils/**/*.spec.ts',
	'app/domain/**/*.spec.ts',
	'server/utils/**/*.spec.ts',
]

export default defineConfig({
	test: {
		pool: 'threads',
		projects: [
			{
				resolve: {
					alias: {
						'~~': resolve(import.meta.dirname, './'),
						'~': resolve(import.meta.dirname, './app'),
						'#shared': resolve(import.meta.dirname, './shared'),
					},
				},
				test: {
					name: 'unit',
					include: unitTestPaths,
					environment: 'node',
					isolate: false,
				},
			},
			await defineVitestProject({
				test: {
					name: 'nuxt',
					include: ['app/**/*.spec.ts', 'server/**/*.spec.ts'],
					exclude: [...unitTestPaths, 'sentry.client.config.ts'],
					globals: true,
					environment: 'nuxt',
					environmentOptions: {
						nuxt: {
							domEnvironment: 'happy-dom',
						},
					},
				},
			}),
		],
	},
})
