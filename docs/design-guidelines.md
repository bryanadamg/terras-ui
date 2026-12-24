# Terras design guidelines

The rules behind the Terras look, and the reason for each. The component API is
in the [README](../README.md); this page is for deciding *what* to use and *why
it looks the way it does*. terras-erp is the source of truth: when a rule here
disagrees with erp's `globals.css` / `xpTheme.tsx`, erp wins and this page gets
fixed.

## One look

There is one Terras look, used by erp, crm and sku alike. It is built from three
layers:

- **Sapphire Frost** is the shell: a near-white cool sidebar, flat sapphire title
  bands and section bands, dialogs on the same cool white, the phone screens.
- **Porcelain** is the inside of a list window: a warm off-white toolbar, tab
  strip, table head and status bar, ruled with hairlines.
- **Classic controls** come from Windows XP: bevelled buttons, recessed fields,
  ruled tables, an 11px Tahoma face. A bevel means *you can press this*.

Inside the Porcelain the accent shows up only as a marker: the active tab's cap,
the sort arrow, the focus ring. That keeps a page from reading all blue.

Apps put `.ui-style-classic` on `<html>`. The class name is historical, not a
choice between themes. The `.ui-style-blueprint` block is deprecated (goes in
2.0.0) and the indigo `:root` defaults are leftovers; don't design for them or
weigh a change against them.

## Colour

Components never hard-code a colour. Use `S.cssVar('token', '<fallback>')`, and
add a token if none fits. The only literals are black or white alpha shadows,
glows and overlays, and canvas content.

| Role | Tokens | Rule |
| --- | --- | --- |
| Accent | `--terras-accent` (`#1f4fd1`), `-deep`, `-bright`, `-inactive`, `-edge` | The brand blue: title bands, sidebar bands, primary buttons, pressed toggles, markers |
| Surfaces | `--terras-win-*`, `--terras-win-well` | Name the surface by its role, not its colour |
| Text | `--terras-win-text`, `-text-2`, `-text-3`, `--terras-on-solid` | Three tiers, plus text on a solid fill |
| Status | `--terras-status-*`, `--terras-chip-*` | Report state. **Does not follow the accent**: a blue chip stays `#0058e6` whatever the accent becomes |
| Tone ramps | `--terras-tone-{green,amber,red}-*` | Shared by the red, amber and green chrome |

A component token that shares a value **and** a meaning with a semantic token
points at it with `var()`, so changing the palette means changing the semantic
list only. Two tokens with the same hex but different jobs stay separate (the
close box's red hover is not the danger tone).

A token may only reference its own block or `:root`; `node tools/check-tokens.js`
enforces it. erp sets the theme class on nested elements too, and a custom
property resolves its `var()` where it is declared.

### Tones are closed sets

Each vocabulary below is fixed. erp once grew about 19 near-copies of these;
centralising them is half the point of this package. A new tone means first
showing that erp's real screens use one.

| Vocabulary | Words | What it means |
| --- | --- | --- |
| Title bar (`ShellTone`) | blue, red, amber, green, grey | The severity of what the bar heads. Blue is the default |
| Status (`ChipFamily`) | gray, amber, blue, green, red | The state a record is in |
| Button (`ButtonTone`) | default, primary, success, danger | The intent of an action |
| Toggle (`ToggleTone`) | blue, green, red, amber | A pressed control, so there is no grey |
| Toast | green, red, amber, blue | The same words as Toggle, on purpose |
| ActionButton | Button's four, plus warning | warning exists because erp's action columns use it |

erp's `create` / `neutral` / `launch` button tones map to `success` / `default` /
`primary`. A shade of difference in erp is drift, not a reason for a new tone.

## Type

Five sizes, the ones components actually paint: `xs` 9 (status chips), `sm` 10
(caps labels, sub-text), `sub` 10.5 (sidebar sub-item), `base` 11 (controls,
body, table head) and `title` 12 (title bars, table cells). Use `S.fs` rather
than a bare number.

- **No display size.** erp's big sizes (13 to 26px) are one-offs per print sheet
  and KPI tile. A desktop KPI tile is painted in the app from `panel()`.
  `StatTile` is the phone's and sizes itself.
- **The caps label** is always the same four things together: `fs.sm`, bold,
  uppercase, `--terras-tracking-caps`.
- **Faces:** Tahoma for the classic UI; `--terras-font-data` for figures and
  readouts (the UI face unless the app opts into a data face, as erp does with
  JetBrains Mono); a monospace for codes; the system face on phones, because
  Tahoma ships on neither iOS nor Android.

## Shape and depth

- **Corner radii get smaller as you nest:** window 8, section 6, then button,
  input and chip 3. Every theme uses the same values.
- **Cards lift softly:** the page `Window` and `Modal` use a 1px edge and a soft
  shadow. The hard 2px bevel and drop shadow are only for things you press, and
  for the popout shadow (`--terras-shadow-pop`).
- **Reuse the primitives** in `styles.js` (`bevel`, `panel`, `recessed`,
  `titleBar`, `toolbar`, `field`, `button`) for one-off surfaces. Re-typing the
  chrome by hand is how erp ended up with 20 slightly different view shells.

## Picking the right component

| You need | Use | Not |
| --- | --- | --- |
| A page | `Window` inside `AppFrame` | A hand-built frame |
| To ask a question | `useConfirm` / `ConfirmModal` | `window.confirm`, a toast |
| To say a form was rejected | `FormError` at the top of the form | A toast, a callout |
| To confirm something happened | A toast | A modal |
| To show something is loading | A skeleton shaped like the content | A "Loading…" row |
| A wait with no known shape | `Loading` | A spinner you drew |
| To show nothing is there | `Table.EmptyRow` / `EmptyState` | A blank pane |
| To report a record's state | `Chip` | `ToggleChip` |
| A pressed or unpressed control | `ToggleChip`, `FilterChipBar` | `Chip`, toggle chips spaced by hand |
| A document or item code | `CodeChip` | `Chip` |
| An icon button in a table row | `ActionButton` | A `Button` at `sm` |
| A section inside a list row, dialog or dashboard | `FormSection` with `tone` | Solid section bars stacked under the page's own |
| A From/To date filter | `DateRange` | Two date inputs spaced by hand |
| A long list of options (100 or more) | `Combobox` | `Select`, `<datalist>` |

**Row backgrounds have three meanings and must not be swapped:** `expanded`
(light blue, the detail panel is open), `selected` (darker blue, ticked for a
bulk action), `highlighted` (amber, a scroll target or search hit).

### Look-alikes kept apart on purpose

- **`LogoutButton`** is flat red and **`Button` `danger`** is bevelled. Logout
  sits on the flat header band; Delete sits in a window. Making the danger tone
  flat would change every Delete button in all three apps.
- **`ActionButton`** is not a size of `Button`. A raised bevel looks chunky at
  20px, so the row action is flat.
- **The close box** is a ghost at rest and goes red only on hover. The colour
  change is what tells you it closes, so its resting face must not be red.
- **`LoginScreen`** is not window chrome. Sign-in happens outside the app, so
  it is the suite's deep blue in every app.

## Motion

- **One set of timings:** `--terras-motion-press` (90ms), `-enter` (260ms,
  slows into place) and `-exit` (180ms, speeds away). Exits are shorter so that
  dismissing something never holds up the next tap.
- **Open fast, close slow** where hovering opens something: the sidebar opens
  after 120ms and closes 200ms after you leave, so cutting a corner on the way
  to the table doesn't snap it shut.
- **Delays keep things from flashing:** skeleton bars wait 250ms, the boot splash
  waits 250ms and then stays at least 400ms, tooltips wait 900ms (about the
  browser's own delay) so they don't fire as the mouse crosses a dense table.
- **`prefers-reduced-motion`** turns the movement off, not the change itself.

## Phones (767px and narrower)

- **One header band per screen** (`MobileHeader`). Sections are `MobileCaption`s
  over white cards, not stacked title bars.
- **Finger-sized targets:** rows are 64px and the whole row is the tap target;
  inputs are 44px with 16px text (smaller text makes iOS Safari zoom the page on
  focus); `Button size="touch"` is 48px. `.terras-touch` applies these sizes to
  the classic components.
- **The screen's main action goes in `MobileShell`'s `actions` bar.** Quick
  entry goes in a `BottomSheet`, not a new page. Toasts sit above the action bar.
- **Interface scale is off on phones** so the 44px targets stay 44px.

## Words

- **A field hint** (`FieldLabel` `hint`) states the rule people need every time.
  A one-time explanation of *why* goes in `title`.
- **A toast never asks a question.** If people have to answer, it's a modal.
  Errors stay up about 7s, other toasts 4s, and only an error uses
  `role="alert"`.
- **A delete asks twice**, and the second button stays disabled for 800ms so a
  double-click can't answer both.
- **Translated column headers get a `data-col`.** Otherwise the column key
  changes when the language does.

## The mark

The Terras mark (`src/assets/terras-mark.svg`) is a fixed two-colour logo, a
`#0058e6 → #08a5ff` gradient. It keeps that gradient when the accent changes,
because it is not the accent. Don't recolour it per screen, and don't add a
one-colour version until something needs one. Usage is in
[`src/assets/README.md`](../src/assets/README.md). The code is MIT-licensed; the
mark is not (see `NOTICE`).

## Adding to the system

1. **Find erp's version first.** This package removes duplicates; it isn't where
   new designs start.
2. **Reuse a tone, token and primitive** before adding one. If you add a token,
   put it in both `tokens.css` and `tokens.json`, then run `check-tokens.js`.
3. **Use slots, not dependencies.** Icons, tooltips and avatars are passed in
   (render props or nodes), because the apps use different icon sets.
4. **The app owns state.** Paging, auth, routing, storage and fetching stay in
   the app; components take controlled props and callbacks.
5. **Choose the version bump honestly.** A deliberate visual change is a minor
   and reaches every app on its next install, so say so in the commit.
