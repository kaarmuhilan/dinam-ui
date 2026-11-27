import { mkdir, readFile, writeFile } from 'node:fs/promises';

const source = new URL('../tokens.json', import.meta.url);
const destination = new URL('../src/tokens.css', import.meta.url);
const tokens = JSON.parse(await readFile(source, 'utf8'));

function valueFor(value, format) {
  if (format === 'raw' || typeof value === 'number') return String(value);
  if (format !== 'rgb-triplet' || !/^#[\da-f]{6}$/i.test(value)) {
    throw new Error(`Unsupported token value or format: ${value} (${format})`);
  }
  return [1, 3, 5].map(offset => parseInt(value.slice(offset, offset + 2), 16)).join(' ');
}

const rules = Object.values(tokens).filter(set => set.selector).map(set => {
  const props = Object.entries(set.props ?? {}).map(([name, value]) => `  ${name}: ${value};`);
  const vars = Object.entries(set.vars).map(([name, value]) => `  --${name}: ${valueFor(value, set.format)};`);
  return `${set.selector} {\n${[...props, ...vars].join('\n')}\n}`;
});
const css = '/* GENERATED from tokens.json — do not edit. Run npm run build -w @studio/tokens. */\n\n' + rules.join('\n\n') + '\n';

if (process.argv.includes('--check')) {
  const existing = await readFile(destination, 'utf8').catch(error => {
    if (error.code === 'ENOENT') return '';
    throw error;
  });
  if (existing !== css) {
    console.error('tokens.css differs from tokens.json. Run npm run build -w @studio/tokens.');
    process.exitCode = 1;
  } else {
    console.log('tokens.css is up to date.');
  }
} else {
  await mkdir(new URL('../src/', import.meta.url), { recursive: true });
  await writeFile(destination, css);
  console.log('Generated src/tokens.css.');
}
