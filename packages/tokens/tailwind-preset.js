import tokens from './tokens.json' with { type: 'json' };
import { resolvePalette, resolveToken } from './scripts/build.mjs';

const palette = resolvePalette(tokens.palette);

const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;
const scale = (prefix, keys) => Object.fromEntries(keys.map((key) => [key, v(`${prefix}-${key}`)]));

export default {
  theme: {
    extend: {
      colors: {
        brand: Object.fromEntries(Object.entries(tokens.tailwind.brand).map(([key, value]) => [key, resolveToken(value, palette)])),
        ink: scale('ink', ["50","100","200","300","400","500","600","700","800","900","950"]),
        gold: scale('gold', ["50","100","200","300","400","500","600","700","800","900"]),
        accent: scale('accent', ["400","500","600"]),
        'hairline': v('hairline'),
        'on-gold': v('on-gold'),
        admin: {
          'canvas': v('admin-canvas'),
          'surface': v('admin-surface'),
          'elevated': v('admin-elevated'),
          'muted': v('admin-muted-surface'),
          'border': v('admin-border'),
          'border-strong': v('admin-border-strong'),
          'control': v('admin-control-border'),
          'text': v('admin-text'),
          'secondary': v('admin-text-secondary'),
          'subtle': v('admin-text-muted'),
          'primary': v('admin-primary'),
          'primary-hover': v('admin-primary-hover'),
          'action': v('admin-primary-hover'),
          'action-hover': v('admin-action-hover'),
          'focus': v('admin-focus'),
          'gold': v('admin-gold'),
          'nav': v('admin-nav'),
          'nav-deep': v('admin-nav-deep'),
          'nav-border': v('admin-nav-border'),
          'nav-text': v('admin-nav-text'),
          'nav-secondary': v('admin-nav-secondary'),
          'nav-muted': v('admin-nav-muted'),
          'nav-icon': v('admin-nav-icon'),
          'nav-hover': v('admin-nav-hover'),
          'nav-active': v('admin-nav-active'),
          'nav-active-text': v('admin-nav-active-text'),
          'nav-icon-active': v('admin-nav-icon-active'),
          'nav-indicator': v('admin-nav-indicator'),
          'nav-focus': v('admin-nav-focus'),
          'nav-cta': v('admin-nav-cta'),
          'nav-cta-hover': v('admin-nav-cta-hover'),
          'nav-cta-text': v('admin-nav-cta-text'),
        },
      },
      fontFamily: tokens.tailwind.fontFamily,
      borderRadius: tokens.tailwind.borderRadius,
      boxShadow: tokens.tailwind.boxShadow,
    },
  },
};
