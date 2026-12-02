import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
	CONTENT_SECURITY_POLICY,
	CONTENT_SECURITY_POLICY_META,
	SECURITY_HEADERS,
} from './securityHeaders'

describe('securityHeaders', () => {
	it('blocks external scripts, plugins and framing via CSP', () => {
		expect(CONTENT_SECURITY_POLICY).toContain("default-src 'self'")
		expect(CONTENT_SECURITY_POLICY).toContain("object-src 'none'")
		expect(CONTENT_SECURITY_POLICY).toContain("frame-ancestors 'none'")
		expect(CONTENT_SECURITY_POLICY).toContain("base-uri 'self'")
		expect(CONTENT_SECURITY_POLICY).toContain("form-action 'self'")
		expect(CONTENT_SECURITY_POLICY).toContain("script-src-attr 'none'")
	})

	it('does not allow unsafe-eval or wildcard script sources', () => {
		expect(CONTENT_SECURITY_POLICY).not.toContain('unsafe-eval')
		expect(CONTENT_SECURITY_POLICY).not.toContain('script-src *')
	})

	it('only allows Sentry and the Iconify API as external connect origins', () => {
		expect(CONTENT_SECURITY_POLICY).toContain('https://*.sentry.io')
		// Nuxt Icon fetches every i-lucide-* icon from the Iconify API at
		// runtime; blocking it makes all Nuxt UI icons disappear.
		expect(CONTENT_SECURITY_POLICY).toContain('https://api.iconify.design')
		expect(CONTENT_SECURITY_POLICY_META).toContain('https://api.iconify.design')
		expect(CONTENT_SECURITY_POLICY).not.toContain('connect-src *')
		expect(CONTENT_SECURITY_POLICY).not.toContain('fonts.googleapis.com')
		expect(CONTENT_SECURITY_POLICY).not.toContain('fonts.gstatic.com')
	})

	it('allows the runtime data-URL favicon and self-hosted fonts', () => {
		expect(CONTENT_SECURITY_POLICY).toContain('img-src')
		expect(CONTENT_SECURITY_POLICY).toContain('data:')
		expect(CONTENT_SECURITY_POLICY).toContain("font-src 'self' data:")
	})

	it('omits frame-ancestors from the meta CSP variant', () => {
		expect(CONTENT_SECURITY_POLICY_META).not.toContain('frame-ancestors')
		expect(CONTENT_SECURITY_POLICY_META).toContain("default-src 'self'")
		expect(CONTENT_SECURITY_POLICY_META).toContain("object-src 'none'")
	})

	it('sets the standard hardening headers', () => {
		expect(SECURITY_HEADERS['Content-Security-Policy']).toBe(CONTENT_SECURITY_POLICY)
		expect(SECURITY_HEADERS['X-Content-Type-Options']).toBe('nosniff')
		expect(SECURITY_HEADERS['Referrer-Policy']).toBe('strict-origin-when-cross-origin')
		expect(SECURITY_HEADERS['X-Frame-Options']).toBe('DENY')
		expect(SECURITY_HEADERS['Permissions-Policy']).toContain('camera=()')
		expect(SECURITY_HEADERS['Strict-Transport-Security']).toContain('max-age=')
	})

	it('keeps public/_headers (Netlify) in sync with SECURITY_HEADERS', () => {
		const headersFile = readFileSync(resolve(process.cwd(), 'public/_headers'), 'utf8')
		expect(headersFile).toContain('/*')
		for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
			expect(headersFile).toContain(`  ${name}: ${value}`)
		}
		expect(headersFile).toContain('cache-control: public, max-age=31536000, immutable')
	})
})
