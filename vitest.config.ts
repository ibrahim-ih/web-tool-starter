import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: ['packages/*', 'apps/api', 'apps/web'],
    coverage: {
      provider: 'v8',
      // ≥ 80 % for the shared packages and the API.
      include: ['packages/types/src/**', 'apps/api/src/**'],
      exclude: ['**/*.test.ts', '**/index.ts', 'apps/api/src/server.ts'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
