// @ts-check
import sanity from '@sanity/astro'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, envField } from 'astro/config'
import { existsSync } from 'node:fs'
import { cloudflareArtifacts } from './integrations/cloudflare-artifacts.mjs'

// astro.config runs before Astro loads .env files. Load .env into process.env;
// variables already set in the process (CI, scripts) take precedence.
if (existsSync('.env')) process.loadEnvFile('.env')
const env = process.env

export default defineConfig({
  site: env.PUBLIC_SITE_URL || 'http://localhost:4321',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  outDir: env.ASTRO_OUT_DIR || './dist',
  prefetch: false,
  integrations: [
    sanity({
      projectId: env.PUBLIC_SANITY_PROJECT_ID || 'ooyooxhm',
      dataset: env.PUBLIC_SANITY_DATASET || 'production',
      // Explicit API version + perspective: only published documents reach the build.
      apiVersion: '2025-02-19',
      perspective: 'published',
      useCdn: false,
    }),
    cloudflareArtifacts(),
  ],
  env: {
    schema: {
      SITE_ENV: envField.enum({
        context: 'server',
        access: 'public',
        values: ['development', 'preview', 'production'],
        default: 'development',
      }),
      // Preview only: search engines may index it (owner, 2026-12-06). Production is always indexable.
      PREVIEW_INDEXING: envField.boolean({ context: 'server', access: 'public', default: false }),
      CONTENT_SOURCE: envField.enum({
        context: 'server',
        access: 'public',
        values: ['sanity', 'fixtures'],
        default: 'sanity',
      }),
      PUBLIC_LEAD_API_URL: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
      // Consent-based statistics (prepared 2026-12-10, off): lead-api base URL for the phone-click counter and
      // the Cloudflare Web Analytics site token (JS snippet). Set only after the owner's approval.
      PUBLIC_CALL_TRACKING_URL: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_CF_BEACON_TOKEN: envField.string({ context: 'client', access: 'public', optional: true }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
    // Bundle Astro's `cookie` dependency instead of resolving it at runtime. Otherwise a
    // `node_modules` folder in a PARENT directory (outside the repo) can shadow the version
    // Astro needs, because pnpm does not hoist it into this package.
    resolve: { noExternal: ['cookie'] },
    environments: { prerender: { resolve: { noExternal: ['cookie'] } }, ssr: { resolve: { noExternal: ['cookie'] } } },
  },
})
