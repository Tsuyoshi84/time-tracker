/**
 * Security headers and Content-Security-Policy for the time-tracker SPA.
 *
 * The app is local-first (IndexedDB only, no backend), so the main threat is
 * an XSS or a compromised dependency reading IndexedDB. A restrictive CSP is
 * defence-in-depth: there is no user-supplied HTML and no `v-html` in the
 * codebase, so external scripts, plugins and framed content are all blocked.
 *
 * Notes on the less obvious directives:
 * - `script-src 'unsafe-inline'` / `style-src 'unsafe-inline'`: Nuxt/Vue (SPA
 *   shell, Nuxt UI, colour-mode) emits inline scripts/styles and there is no
 *   nonce plumbing in a static `ssr: false` build. External scripts are still
 *   blocked, which is the part that matters for supply-chain/XSS payloads.
 * - `connect-src https://*.sentry.io https://api.iconify.design`: Sentry
 *   ingest plus Nuxt Icon's Iconify API — all `i-lucide-*` icons are fetched
 *   as JSON from there at runtime (CSS mode), so blocking it makes every
 *   Nuxt UI icon disappear. Fonts are self-hosted via `@nuxt/fonts`
 *   (`_fonts/*.woff2`), so no Google Fonts origins are needed. Bundling
 *   icons locally (`provider: 'none'` + `clientBundle`) would remove the
 *   Iconify origin; until then it must stay allowlisted.
 * - `img-src data: blob:`: the timer favicon is a `data:image/svg+xml` URL
 *   built at runtime (`buildTimerFaviconUrl.ts`).
 *
 * Delivery on Netlify (the deployment target, static SPA):
 * - `public/_headers` — Netlify-native, applied to every response. This is
 *   what actually delivers the headers; Nitro `routeRules` headers are only
 *   translated to `_headers` with the netlify/netlify-static preset, so a
 *   plain `nuxt generate` publish would serve no headers without it. The
 *   spec file asserts `_headers` stays in sync with `SECURITY_HEADERS`.
 * - `routeRules` headers in `nuxt.config.ts` — applied by Nitro when served
 *   by the node-server preset (local preview). Redundant on Netlify, kept
 *   so non-Netlify Nitro deployments are covered too.
 * - `<meta http-equiv>` via `app.head` — fallback CSP for any static host
 *   that ignores headers (and the only CSP that applies if `_headers` is
 *   ever dropped).
 */

/** CSP sent as a response header. `frame-ancestors` only works as a header. */
export const CONTENT_SECURITY_POLICY = [
	"default-src 'self'",
	"script-src 'self' 'unsafe-inline'",
	"script-src-attr 'none'",
	"style-src 'self' 'unsafe-inline'",
	"img-src 'self' data: blob:",
	"font-src 'self' data:",
	"connect-src 'self' https://*.sentry.io https://*.ingest.sentry.io https://api.iconify.design",
	"worker-src 'self' blob:",
	"manifest-src 'self'",
	"base-uri 'self'",
	"form-action 'self'",
	"frame-ancestors 'none'",
	"object-src 'none'",
	'upgrade-insecure-requests',
].join('; ')

/**
 * CSP for the `<meta http-equiv>` fallback. Browsers ignore
 * `frame-ancestors` in a meta tag (and log a warning), so it is omitted.
 */
export const CONTENT_SECURITY_POLICY_META = [
	"default-src 'self'",
	"script-src 'self' 'unsafe-inline'",
	"script-src-attr 'none'",
	"style-src 'self' 'unsafe-inline'",
	"img-src 'self' data: blob:",
	"font-src 'self' data:",
	"connect-src 'self' https://*.sentry.io https://*.ingest.sentry.io https://api.iconify.design",
	"worker-src 'self' blob:",
	"manifest-src 'self'",
	"base-uri 'self'",
	"form-action 'self'",
	"object-src 'none'",
	'upgrade-insecure-requests',
].join('; ')

/** Response headers applied to every route via Nuxt `routeRules`. */
export const SECURITY_HEADERS = {
	'Content-Security-Policy': CONTENT_SECURITY_POLICY,
	'X-Content-Type-Options': 'nosniff',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	// Legacy fallback for `frame-ancestors 'none'` above.
	'X-Frame-Options': 'DENY',
	'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
	'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
	// Deployment is HTTPS-only (Netlify); no `preload` flag so the header
	// can be removed without a browser-side lockout.
	'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
} as const
