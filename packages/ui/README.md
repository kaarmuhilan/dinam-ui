# @kaarmuhilan/ui

React admin components (DS1–DS14). See the repo README for install, `.npmrc` and theming.

```ts
import '@kaarmuhilan/tokens/tokens.css';
import '@kaarmuhilan/ui/styles.css';
import { Button, Dialog, DataTable, ToastProvider, ConfirmDialogProvider } from '@kaarmuhilan/ui';
```

Rules: no routing, data fetching, auth or tenant code inside this package — labels come in as props, links via `UiLinkProvider`.

### TimePicker

```tsx
const [time, setTime] = useState<string | null>('07:30');
<TimePicker label="Ready by" value={time} onChange={setTime} step={15} />
<TimePicker label="Shoot start" value={time} onChange={setTime} min="06:00" max="22:00" required />
```

Values use 24-hour `"HH:mm"` strings or `null`; display uses `"7:30 am"`.
`onChange(value, { valid, draft })` runs on each edit, allowing forms to retain
invalid drafts while preventing submission. `name` submits the clock value.
Use `morningHours` to interpret ambiguous 1–5 as morning, `optional` for an
optional label, and `size="sm"` for 32px fields. `helper`, `error`, `readOnly`,
`disabled`, `id`, and `onBlur` are supported. No app or tenant data is read.

ArrowDown opens the grouped list. ArrowUp/ArrowDown move, Home/End jump,
Enter picks, Tab closes, and Escape closes then restores the last committed
text on a second press. Under 720px the field uses a native time input.
The desktop list uses the native popover top layer where supported, with a
fixed-position fallback for older browsers. `TimeInput` remains available as
a deprecated minutes-based adapter; arbitrary legacy `step` values map to 15
(the new API supports 15, 30, or 60).

`toClock("07:30")` returns 450 minutes; `fromClock(450)` returns `"07:30"`.
These conversions validate exact clock values and never infer am/pm.
