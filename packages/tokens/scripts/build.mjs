import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Resolve a whole-value {name} reference, detecting unknown names and cycles. */
export function resolveToken(value, palette, chain = []) {
  if (typeof value !== 'string') return value;
  const reference = value.match(/^\{([^{}]+)\}$/);
  if (!reference) return value;
  const name = reference[1];
  if (!Object.hasOwn(palette, name)) throw new Error(`Unknown palette reference: ${name}`);
  if (chain.includes(name)) throw new Error(`Palette reference cycle: ${[...chain, name].join(' -> ')}`);
  return resolveToken(palette[name], palette, [...chain, name]);
}

/** Validate all entries, including unused colours, before emitting any output. */
export function resolvePalette(palette) {
  return Object.fromEntries(Object.entries(palette).map(([name, value]) => {
    const colour = resolveToken(value, palette, [name]);
    if (typeof colour !== 'string' || !/^#[\da-f]{6}$/i.test(colour)) {
      throw new Error(`Palette entry ${name} must resolve to a six-digit hex colour.`);
    }
    return [name, colour];
  }));
}

function valueFor(value, format, palette) {
  const resolved = resolveToken(value, palette);
  if (format === 'raw' || typeof resolved === 'number') return String(resolved);
  if (format !== 'rgb-triplet' || !/^#[\da-f]{6}$/i.test(resolved)) {
    throw new Error(`Unsupported token value or format: ${resolved} (${format})`);
  }
  return [1, 3, 5].map(offset => parseInt(resolved.slice(offset, offset + 2), 16)).join(' ');
}

async function build() {
  const source = new URL('../tokens.json', import.meta.url);
  const destination = new URL('../src/tokens.css', import.meta.url);
  const tokens = JSON.parse(await readFile(source, 'utf8'));
  const palette = resolvePalette(tokens.palette);
  for (const value of Object.values(tokens.tailwind.brand)) resolveToken(value, palette);
  const rules = Object.values(tokens).filter(set => set.selector).map(set => {
    const props = Object.entries(set.props ?? {}).map(([name, value]) => `  ${name}: ${value};`);
    const vars = Object.entries(set.vars).map(([name, value]) => `  --${name}: ${valueFor(value, set.format, palette)};`);
    return `${set.selector} {\n${[...props, ...vars].join('\n')}\n}`;
  });
  const css = '/* GENERATED from tokens.json — do not edit. Run npm run build -w @kaarmuhilan/tokens. */\n\n' + rules.join('\n\n') + '\n';

  if (process.argv.includes('--check')) {
    const existing = await readFile(destination, 'utf8').catch(error => {
      if (error.code === 'ENOENT') return '';
      throw error;
    });
    if (existing !== css) {
      console.error('tokens.css differs from tokens.json. Run npm run build -w @kaarmuhilan/tokens.');
      process.exitCode = 1;
    } else {
      console.log('tokens.css is up to date.');
    }
  } else {
    await mkdir(new URL('../src/', import.meta.url), { recursive: true });
    await writeFile(destination, css);
    console.log('Generated src/tokens.css.');
  }
}

// The preset shares the resolver without running the generator when imported.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  build().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
