import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/**/*.ts', 'prisma/seed.ts'],
  format: ['esm'],
  target: 'node22',
  outDir: 'dist',
  clean: true,
  sourcemap: true,
  dts: false,
  splitting: false,
  bundle: false,
});
