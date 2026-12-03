import base from './tailwind.config.js';

// Published CSS: only classes used by shipped components (no stories, no Ladle shell).
export default {
  ...base,
  content: ['./src/**/*.{ts,tsx}', '!./src/stories/**', '!./src/**/*.stories.tsx'],
  corePlugins: { preflight: false },
};
