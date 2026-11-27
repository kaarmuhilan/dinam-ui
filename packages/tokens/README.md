# @studio/tokens

Design token values live in `tokens.json`. Do not edit `src/tokens.css` by hand.
Use Node 22 or later. This package has no dependencies.

## Changing a token

1. Edit the relevant set in `tokens.json`, preserving its selector and declaration order.
2. Run `npm run build -w @studio/tokens` from the repository root.
3. Run `npm run check -w @studio/tokens`. Root `npm run typecheck` also checks the generated CSS.
4. Review the generated CSS together with the JSON. Run the browser comparisons for visual changes.

A new colour in an `rgb-triplet` set must use six-digit hex; the generator emits
space-separated RGB channels for Tailwind opacity modifiers. Numeric values such
as grain opacity are emitted unchanged. The `raw` set preserves CSS strings.
Ordinary declarations in `props` are emitted before the variables, including
`color-scheme`.

## Themes and cascade

The sets retain their original selectors and order: site dark/root, site light
(with its inverted ink scale), admin RGB tokens, then admin design-file tokens.
Consumers import `@studio/tokens/tokens.css` before their application stylesheet.
The rules are outside CSS layers. Page-local overrides remain in the application.

Tailwind consumers import `@studio/tokens/tailwind-preset` and add it to `presets`.
The preset supplies colours, font-family stacks, `ds-*` radii and shadows.
Animations, keyframes and site letter spacing stay in the application config.
Font imports and dependencies remain in the web workspace in Phase 0.

The five known overlaps remain separate, with their original values, in `todo`.
Resolve them only in Phase 1.

## Visual checks

From `apps/web`, run `npx playwright test -c playwright.tokens.config.ts`.
The baseline covers ten screens at desktop and mobile sizes, plus computed body,
primary-button and sidebar backgrounds (null where a screen has no sidebar).
Customer booking in dark and light themes replaces the removed public home and
packages screens, as approved by the owner. Do not update snapshots to accept a
Phase 0 visual difference.
