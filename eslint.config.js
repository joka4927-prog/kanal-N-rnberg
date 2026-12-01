// @ts-check
import js from '@eslint/js'
import astro from 'eslint-plugin-astro'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      // test tooling output and config (not source code)
      'coverage/**',
      'reports/**',
      '**/.stryker-tmp/**',
      '**/stryker.config.json',
      '**/dist/**',
      '**/dist-fixtures/**',
      '**/.astro/**',
      '**/.wrangler/**',
      '**/.sanity/**',
      '**/.reports/**',
      '**/playwright-report/**',
      '**/test-results/**',
      'apps/studio/dist/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
    },
  },
  {
    // CLI scripts, build tooling and the Workers' log adapters write to the console by design.
    files: [
      '**/scripts/**',
      'apps/web/integrations/**',
      '**/*.config.*',
      'apps/lead-api/src/adapters/runtime.ts',
      'apps/publish-hook/src/adapters.ts',
    ],
    rules: { 'no-console': 'off' },
  },
)
