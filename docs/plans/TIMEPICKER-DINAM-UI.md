# @kaarmuhilan/ui — TimePicker + date picker polish (target 0.3.0)

Design boards: **DS5-DatePicker** and **DS16-TimePicker**. Open `time-picker.html` and `date-and-datetime-picker.html` for every state.

## 1. Current state
`@kaarmuhilan/ui@0.2.3` already exports `DatePicker`, `DateTimePicker`, `TimeInput`, `parseTime`, `clockTime` and `displayTime`. `DatePicker` and `DateTimePicker` match the DS5 API.

`TimeInput` is the gap:
- no dropdown list
- no min/max
- no required or optional state
- no error prop
- no read-only
- no small size
- 1–5 is always read as pm
- `step` does nothing on desktop

Package rule: no tenant, routing or data code. Anything that depends on the studio, such as `morningHours`, comes in as a prop.

## 2. TimePicker API (DS16)

```ts
type TimePickerProps = {
  label: string;
  value: string | null;              // "HH:mm" 24h; null = empty
  onChange: (value: string | null, info: { valid: boolean; draft: string }) => void;
  step?: 15 | 30 | 60;               // default 15; list spacing; phone wheel step
  min?: string; max?: string;        // "HH:mm"; outside = struck through, typed = error
  morningHours?: boolean;            // 1–5 with no am/pm → am (makeup). Default false → pm + note
  optional?: boolean;                // shows "optional" next to label
  required?: boolean;                // empty on blur/submit → "Add a time"
  size?: 'md' | 'sm';                // sm = 32px, tables and person rows
  disabled?: boolean; readOnly?: boolean;
  helper?: string; error?: string;   // error wins; external error overrides parse errors
  id?: string; name?: string;
  onBlur?: () => void;
};
```

- Stores `"HH:mm"` and shows `"6:30 am"`. That matches the API and `DateField` formats, so the app converts nothing.
- Keep `TimeInput` for one minor version as a wrapper: minutes ↔ `"HH:mm"`, marked `@deprecated`.

## 3. Behaviour (build exactly this)

### 3.1 Typing
- `parseTime(text, { morningHours })` accepts `6`, `6.30`, `630`, `630p`, `6:30 pm`, `18:30`, `noon` and `midnight`.
- 1–5 with no am/pm:
  - default: read as pm, with warning helper "Read as pm. Add "am" for morning";
  - `morningHours`: read as am, no note.
- While typing, show what was understood on the right of the input (`7:30 am`, mono, muted).
- Blur:
  - a valid entry tidies the text to `displayTime`;
  - an invalid entry stays as typed, with error "Try 6:30, 630p or 18:30";
  - outside min/max shows "Pick a time between {min} and {max}";
  - required and empty shows "Add a time".
- `onChange` fires on every keystroke with the parsed value, or `null` + `valid:false`.

### 3.2 List (desktop ≥ 720 px)
- Opens from the arrow button, ↓, or Alt+↓. Typing doesn't open it.
- Scrolled so the current value, or the nearest option, is in view.
- Groups:
  - Early morning (before 6:00)
  - Morning (6:00–11:59)
  - Afternoon (12:00–16:59)
  - Evening (17:00 onward)
- Group headers read "Early morning · am" and so on. Options sit 4 per row and are generated from `step`. Range: 3:00 to 23:45 by default; with min/max, the full day is shown and out-of-range options are struck through and `aria-disabled`.
- Keyboard while open:
  - ↑ ↓ move one option; Home/End move to the first or last option.
  - Enter picks.
  - Esc closes. A second Esc restores the last committed text.
  - Tab closes without picking.
- Picking fills the field, closes the list and keeps focus in the input.
- Click outside closes.
- Popover:
  - width 100% of the field, min 240;
  - max-height 280;
  - flips above if there's no room below;
  - aligns right when the field is in a right column (`align="end"` auto via `getBoundingClientRect`).
- Footer hint: "↑ ↓ move · ↵ pick · or type 630p".

### 3.3 Phone (< 720 px, existing `useMobilePicker`)
- Same closed field. Tapping opens the native wheel: a hidden `<input type="time" step={step*60}>` over the field.
- No custom list.
- `size="sm"` stays on phones so two person rows fit side by side.

### 3.4 Inside DateTimePicker
- Extract the option grid to `TimeOptionGrid` (internal) and use it in the DateTimePicker time column, so desktop shows the same buttons and states.
- The mobile step 2 keeps the period tabs + wheel already in DS5.

### 3.5 Accessibility
- Input: `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant` (option ids `${id}-opt-HHmm`), `aria-autocomplete="none"`.
- List: `role="listbox"`, with group `role="group"` + `aria-labelledby`. Options: `role="option"`, `aria-selected`, `aria-disabled`.
- The helper/error is linked with `aria-describedby`; the error also sets `aria-invalid` and `setCustomValidity` (forms block on submit as today).
- The arrow button: `aria-label="Show times"`, `tabIndex={-1}`.

## 4. States and tokens (DS16 board, DS11 tokens)

| State | Look |
|---|---|
| Empty | placeholder `6:30 am` muted; clock icon 16 muted |
| Hover | border `--line-strong`; arrow bg `--surface-2` |
| Focus / typing | border teal, ring `0 0 0 3px #CFE5E4`; parsed echo on right |
| Filled | mono text; helper "✓ Got it" teal (only right after a pick/blur) |
| Read as pm | border + ring amber; helper amber with warning icon |
| Error / out of range / required | border `--danger`, helper red with icon |
| Disabled | bg `--surface-2`, text muted, lock helper ("Set by the package") |
| Read-only | dashed border, no arrow, no list |
| Small | height 32, font 13, icon 14 |
| Open | arrow flips up, teal tint; popover glass `rgba(255,255,255,.92)` + blur 24, radius 16, shadow `--shadow-pop`, enter 160 ms drop + scale .98 |

Options:
- default: white, line border;
- hover: `--surface-2`;
- keyboard active: 2px teal outline;
- next to the value: teal 9% tint;
- selected: solid teal, white text;
- not allowed: struck through, 40% opacity.

Field height is `--control-h` 38 and radius `--r-field` 12, the same as DatePicker.

DatePicker visual audit (DS5 board), to check against the current build:
- Field: 38 tall, weekday suffix 12.5 muted, clear ×.
- Popover radius 20, glass .9 + blur 24, presets column 150.
- Day cell 36×36 pill; today ring 1.5px teal; selected glossy teal + pop 260 ms.
- Range band `#CFE5E4` 75%.
- Busy dots: 4px, max 3, amber when ≥ fullAt.
- Mobile sheet: radius 24, chips 30, cells 36, confirm 44 full width.

Fix only what differs.

## 5. Tasks


| # | Task | Done when |
|---|---|---|
| T1 | `parseTime(input, { morningHours })` + `toClock("HH:mm")` / `fromClock` helpers in `time.ts` | unit tests: 6, 630, 630p, 5 (pm + flag), 5 with morningHours (am), 18:30, noon, 24:00 ✗, 7.75 ✗ |
| T2 | `TimeOptionGrid` (internal): groups, step, min/max, selected/near/active, ids | renders 3:00–23:45 in 4-col groups; disabled outside range |
| T3 | `TimePicker` desktop: combobox + popover, typing echo, blur tidy, errors, keyboard (§3.2), flip/align | RTL tests for keys, Esc twice, Tab, click outside, min/max, required |
| T4 | `TimePicker` phone: native wheel under 720 px | matchMedia mocked test; value round-trips |
| T5 | States/sizes CSS in `styles.css` with DS11 tokens (§4) | Storybook/visual page matches DS16 states grid |
| T6 | DateTimePicker uses `TimeOptionGrid` for its desktop time column | existing DateTimePicker tests pass; clash note unchanged |
| T7 | `TimeInput` → deprecated wrapper over `TimePicker` | old call sites still compile |
| T8 | DatePicker visual audit fixes (§4) | side-by-side with DS5 board |
| T9 | Changeset, publish `@kaarmuhilan/ui@0.3.0` | package on registry |


### Order and commits
T1 → T2 → T3 → T5 → T4 → T6 → T7 → T8 → T9.

Suggested commits:
- `feat(ui): TimePicker with list, min/max, morningHours`
- `refactor(ui): DateTimePicker uses TimeOptionGrid`
- `chore(ui): release 0.3.0`

## 6. Component QA
- Type `630p` → field shows "6:30 pm" on blur and stores `"18:30"`.
- Type `5` in photography → amber note. In makeup → 5:00 am, no note.
- ↓ opens the list at the value; ↑ ↓ Enter picks; Esc Esc restores; Tab leaves the value.
- With min 6:00 and max 22:00: 23:00 is struck through; typing 23:00 shows the range error and the form won't submit.
- Required and empty on submit: "Add a time", and focus goes to the field.
- Read-only: no arrow, no list. Disabled: lock helper.
- Phone: the native wheel opens with the right minute step; the closed field looks the same.
- The list never clips inside cards (`overflow` / stacking): it renders in a portal, or the parent gets `:has(.is-open){z-index}`.
- DateTimePicker: the desktop time column uses the same buttons; busy clash note still shows; mobile two-step unchanged.
