# dinam-ui

Shared design system for Dinam apps.

| Package | What |
|---|---|
| `@dinam/tokens` | CSS variables (`tokens.css`), Tailwind preset, `tokens.json` |
| `@dinam/ui` | React admin components (React 18/19), precompiled `styles.css` |

Published privately to this project's GitLab Package Registry (project `89822872`).

## Use in an app

`.npmrc` (token via env, never committed):

```
@dinam:registry=https://gitlab.com/api/v4/projects/89822872/packages/npm/
//gitlab.com/api/v4/projects/89822872/packages/npm/:_authToken=${NPM_TOKEN}
```

`NPM_TOKEN` = a deploy token or personal access token with `read_package_registry` (in CI: `$CI_JOB_TOKEN` if the project is allowed in this project's job token allowlist, or a deploy token).

```bash
npm i @dinam/ui @dinam/tokens
```

```ts
import '@dinam/tokens/tokens.css';
import '@dinam/ui/styles.css';
import { Button, ToastProvider } from '@dinam/ui';
import { formatDate } from '@dinam/ui/dates';
```

`styles.css` contains component styles and the Tailwind utilities the components use — no preflight/reset, so the app keeps its own base styles. Apps that use Tailwind can also add `@dinam/tokens/tailwind-preset` to `presets` for the same colours in app code.

Theming: override the CSS variables from `tokens.css` (or set `data-theme` / `data-admin-theme`) — don't fork components.

## Develop

```bash
nvm use
export NPM_TOKEN=...   # only needed for publish
npm install
npm run ladle          # previews, one story per DS board
npm run typecheck && npm run lint && npm test && npm run build
```

Working on a component and an app screen together: `npm link` the package into the app temporarily; never commit the link.

## Release

```bash
npx changeset            # describe the change
npx changeset version    # bump versions + CHANGELOG
git commit -am "chore: release" && git push
```

CI on `main` builds and runs `changeset publish`, which publishes any version not yet in the registry.
