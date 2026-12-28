import {defineConfig} from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.{js,ts}'],
    clearMocks: true,
    mockReset: true,
    restoreMocks: true,
    coverage: {
      enabled: true,
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/cli.ts'],
      thresholds: {
        branches: 97,
        functions: 100,
        lines: 99,
        statements: 99,
      },
    },
  },
});
