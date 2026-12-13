# Motion and loading: rules for the whole app

_8 Dec 2026. Asked for by the owner: loading screens, page clicks and modals should feel lightly animated and smooth everywhere. Design only; no code written. **Not checked against the app's code**, because the owner's computer was offline. Read the code first and change the file names below if they differ._

**See it:** design canvas, page Mobile. Every phone and tablet board (rows 1–17) has the motion below. Row 17 has the loading screens; tap one to see the page come in. The desktop boards are not animated, but the same rules apply to desktop.

**Two repos:**
- `dinam-ui` (`@kaarmuhilan/ui` and `@kaarmuhilan/tokens`): tokens, dialog, sheet, side panel, toast, button press, `Skeleton`. Section 4, steps 1 and 2. Publish a new version when done.
- `studio-saas`: loading screens and page changes. Section 4, steps 3 to 5. Start after updating the packages.

**Reference file:** `docs/mobile/references/schedule.html` shows the motion in a browser. Match how it feels. Don't copy its code.

## 1. Timings

Use the existing `--ease` and `--dur-*` tokens. Add a token only if the value is missing. No animation library.

| What | Opens | Closes | Easing |
|---|---|---|---|
| Page from the menu or bottom bar | 280 ms, fades in and rises 10 px | none | `cubic-bezier(.2,.8,.2,1)` |
| Record or form (page with a back arrow) | 280 ms, fades in and moves 22 px from the right | Going back: the same from the left | same |
| Content of a tab | 220 ms, fades in and rises 10 px | none | same |
| Sheet (below 720 px) | 300 ms, slides up from the bottom | 200 ms, slides down | in: same · out: `cubic-bezier(.4,0,1,1)` |
| Dialog (720 px and up, desktop too) | 220 ms, fades, rises 16 px, grows from 97% | 180 ms, fades, drops 10 px | same as sheet |
| Side panel (desktop) | 260 ms, as in `STAFF-ACCESS-PLAN.md` | 200 ms | same as sheet |
| Dark background behind a sheet or dialog | 200 ms fade | 190 ms fade | linear |
| Toast | 240 ms, fades and rises 18 px | 180 ms | same as sheet |
| Button, chip, icon press | shrinks to 97% (icons 92%) in 140 ms | same | `--ease` |

- Cards on a page come in one after another, 30 ms apart, up to the fifth. Everything after that comes in together. The whole page is ready in about 400 ms.
- **Nothing waits for an animation.** Links, typing and scrolling work from the first moment.
- Animate only opacity, position and scale. Never height, width or blur.
- The header, bottom bar, side rail and action bar don't move. Only the content does.

## 2. Rules

- **Closing is animated too.** Keep the sheet on the page until its closing animation ends, then remove it. Return focus to the button that opened it.
- **Every way to close looks the same:** ×, Cancel, tapping outside, Escape, the phone's Back button, and after a save.
- **One sheet to another** (for example Edit session to one person): the dark background stays. Only the content changes, with a 180 ms fade. Don't slide twice.
- **Save in a sheet:** the sheet closes first, then the toast comes in.
- **Typing, filters and background refresh never replay the page animation.** Run it only when the page or tab changes.
- **Back** keeps the scroll position and shows the list at once, with no loading screen, if the data is already there.
- **Reduced motion:** with `prefers-reduced-motion`, everything opens and closes at once and the loading blocks don't shimmer.

## 3. Loading

| Situation | Show | Board |
|---|---|---|
| Opening the app | Studio logo, name and a thin moving bar | `M-LoadStart` |
| Page opens with no data yet | Grey blocks in the shape of the real page | `M-LoadToday`, `M-LoadSchedule`, `M-LoadList`, `M-LoadRecord`, `M-LoadHome`, `M-LoadCatalog`, `M-LoadForm`, and `M-LoadListTablet`, `M-LoadRecordTablet`, `M-LoadHomeTablet` |
| Data is on screen and new data is coming | The old list stays and can be used. A thin bar moves under the header | `M-LoadRefresh` |
| Still loading after 8 seconds | "Still loading. Your internet looks slow." above the blocks | `M-LoadSlow` |
| Couldn't load | What failed, what to do, and Try again | `M-LoadFailed` |
| Saving | The button says "Saving…" with a spinner. Cancel is off. The text typed stays | `M-LoadSaving` |

- **Show at once what we already know:** page title, search, tabs, filters, dates. Only the data is grey. Hide counts until they arrive.
- **Blocks must match the real layout** at every width, so nothing jumps. Lists use the same columns as the real cards.
- **Wait 150 ms before showing blocks**, so fast pages don't flash. Once shown, keep them for at least 300 ms.
- The blocks fade out as the real content comes in.
- Blocks shimmer once every 1.4 s, as in DS11. Use `Skeleton` and `SkeletonRows` from the UI package. Replace page spinners.
- "Couldn't load" only replaces the page when there is no data. If a refresh fails, keep the old data and show a toast.
- Getting more of a long list: two grey cards at the end of the list. Not drawn.
- A Save button can't be pressed twice. If saving fails, the sheet stays open with the error inside it.
- Screen readers: `aria-busy` on the area and one "Loading" message. The blocks are hidden from them.

## 4. How to build it

1. **Tokens:** check `--ease` and `--dur-*` in the tokens package of the `dinam-ui` repo against the table. Add what is missing.
2. **Dialog, sheet, panel and toast:** do it once, in the shared components in the `dinam-ui` repo, so every screen gets it. Check first whether `Dialog` already keeps itself on the page while closing. Pages that draw their own overlay should move to the shared one.
3. **Pages:** one small wrapper around the admin route outlet, keyed by the path and not by the query string. Direction comes from the navigation type: a new page moves from the right, Back from the left, menu pages rise. React Router's `viewTransition` is an option if the router version supports it; browsers without it must simply show the page.
4. **Lazy pages:** the `Suspense` fallback is the loading screen of that page, not a spinner.
5. **Loading screens:** one per page type (list, record, dashboard, schedule, form, catalog), used by all pages of that type.

**Order:** dialogs, sheets and toasts first, because the owner sees them most. Then loading screens, then page changes. One commit each.

## 5. Checks

- Open and close every type of overlay in each way listed in §2. Focus goes back to the right button.
- Open and close quickly, twice in a row. Nothing sticks, and the background doesn't stay dark.
- Type in a search box and change a filter: the page animation doesn't run again.
- Slow network: blocks, then content, with no jump. Compare the positions of the first card before and after.
- Fast network: no flash of grey blocks.
- Offline: Couldn't load, and Try again works.
- Reduced motion: no movement at all.
- Screenshot tests run with animations off, so existing screenshots must not change.
- Real phones: one low-cost Android and one iPhone. If it stutters, remove the one-after-another effect first.
