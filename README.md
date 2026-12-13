# dinam-ui

Shared design system for Dinam apps.

| Package | What |
|---|---|
| `@kaarmuhilan/tokens` | CSS variables (`tokens.css`), Tailwind preset, `tokens.json` |
| `@kaarmuhilan/ui` | React admin components (React 18/19), precompiled `styles.css` |

Published privately to GitHub Packages.

## Use in an app

`.npmrc` (token via env, never committed):

```
@kaarmuhilan:registry=https://npm.pkg.github.com/
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

`NODE_AUTH_TOKEN` = a GitHub personal access token (classic) with `read:packages` for local installation. GitHub Actions uses `GITHUB_TOKEN` with appropriate package permissions.

```bash
npm i @kaarmuhilan/ui @kaarmuhilan/tokens
```

```ts
import '@kaarmuhilan/tokens/tokens.css';
import '@kaarmuhilan/ui/styles.css';
import { Button, ToastProvider } from '@kaarmuhilan/ui';
import { formatDate } from '@kaarmuhilan/ui/dates';
```

`styles.css` contains component styles and the Tailwind utilities the components use — no preflight/reset, so the app keeps its own base styles. Apps that use Tailwind can also add `@kaarmuhilan/tokens/tailwind-preset` to `presets` for the same colours in app code.

Theming: override the CSS variables from `tokens.css` (or set `data-theme` / `data-admin-theme`) — don't fork components.

## Develop

```bash
nvm use
# Set NODE_AUTH_TOKEN if registry authentication is needed
npm install
npm run ladle          # previews, one story per DS board
npm run typecheck && npm run lint && npm test && npm run build
```

Working on a component and an app screen together: `npm link` the package into the app temporarily; never commit the link.

## Release

```bash
npx changeset            # describe the change
npx changeset version    # bump versions + CHANGELOG
npm install --package-lock-only
git add .
git commit -m "chore: release" && git push
```

CI on `main` builds and runs `changeset publish`, which publishes any version not yet in the registry.
