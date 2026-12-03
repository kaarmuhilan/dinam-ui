import { defineConfig } from 'tsup';

export default defineConfig({
  entry: { index: 'src/index.ts', dates: 'src/lib/dates.ts', phone: 'src/lib/phone.ts' },
  format: ['esm'],
  target: 'es2020',
  dts: true,
  clean: true,
  sourcemap: true,
  treeshake: true,
  tsconfig: 'tsconfig.build.json',
  // Component CSS ships once, compiled, in dist/styles.css.
  loader: { '.css': 'empty' },
});
