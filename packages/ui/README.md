# @dinam/ui

React admin components (DS1–DS14). See the repo README for install, `.npmrc` and theming.

```ts
import '@dinam/tokens/tokens.css';
import '@dinam/ui/styles.css';
import { Button, Dialog, DataTable, ToastProvider, ConfirmDialogProvider } from '@dinam/ui';
```

Rules: no routing, data fetching, auth or tenant code inside this package — labels come in as props, links via `UiLinkProvider`.
