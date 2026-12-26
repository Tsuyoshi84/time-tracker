/** biome-ignore-all lint/suspicious/noConsole: It's okay to use console in nuxt.config.ts */

import type { ModuleOptions as VueScanOptions } from 'z-vue-scan-nuxt-module'

import { CONTENT_SECURITY_POLICY_META, SECURITY_HEADERS } from './app/utils/securityHeaders.ts'

declare module '@nuxt/schema' {
	interface NuxtConfig {
		vueScan?: VueScanOptions
	}
}

if (!process.env.SENTRY_AUTH_TOKEN) {
	console.log('SENTRY_AUTH_TOKEN is not provided. It will not send sourcemaps to Sentry')
}

// The production CSP would block Vite HMR (websocket) and Nuxt DevTools, so
// security headers are only applied outside development.
const isDevelopment = process.env.NODE_ENV === 'development'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	modules: [
		'@nuxt/eslint',
		'@nuxt/ui',
		'@vueuse/nuxt',
		[
			'@nuxt/fonts',
			{
				families: [{ name: 'Inter', provider: 'google', weights: [300, 400, 500, 600, 700] }],
			},
		],
		'@sentry/nuxt/module',
		'@nuxt/test-utils/module',
		...(isDevelopment ? ['z-vue-scan-nuxt-module'] : []),
	],

	ssr: false,

	imports: {
		scan: false,
	},
	// DevTools exposes the Nitro dev bundle (and private runtime config) and
	// must never ship in a production build.
	devtools: { enabled: isDevelopment },

	app: {
		head: {
			// Meta CSP is the fallback for static hosting. On Netlify the
			// response headers come from `public/_headers`; this meta covers
			// hosts that ignore headers. It must be in `app.head` (rendered
			// into the shell HTML before any script runs), not in a
			// client-side `useHead()` call.
			meta: isDevelopment
				? []
				: [{ 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY_META }],
		},
	},
	css: ['~/assets/css/main.css'],
	colorMode: { preference: 'dark' },

	runtimeConfig: {
		public: {
			sentry: {
				dsn: process.env.SENTRY_DSN,
				release: process.env.SENTRY_RELEASE ?? process.env.VERCEL_GIT_COMMIT_SHA,
			},
		},
	},
	srcDir: 'app/',
	routeRules: isDevelopment
		? {}
		: {
				'/**': {
					headers: { ...SECURITY_HEADERS },
				},
			},

	sourcemap: {
		client: 'hidden',
	},

	experimental: {
		typedPages: true,
	},
	compatibilityDate: '2025-05-15',
	vite: {
		build: {
			rolldownOptions: {
				output: {
					codeSplitting: {
						groups: [
							{
								name: 'sentry-vendor',
								test: /@sentry/,
								priority: 10,
							},
						],
					},
				},
			},
		},
		dev: {
			sourcemap: {
				css: true,
			},
		},
	},

	typescript: {
		tsConfig: {
			compilerOptions: {
				allowImportingTsExtensions: true,
				allowUnreachableCode: false,
				erasableSyntaxOnly: true,
				forceConsistentCasingInFileNames: true,
				noErrorTruncation: true,
				noFallthroughCasesInSwitch: true,
				noImplicitOverride: true,
				noImplicitReturns: true,
				noUncheckedIndexedAccess: true,
				noUnusedLocals: false,
				noUnusedParameters: false,
				useUnknownInCatchVariables: true,
				strict: true,
			},
			vueCompilerOptions: {
				strictTemplates: true,
				dataAttributes: ['data-*', 'aria-*'],
			},
		},
	},

	eslint: {
		config: {
			nuxt: {
				sortConfigKeys: true,
			},
		},
	},

	sentry: {
		...(process.env.SENTRY_AUTH_TOKEN && {
			org: 'tsuyoshi',
			project: 'time-tracker',
			authToken: process.env.SENTRY_AUTH_TOKEN,
		}),
	},

	vueScan: {
		// Enable only in development mode for performance troubleshooting
		enable: false, // process.env.NODE_ENV === 'development',
		hideComponentName: false,
	},
})
