# @dinam/ui

## 0.2.3

### Patch Changes

- Open and close motion for dialogs, drawers, confirm and toasts; press feedback; motion tokens
- Updated dependencies
  - @dinam/tokens@0.2.3

## 0.2.2

### Patch Changes

- Date picker: use the real `--admin-text-muted` token (was the undefined `--admin-subtle`), so outside-month days and weekday labels are grey; day and month text uses the admin text colour instead of inheriting the page's.

## 0.2.1

### Patch Changes

- Date picker: reset its own buttons and input so page-level `button`/`input` styles can't add borders, pill shapes or min-heights; muted outside-month days; current month marked in the month grid; short month shows "Sep" not "Sept".

## 0.2.0

### Minor Changes

- Toast: four tones (positive, negative, info, warning) in the DS15 tone-glass style, bottom-right stack of up to 3, optional description line, hover pauses the timer, negative stays until closed. `error: true` still works and maps to the negative tone.
