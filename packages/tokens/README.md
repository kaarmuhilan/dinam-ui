# @kaarmuhilan/tokens

Design token values live in `tokens.json`. Do not edit `src/tokens.css` by hand.
Use Node 22 or later. This package has no dependencies.

## Changing a token

1. Edit the relevant set in `tokens.json`, preserving its selector and declaration order.
2. Run `npm run build -w @kaarmuhilan/tokens` from the repository root.
3. Run `npm run check -w @kaarmuhilan/tokens`. Root `npm run typecheck` also checks the generated CSS.
4. Review the generated CSS together with the JSON. Run the browser comparisons for visual changes.

Define each colour once as six-digit hex in `palette`, then reference it as
`"{name}"` from a theme set or the Tailwind brand map. The generator and preset
share reference resolution; unknown names and cycles fail the build. All palette
entries are validated, including unused entries. Site colours also reference the
shared palette without changing their resolved values. The generator emits
space-separated RGB channels for `rgb-triplet` sets and Tailwind opacity modifiers.
Numeric values such as grain opacity are emitted unchanged. The `raw` set preserves CSS strings.
Ordinary declarations in `props` are emitted before the variables, including
`color-scheme`.

## Themes and cascade

The sets retain their original selectors and order: site dark/root, site light
(with its inverted ink scale), admin RGB tokens, then admin design-file tokens.
Consumers import `@kaarmuhilan/tokens/tokens.css` before their application stylesheet.
The rules are outside CSS layers. Page-local overrides remain in the application.

Tailwind consumers import `@kaarmuhilan/tokens/tailwind-preset` and add it to `presets`.
The preset supplies colours, font-family stacks, `ds-*` radii and shadows.
Animations, keyframes and site letter spacing stay in the application config.
Font imports and dependencies remain in the web workspace.

Phase 1a resolves the six recorded overlaps in favour of the design-file palette.
Admin danger, warning, info, violet and canvas values use the approved colours;
Tailwind brand values reference the same palette as the admin design-file tokens.
The redundant canvas override has been removed from `redesign.css`. `todo` is empty.

## Visual checks

From `apps/web`, run `npx playwright test -c playwright.tokens.config.ts`.
The baseline covers ten screens at desktop and mobile sizes, plus computed body,
primary-button and sidebar backgrounds (null where a screen has no sidebar).
Customer booking in dark and light themes replaces the removed public home and
packages screens, as approved by the owner. Do not update snapshots to accept a
Phase 0 visual difference.

Phase 1a visual differences require owner review before updating any baseline.
The local-only visual suite is not run in CI.
