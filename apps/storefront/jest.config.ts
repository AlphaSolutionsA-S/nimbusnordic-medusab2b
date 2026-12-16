import type { Config } from 'jest';
import nextJest from 'next/jest.js';

const createJestConfig = nextJest({ dir: './' });

const config: Config = {
  testEnvironment: 'jest-environment-jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
  clearMocks: true,
};

// @medusajs/ui imports @tanstack/react-table v9, which ships only ES modules. next/jest skips
// every node_modules package outside next.config's transpilePackages (one pattern for plain
// paths, one for pnpm's .pnpm store), so @tanstack is added to the exceptions of both here,
// keeping the production build config unchanged.
const addTanstackException = (pattern: string) =>
  pattern
    .replace('/node_modules/(?!.pnpm)(?!(', '/node_modules/(?!.pnpm)(?!(@tanstack/[^/]+|')
    .replace('\\.pnpm[\\\\/](?!(', '\\.pnpm[\\\\/](?!(@tanstack\\+[^@]+|')
    .replace('(?!.*node_modules[\\\\/](', '(?!.*node_modules[\\\\/](@tanstack[\\\\/][^\\\\/]+|');

export default async function jestConfig(): Promise<Config> {
  const nextConfig = await createJestConfig(config)();

  return {
    ...nextConfig,
    transformIgnorePatterns: (nextConfig.transformIgnorePatterns ?? []).map(
      addTanstackException
    ),
  };
}
