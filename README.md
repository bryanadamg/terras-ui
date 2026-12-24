# terras-ui

Shared design tokens (colors, radii, fonts, status chip colors) and UI components for Terras apps: `terras-erp`, `terras-crm`, `terras-sku`.

Values mirror `terras-erp/frontend/app/globals.css` and `xpTheme.tsx` — that repo is the source of truth for design decisions; this package is a mirror kept in sync by hand. There is **one Terras look** (Sapphire Frost shell, Porcelain list chrome, classic XP controls); the rules behind it and the reasons for them are in [`docs/design-guidelines.md`](docs/design-guidelines.md).

The repo is public: apps install it straight from its git tags with no token (terras-erp does). It is also published to **GitHub Packages** (`npm.pkg.github.com`, scoped `@bryanadamg`), which needs a token to install — terras-crm and terras-sku still use that route.

Tokens live in `src/tokens/`; shared components (table shell, modal wrapper, buttons, badges/chips, etc.) go in `src/components/` as they're extracted from the consuming apps.

### Components

Plain `React.createElement` (no JSX) so no build step is required to consume them — `react` is a peerDependency, not bundled. Hand-written `.d.ts` files ship alongside, so TS apps get types without a build.

| Import | What it is |
| --- | --- |
| `components/AppFrame` | erp's inset desktop shell — the `Sidebar` (its props as `sidebar`) and the page as two cards on a darker desk, the rail card sized from the Sidebar's drawn width and grown toward an approaching cursor. Children fill the page card |
| `components/AppHeader` | Full-bleed blue top band — page name + global actions |
| `components/Sidebar` | Nav rail: brand block, flat items and/or gradient sections, footer — collapses to an icon rail. `IdentityCard` is the account card for its `footer`, `SidebarAction` the solid action (Quick Scan) for its `top`, `AvatarFrame` the card's white photo well on its own (`size`, default 30) for a profile page |
| `components/Window` | The view frame — under classic a card like `Modal` (one 1px edge, soft lift) around Porcelain list chrome (flat warm toolbar, body and status bar); the 2px bevel elsewhere — + `.TitleBar` / `.Toolbar` / `.Separator` / `.Count` / `.Body` / `.StatusBar` |
| `components/Modal` | The page's chrome one layer up — under classic, `Window`'s flat accent title bar framed like the page card (one 1px edge, soft shadow) on the Sapphire Frost near-white: backdrop, title bar with close box, footer actions. `modeless` drops the backdrop and makes the panel draggable |
| `components/ConfirmModal` | Confirm/cancel dialog — a `Modal` + `Button` composition, `tone` picks the confirm button (`warning` maps to the plain face). `ConfirmProvider` + `useConfirm` make it awaitable in place of `window.confirm`, asking twice before a delete |
| `components/FormSection` | Field group under a solid header bar — the accent under classic, matching the sidebar's section bands. `tone` (a status family) swaps it for a flat box with a tinted header, for a section nested in a list row, dialog or dashboard |
| `components/Table` | Ruled classic table (`.EmptyRow` for the empty state — with an optional `icon` slot, `stickyCols` to freeze leading columns, `dense` / `striped` for erp's list-view density and zebra rows, `resizable` + `useColumnWidths` / `ResizableTable` for draggable column borders, `.SortableTh` + `useSortable` / `useServerSort` for sortable headers, `useRowSelection` + `.SelectAllCell` / `.RowCheckboxCell` for bulk-select, `.ExpanderCell` + `.ExpandedRowPanel` + `rowStateBg` for rows that open a detail panel) |
| `components/ColumnsButton` | Excel-style hide/show columns for a `<table data-cols="id">` — a toolbar dropdown of checkboxes plus a right-click Hide / Show on the header row, a bar marking where columns are hidden. Controlled (`hidden` + `onHiddenChange`); saving the choice stays in the app |
| `components/Skeleton` | Loading stand-ins that carry the shape of what's coming — `TableSkeletonRows` (rows that measure their own table; `TableSkeleton` + `useTableSkeletonMetrics` are its parts), `ListSkeleton`, `MobileListSkeleton` (a phone's card), `SkeletonValue` (one figure in a tile or toolbar), `PanelSkeleton`, `CardGridSkeleton`, `TableBlockSkeleton`, `LoadingLabel` (the word for a screen reader), and the `Loading` marquee for a wait with no shape |
| `components/MasterDetail` | erp's Settings list/detail panel — one `FormSection` frame that fills its parent, a list strip down the left (`MasterDetailGroup` caps headings, `MasterDetailItem` rows: hover tint, solid blue when `selected`, Enter/Space to pick) and the selected item's detail beside it, each half scrolling on its own. `DetailSection` (caps caption + body) and `Callout` (one-line tinted notice + action) build the detail pane. Selection and remembering it stay in the app |
| `components/Permissions` | Role/user permission chrome from erp's Access Control — `PermissionPicker` (the editable grid: sections of resource rows, one intent-tinted chip per action; granting an action grants what it `requires` — default `viewRequires`, every action needs its row's `view` — and a required grant stays locked on; `locked` = inherited from the role), plus the `PermissionChip` / `PermissionSectionTable` / `PermissionCountPill` it is built from for a read-only breakdown, and `actionIntent`. The catalogue, fetch and save stay in the app; `value` is whatever key the app selects by (id or code) |
| `components/DetailGrid` | Read-only record fields as a `<dl>` — `.Detail` cells, stacked across `columns` or `inline` (label left, value right); empty values hold their place with a muted — |
| `components/EmptyState` | "Nothing here" for a pane that isn't a table body — recessed well, optional glyph slot, italic message, room for an action under it |
| `components/ScrollEnd` | A list that loads as it scrolls: `ScrollEnd` (sentinel inside `Window.Body`, calls `onMore` ~600px before the end) and `ScrollStatus` (the "N of M loaded" `Window.StatusBar`). The fetch stays in the app |
| `components/Pager` | Prev/next paginator footer — the row window on the left, `Prev` / `Page x / y` / `Next` on the right. Is a `Window.StatusBar`; `inline` fits it into one you already render |
| `components/Tabs` | Tab strip seated in the pane below it — renders the row only. Under classic, inactive tabs are bare labels and the active tab carries a 2px accent cap |
| `components/ProgressBar` | Recessed progress track — up to three stacked segments, a threshold marker, `outside`/`inside` percent label |
| `components/Sparkline` | Inline-SVG trend line coloured by status family, dot on the latest point. No stat tile beside it — see below |
| `components/Toast` | `ToastProvider` + `useToast` — transient feedback stack, bottom-right, with a progress-toast handle for long jobs |
| `components/Tooltip` | Styled hover bubble for one element (no wrapper), `GlobalTooltip` to park native `title`s app-wide and echo clipped text, and the `FloatingLayer` / `useHoverAnchor` base any popout sits on |
| `components/Button` | Raised bevel button, tones `default` / `primary` / `success` / `danger`, sizes `sm` / `md` / `lg` / `touch` (finger-sized, for phone screens) |
| `components/ActionButton` | Compact flat button for a table's action column — five tones incl. `warning`, icon slot, `title` as a styled tooltip |
| `components/Menu` | Row "⋯" menu — `useFloatingMenu` (one open per table), `FloatingMenu`, `MenuTriggerButton` |
| `components/WindowCloseButton` | The title bar's close box — grey at rest, red on hover. `Modal` renders it; use it directly in any window title bar you paint yourself |
| `components/FeedbackDialog` | The in-app feedback form (one message box, pasted or attached screenshots with a black-out editor, opt-in name) — anonymous by default; the app owns the trigger button and `onSubmit` |
| `components/HeaderButton` | Controls for the app header band — `HeaderButton` (default) and `HeaderSelect`: a frosted white wash over the band, a dark edge and top highlight, white text; hover brightens the wash. For scan/feedback/search buttons and the language picker in `AppHeader`'s `right` slot. `LogoutButton` stays the one flat red action |
| `components/LogoutButton` | The header's logout control — erp's flat red, deliberately not the `danger` tone (see below) |
| `components/MobileShell` | The phone shell (+ `useIsMobile`, `(max-width: 767px)`, false on the server): `header` slot (usually `MobileHeader`), scrolling page on the cool phone ground, an `actions` bar pinned above the tabs for the screen's main action, a light tab bar in the sidebar palette marked like the rail's active row (`tabs: { key, label, icon?, active?, onClick }[]`), and an optional full-menu sheet (`menu` sections, controlled `menuOpen`/`onMenuOpenChange`). With `menu`, a trailing menu tab is lit while open or when no tab is active; the page stays mounted under the sheet. Pass `pageKey` (the route or record id) and each new screen starts at the top and eases in: `pageTransition="push"` when a record opens (in from the right), `"pop"` going back (from the left), default `"rise"` for a tab, whose sections build in one after another. `usePageTransition(path)`, from the same entry, picks between them by path depth. Pass `onRefresh` (returning a promise) for pull to refresh: the spinner runs until it settles, and the app reports the result (a toast). Routing, icons and header contents stay in the app |
| `components/MobileHeader` | A phone screen's one band: the flat accent title band with erp's dot matrix fading in from the right, a large title over a small `subtitle`, an optional back button (`onBack`, `backIcon` slot) and a `right` slot; `children` render under the title row (a screen-wide SearchField). Reaches up behind the status bar of an installed app |
| `components/MobileList` | Phone list card (white, form-section edge, 8px radius) of `MobileRow`s: 64px, the whole row is the tap target (`onClick` → button, `href` → link), `lead` / `title` / `meta` / `trail` slots and a chevron when it navigates. `MobileCaption` heads a card instead of a title bar; `Initials` is the round letter avatar, optionally tinted in a status family |
| `components/StatTile` | A key figure on a small card (`value`, grey `unit`, `label`, optional `family` tint); `StatGrid` lays them in equal columns (default 3) |
| `components/BottomSheet` | Phone quick-entry dialog sliding up over the screen it acts on: scrim, grab handle, title, `Cancel` action, focus in and back out, Escape. Drag the handle down (or flick) to close; scrim, Escape, Cancel and the drag all slide it away before `onClose`. Same contract as Modal: render while open, unmount to close |
| `components/Field` | `Input`, `Select`, `Textarea`, `Label`, `SearchField` — recessed field chrome. The fields forward their `ref` (react-hook-form's `register` works on them); `SearchField` passes any other attribute (`aria-label`, `id`, `onKeyDown`, `data-*`) and its ref to the `<input>`, so no `display: contents` wrapper is needed to name or mark it. `DateRange` is a toolbar's From/To day boxes: `from`/`to` as `YYYY-MM-DD` or `''`, one `onChange(from, to)`. `FieldLabel` (bold form label + optional hint) and `FormError` (the submit-rejected banner) |
| `components/Combobox` | Type-to-search single select — trigger with a ▼ well, portaled popup with its own search box |
| `components/Chip` | Status chip over the five shared status families |
| `components/CodeChip` | A document or item code — unboxed monospace, `tier` 1 (this row's own code: bold) or 2 (a code pointing elsewhere: muted, smaller), `link` for one that jumps somewhere (pale blue badge). A clipped code pops out whole on hover. Never a status — that's `Chip` |
| `components/ToggleChip` | Pressed/unpressed chip, tones `blue` / `green` / `red` / `amber` |
| `components/FilterChipBar` | Segmented "pick one (or many) of these" filter row |
| `components/SegmentedBar` | Its stateless sibling — a flush group of plain actions |
| `components/LoginScreen` | The sign-in screen — wordmark, suite panel, two-step form, ID badge (+ `.SuitePanel` / `.IdCard` / `.StatusDot`) |
| `components/BootSplash` | Pre-chrome boot screen + `useBootIndicator`, the two guards that keep it from flashing |
| `components/AppLoadBar` | Determinate strip for a boot-time data load — takes `done` / `total`, the counting stays app-side |
| `components/AccessDenied` | Panel swapped in for a route's content when the user lacks its permission — the shell stays around it, `onBack` is a callback, not a router |
| `components/CityMatrix` | The dot-matrix city behind the sign-in field — a canvas of blinking dots over a generated grid |
| `scanner` | `useScannerFocus(ref, active?)` — keeps a scan box focused for a keyboard-wedge barcode scanner and pulls stray keystrokes into it. Camera scanning stays app-side |
| `types` | Type-only: the shared prop vocabularies (`ShellTone`, `ButtonTone`, `ChipFamily`, `ToggleTone`, …) — `import type { ShellTone } from '@bryanadamg/terras-ui/types'` instead of restating the words locally |
| `styles` | The style primitives the above are built from (`bevel`, `panel`, `recessed`, `titleBar`, `toolbar`, `field`, `button`, `toggleChip`, `cssVar`, `font`, `fs`, `trackingCaps`) — for a one-off surface that has no component yet |

A number field in a dense grid row takes `className="terras-nospin"` to drop the
native spinner, which otherwise eats a third of a 46px box. It's opt-in per
input: in a standalone form field the spinner has room and is worth keeping.

Reach for `Combobox` over a `Select` once a list runs past a hundred or so
options: a native select cannot be typed into, and a native `<datalist>` paints
the browser's own suggestion list rather than classic chrome. Its popup is
portaled to `document.body`, which is what lets it escape a `Modal` body's
`overflow: auto` and stay glued to a modeless panel while it is dragged.
Each option's `subLabel` (its code) sits beside the name, capped at 45% of the
row so a long code trims itself rather than the name. Where the code is what
tells options apart — BOMs whose codes share a long item prefix — pass
`stackSubLabel` to put it on its own full-width line under the name instead.

`Table`'s `stickyCols` is Excel's freeze panes: the first N columns hold still
while the rest scroll sideways, for a table wide enough that an operator would
otherwise lose which row they are reading. Give it the columns that identify a
row (a code, a name), not as many as fit — every frozen column is width the
scrolling half no longer has. Offsets are measured from the laid-out cells, so
the frozen columns may be content-sized; a row whose cell spans across the
boundary, such as a `colSpan` group header, stays unfrozen rather than being
pinned wider than the frozen region.

`dense` and `striped` give a `Table` erp's list-view look (`listViewTheme.tsx`
`lvTd` / `lvZebra`): 11px cells padded `4px 6px` under a `2px 6px` header, and
every other body row on `--terras-row-stripe`. Both are off by default — a
plain classic table stays ruled, not striped. The stripe sits on the row, so a
row that paints its own state ground (`rowStateBg`) keeps it, and hover and
selection still paint over it. It counts data rows only: give a section
heading or an expanded row's detail `<tr>` `className="terras-row-nostripe"`
and the rows after it keep their parity.

`resizable` lets the user drag a header cell's right border to size that column
(double-click the border to reset). The table then becomes exactly as wide as
its columns, so dragging one moves nothing else — past the pane, the pane
scrolls. Widths aren't persisted: a grid restored at px widths from another
window size or UI scale comes back the wrong width for its pane. Borders are
taken from the last header row, so a band row over grouped columns is fine; a
header with `rowSpan` cells isn't resizable. A grid that paints its own cells
instead of `.terras-table` uses `ResizableTable` (a plain `<table>`, `defaults`
for widths it used to hand-write in a `<colgroup>`; other `<table>` attributes
such as `id` or `data-*` pass through) or `useColumnWidths` directly. A column
the app hides with `display: none` (on its cells and its `<col>`) is skipped
when borders are measured; after showing or hiding one, dispatch a bubbling
`terras-columns-change` event on the table and dragged widths reset — they were
measured for the old set of columns, so a re-shown one would come back at 0.

`ColumnsButton` hides columns that way and fires that event for you. Tag the
table `data-cols="<id>"` and put `<ColumnsButton table="<id>" hidden={…}
onHiddenChange={…} />` in its toolbar. Columns come from the table's last header
row and are hidden by an injected stylesheet, so the view's cells are untouched;
unlabelled cells (chevron, checkbox, actions) can't be hidden. A column's key —
what `hidden` holds — is its header cell's `data-col`, else its text, so **give a
translated header a `data-col`**, or switching language changes its key and the
column comes back. Saving `hidden` is the app's: erp keeps it per user on the
server (`/preferences/table_cols_<id>`) and caches it in localStorage so a reload
doesn't flash the hidden columns. A row holding a `colSpan` cell (detail panel,
empty state, totals) keeps all its cells. `labels` and the `icon` / `hideIcon` /
`showIcon` slots are for the app's language and icon set.

```jsx
const [hidden, setHidden] = useStoredState('cols:orders', [])

<Window.Toolbar>
  <ColumnsButton table="orders" hidden={hidden} onHiddenChange={setHidden} icon={<Columns3 size={12} />} />
</Window.Toolbar>
<Table data-cols="orders" resizable>
  <thead><tr><th data-col="code">{t('code')}</th><th data-col="qty">{t('qty')}</th><th /></tr></thead>
  …
</Table>
```

Sorting is a header cell plus a hook, and the hook decides where the sort
happens. `useSortable(rows, { code: r => r.code, qty: r => r.qty })` reorders in
memory and is only correct when the view holds the **whole** set; a paged list
the server sorts takes `useServerSort()` and feeds `sort` into its query instead
— sorting one page client-side puts the wrong rows on page 1. Both cycle
asc → desc → off (`nextSortState`, exported for a sort kept in a URL param), and
empty values sort last either way. `Table.SortableTh` owns the pointer, the
`aria-sort`, the ▲/▼ mark and `userSelect: none`; a null `colKey` renders a
plain header, so a config-driven column list keeps one call per column:

```jsx
const { sorted, sort, toggle } = useSortable(rows, { code: r => r.code, qty: r => r.qty })

<Table.SortableTh sort={sort} colKey="code" onSort={toggle}>Code</Table.SortableTh>
```

Bulk selection keeps the **row objects**, keyed, so the selection survives
paging and a bulk action never has to look a row up in a page that is no longer
on screen. The header checkbox is page-scoped on purpose — it adds or clears the
eligible rows you can see, and rows ticked on other pages stay ticked — and it
owns the indeterminate state, which is a DOM property with no attribute form.
`selectable` excludes rows that can't take the action. A row checkbox stops its
click from reaching the row, so a clickable row doesn't also open. The checkbox
column comes first, before any expander:

```jsx
const sel = useRowSelection(rows, r => r.id, { selectable: r => r.status !== 'LOCKED' })

<tr><Table.SelectAllCell allSelected={sel.allPageSelected} someSelected={sel.someSelected} onChange={sel.togglePage} />…</tr>
<tr><Table.RowCheckboxCell checked={sel.isSelected(row)} onChange={() => sel.toggle(row)} label={row.code} />…</tr>
```

Load a table with `TableSkeletonRows`, not a "Loading..." row: the bars sit in
the table's own columns and ruling, so nothing jumps when the data lands. It
counts the columns off the live `<thead>`, fills the scroll box's free height and
remembers the real row height for the next load. Show it while the first fetch is
in flight and `Table.EmptyRow` once that has resolved empty. The bars stay
invisible for 250ms (chrome.css), so a fast response never flashes grey:

```jsx
<tbody>
  {loading ? <TableSkeletonRows />
    : rows.length === 0 ? <Table.EmptyRow colSpan={8}>No orders</Table.EmptyRow>
    : rows.map(…)}
</tbody>
```

Give it `rows` in a dialog, whose box is sized by its content and would only keep
growing if filled. A figure outside the table takes `SkeletonValue`, never a 0:
`{loading ? <SkeletonValue width={48} /> : total}`. Every skeleton is
`aria-hidden`; `TableSkeletonRows` and `MobileListSkeleton` announce themselves,
the others want one `LoadingLabel` per loading region.

`TableSkeleton` with `useTableSkeletonMetrics` is the same thing by hand, for a
view that keeps the measurements itself or renders the rows on the server:

```jsx
const bodyRef = useRef(null)
const skel = useTableSkeletonMetrics('sales-orders', bodyRef, rows.length > 0)

<tbody ref={bodyRef}>
  {rows.length === 0 && (loading
    ? <TableSkeleton cols={skel.cols ?? 8} rowHeight={skel.rowHeight} fillHeight={skel.fillHeight} />
    : <Table.EmptyRow colSpan={8}>No orders</Table.EmptyRow>)}
```

A ruled `.terras-table` takes the skeleton as is. A zebra-striped table passes its
second-row ground as `stripe` (`TableBlockSkeleton` takes the same prop), or the
rows change colour when the data lands.

The measured row height is cached in memory only; erp also keeps it in
`sessionStorage`, but storage keys belong to the app, so a reload's first paint
uses a 26px estimate. `Loading` is for a wait with no shape to promise (a scan
resolving to one of several screens) — anywhere else, a skeleton.

A row that opens a detail panel takes its **own** chevron column, second after
any checkbox and before the first data column, never inside a data cell. The
chevron points right and turns down when open. The panel goes in a flush
full-width cell below the row, and the row takes the `expanded` ground:

```jsx
<tr style={{ background: open ? rowStateBg('expanded') : undefined }} onClick={toggle}>
  <Table.ExpanderCell expanded={open} onToggle={toggle} label="lot lineage" panelId={`lin-${row.id}`} />
  <td>{row.code}</td>…
</tr>
{open && (
  <tr><td colSpan={cols} className="terras-cell-flush">
    <Table.ExpandedRowPanel id={`lin-${row.id}`}><Table.ExpandedRowPanelBody>…</Table.ExpandedRowPanelBody></Table.ExpandedRowPanel>
  </td></tr>
)}
```

The three row grounds mean three different things and shouldn't be swapped:
`expanded` (light blue, panel open), `selected` (a darker blue, ticked for a
bulk action) and `highlighted` (amber, a scroll target or search hit). The
panel's rail and rules are inset shadows, not borders. A border inside the
spanning cell would widen it and shift every column above on expand.

`Pager` is that table's footer, and it *is* a `Window.StatusBar` — the strip is
the same sunken floor, so put it where the status bar would go rather than under
one. Paging state stays with the app (`page` / `total` / `pageSize` /
`onPageChange`, server-side in terras-erp); the component owns only the
arithmetic every hand-rolled pager re-derived — the page count, the `1-25 of 411`
window, and which end disables which button. `hideWhenEmpty` drops the strip
when `total` is 0, and `leftContent` replaces the row window with something else
(a selection count, say). When the bar must also carry the app's own status,
render the bar yourself and pass `inline`:

```jsx
<Window.StatusBar right={<span>{selected.length} selected</span>}>
  <Pager inline page={page} total={total} pageSize={25} onPageChange={setPage} />
</Window.StatusBar>
```

There is no rows-per-page picker, because terras-erp has none — each view fixes
its own `PAGE_SIZE`. `Prev` / `Next` are plain `Button`s so the pager reads as
the same button family as the toolbar above it; `prevLabel` / `nextLabel` take a
node if you want your own icon set in them. Printing is the app's call: pass its
own `no-print` class through `className` — this package ships no print utility
class.

`Toast` is the channel between an inline error (which belongs in the form that
caused it) and a `Modal` (which demands an answer). Wrap the app once, then call
it by name:

```jsx
<ToastProvider icons={{ green: <Check size={12} />, red: <XCircle size={12} /> }}>
  <App />
</ToastProvider>

const toast = useToast()
toast.success('Pick sheet saved')
toast.error('Server rejected the move')
toast.success('Visit logged', { detail: 'UD Makmur Abadi · Rp 4.250.000', action: { label: 'View', onClick: openVisit } })

// One toast for a long job, mutated in place rather than one per unit of work.
const job = toast.progress('Rebuilding BOMs', '1 of 7')
job.update(43, '3 of 7 · WIP CBG 9698/22')
job.finish('Rebuilt 7 BOMs')
```

Each toast is a white card with the tone as a stripe down its left edge, the same
card family as the phone's lists and stat tiles: a bold message, an optional
quieter `detail` line, and an optional `action`, one text button that runs and
then dismisses the toast. A toast holds its timer while hovered or focused and slides out when it goes; swipe it sideways to dismiss it. On a phone (≤767px) the stack spans the screen just above `MobileShell`'s action bar and tab bar, which the shell publishes as `--terras-toast-bottom`. Tones are the colour words (`green` / `red` / `amber` / `blue`, the same four as
`ToggleChip`); the named methods carry the semantics, so the package keeps one
tone vocabulary. An error is read rather than glanced at, so it holds ~7s against
a success's 4s and is the only tone that takes `role="alert"` — the rest wait
their turn on a screen reader as they do visually. Four are visible at once and
the oldest drops past that, **except** a running progress toast, which is sticky
until it finishes or fails. Icons are a slot: erp draws them with bootstrap-icons
and sku with lucide, so an unset tone falls back to a text mark rather than a
bundled SVG set. Not for anything the user must act on — a toast that asks a
question is a `Modal` wearing the wrong chrome.

`ProgressBar`'s tooltip is a **slot**, not a dependency. terras-erp wraps the
track and the threshold marker in its own `Tooltip` — ~300 lines over a portal
layer, a theme context and the clipped-chip popout, none of which this package
ships. Pass `tooltip={(node, content) => <YourTip content={content}>{node}</YourTip>}`
to use your own; the default puts `content` in a native `title=` attribute. Leave
`tone` unset and the bar reads the number (>=100 green, >0 amber, else gray); set
it when the bar means something other than completion, like blue for "in progress"
or red for a shortfall. `secondaryPct` / `tertiaryPct` stack after the primary fill
and are each clamped against what the earlier segments already took, so three
optimistic numbers can't overflow the track.

`Tooltip` wraps **one** element and clones hover/focus handlers onto it — no
wrapper node, so a `<th>` or a flex child keeps its layout. It is for text
someone asked for: the dwell is 900ms, close to the native delay, so it doesn't
fire on the mouse merely crossing a dense table. Icon-only buttons in an action
column want `placement="side"`, since below them is the next row's button.

```jsx
<Tooltip content="Steps completed on the MOs behind this line"><th>MO Progress</th></Tooltip>
```

`GlobalTooltip` is opt-in and app-wide, so mount it once near the root. It
moves every `title` onto `data-original-title` as it appears (mirroring it to
`aria-label` when the element has no other name) so the OS never draws its grey
box, and it echoes single-line text that is clipped by its column after a short
260ms dwell. A plain `title` no longer opens anything once it's mounted — that is
the point. Anything inside `[data-no-tip]` is left alone, and so are `<option>`,
`<select>` and `<iframe>`. Components here that fall back to a native `title`
(`ProgressBar`'s default tooltip, a collapsed `Sidebar`'s labels) go quiet under
it, so pass them a `Tooltip` where the text matters.

Every layer is a `document.body` portal on the tooltip z-layer (above modals),
placed in layout px through `terras-ui/scale` and corrected against where it
actually landed. `FloatingLayer` + `useHoverAnchor` are exported for any other
popout; pass `interactive` to a layer that takes clicks.

An action column is `ActionButton`s plus a `MenuTriggerButton` for the
overflow. `ActionButton` is flat on purpose — a raised bevel reads as chunky at
20px — and so it is a different component from `Button`, not a size of it. Its
`warning` tone exists because erp's action columns use it; the other four share
their words with `Button`. One menu is open per table, keyed by row id:

```jsx
const menu = useFloatingMenu()

<td>
  <ActionButton tone="primary" icon={<Printer size={11} />} title="Print" onClick={() => print(row)} />
  <MenuTriggerButton onClick={e => menu.toggle(row.id, e)} expanded={menu.isOpen(row.id)} />
</td>

{menu.openId && <FloatingMenu menu={menu} items={[
  { key: 'edit', label: 'Edit', onClick: () => edit(menu.openId) },
  { key: 'del', label: 'Delete', danger: true, hidden: !canDelete, onClick: () => remove(menu.openId) },
]} />}
```

The menu is a portal right-aligned under its trigger, on the overlay layer so it
clears a modal. An item click runs the item and then closes the menu. Outside
click, scroll, resize and Escape close it too. erp decided "outside" with a
`.xp-menu-trigger` class the caller had to add; here any button that calls
`toggle` counts as the trigger.

`Sparkline` takes the status-family words (`family="amber"`), not a hex, so a
trend reads the same as the chip beside it. The KPI tile around it is **not**
shared. A tile's big figure needs a display font size, `tokens.css` has
deliberately no display tier, and erp itself paints the same kind of tile at
20px and 26px. Paint the tile in the app, from `panel()`.

A form's rejection is `FormError` at the top of the body — `role="alert"`, and
it renders nothing when the message is empty, so `<FormError>{error}</FormError>`
needs no guard. It is not a status callout and not a toast. `FieldLabel` is the
form label, bold where `Label` is plain. Its `hint` is a visible line, so give it
only the rule a reader needs every time; the one-time *why* goes in `title`.

`Chip` and `ToggleChip` are different jobs and keep different faces on purpose: a
`Chip` is a tinted pill that **reports** state over the five status families and
never takes a click; a `ToggleChip` is a control that says **pressed**, over four
tones. Reach for `FilterChipBar` / `SegmentedBar` rather than a hand-spaced row of
`ToggleChip` — they own the flush segment geometry. `Chip` is erp's status chip,
9px bold over `1px 6px`; `solid` takes erp's filled faces (`--terras-chip-*-solid-*`),
where amber deepens to carry white text and gray turns light with dark text.

`LogoutButton` is flat red (`#ff4d4d`, one `#800000` border) where `Button`'s
`danger` tone is the XP gradient over a two-tone bevel. That is not drift — it is
where the control lives. A destructive button inside a window wears the bevel;
logout sits in the title band, which is flat chrome, and terras-erp paints it flat
there. Don't unify them by flattening `--terras-btn-danger-face`: that would drag
every modal's Delete in all three apps off `xpTheme.tsx` to settle one header
control. It defaults `title` and `data-testid` — erp and sku already hand-typed
both identically, and the third app shouldn't get to invent its own wording. The
icon is a slot and the label is `children`, so an app collapses it on a narrow
header with its own class:

```jsx
<LogoutButton onClick={logout} icon={<LogOut size={12} />}>
  <span className="hidden sm:inline">LOGOUT</span>
</LogoutButton>
```

`LoginScreen` is the one component here that is **not** classic chrome: sign-in
sits outside the app, so it is a deep blue field in the modern face and looks the
same whichever theme the app boots into (its palette lives in `:root`, as
`--terras-login-*` / `--terras-badge-*`). It is shared because sign-in is the only
screen where all three apps show the *same* thing — the wordmark and the suite
panel are suite identity, and `SUITE_MODULES` is one list of what Terras is.

It owns the flow; the app owns auth. Everything two-step — the fields, the slide
direction, focus handoff, the badge opening, the clock, the error line — is UI and
lives in the component. `onSubmit` performs the sign-in and returns `true` or the
message to show. Anything device-local stays with the app: the remembered username
you seed `initialUsername` with, the cached name/role you answer `identityFor`
with, and where a signed-in user goes next. This package has no router, no fetch
and no storage keys, and a login screen is not the thing to give it any.

```jsx
<LoginScreen
  module="SKU"                       // "Terras" is the suite; this is the module
  activeModules={['pim']}
  suiteIcons={{ pim: <i className="bi bi-tags-fill" /> }}
  initialUsername={remembered}       // read from storage BEFORE this mounts
  identityFor={recallIdentity}       // device-cached {fullName, role}, never a lookup
  avatar={({ username, size }) => <PixelAvatar seed={username} size={size} />}
  onUsernameConfirmed={u => localStorage.setItem('terras_last_username', u)}
  onSubmit={async (u, p) => (await login(u, p)) === true || 'Invalid username or password'}
  status={health} version={version} docsHref="/docs"
/>
```

An app that signs in by address rather than username passes
`identityType="email"` — same flow, and only the label, the input `type` /
`autocomplete`, the hint copy and the fallback error message move with it. The
rest of the API keeps saying "username" for whatever the operator types first,
so there is one vocabulary rather than two parallel sets of props.

`avatar` is a **slot** on purpose: the apps draw faces with `@dicebear/*`, and this
package carries no runtime dependency but react. Render at the `size` you are
handed and don't re-size it when the badge opens — the card animates one
persistent set of nodes precisely so the face never pops, and nothing can
transition across an unmount. `identityFor` must be synchronous and device-local:
a pre-auth lookup would confirm to anyone that a given account exists, so an
unknown username still gets a card, reading "Role confirmed at sign-in".

`SuitePanel` takes `icons` as a `{ key: node }` map because this package ships no
icon set; a module with no icon falls back to its `short` acronym rather than an
empty tile. `IdCard` is exported on its own for the Sidebar footer — it is the same
object in both places, and omitting `open` there gives you the always-open card.

The dot-matrix city behind the field is `CityMatrix`, and `LoginScreen` renders it
for you — there is nothing to pass. Which city sign-in shows is *suite* identity,
the same argument that makes `SUITE_MODULES` one list, so the Tangerang grid is
bundled rather than chosen per app. Pass `cityMatrix={null}` to drop it, or
`cityMatrixBlink={false}` to still the dots; `prefers-reduced-motion` already
stills them.

It paints on one `<canvas>`, not as elements: a full-bleed 7px grid is ~25k dots on
a desktop viewport, which as DOM nodes or SVG rects is a dead page on the one
screen that has to paint fastest. The dot pitch is a constant, not a fraction of
the viewport — a halftone screen doesn't resize with the page it's printed on — so
the city is cover-fit and cropped instead, and no viewport shows the grid's edge.

New cities come from `tools/city-matrix/generate.py` (build-time only; `files:
["src"]` keeps it out of the package). It rasterizes the OSM road network,
weighting road length by `highway` class, and punches water out as holes. Read that
tool's README before changing its knobs — the weighting and the near-absent radial
falloff are what keep the output from being a flat field or a disc respectively.

`BootSplash` covers the gap before there is any chrome to draw — hydration plus the
session round-trip. Gate it on `useBootIndicator`, which holds the two guards that
keep it from flashing: nothing shows for the first 250ms (a warm start with no
stored token finishes in a few ms, and a splash flashed across it makes the app
feel slower than silence), and once shown it stays at least 400ms. Render
**nothing** in the window where the hook is false but boot is still running.

```jsx
const booting = !mounted || loading
const showBoot = useBootIndicator(booting)
if (showBoot) return <BootSplash phase={mounted ? bootPhase : 'hydrating'} />
if (booting) return null
```

If your app scales its whole UI (terras-erp divides a `--ui-zoom` factor back out
into `--app-vh` / `--app-vw`), point the two tokens `--terras-app-vh` /
`--terras-app-vw` at yours — `LoginScreen` sizes itself against those, and they
default to the real viewport units.

A page assembled from them:

```jsx
import Window from '@bryanadamg/terras-ui/components/Window'

<Window fill="page">
  <Window.TitleBar title="Movements" right={`${total} lines`} />
  <Window.Toolbar>{/* SearchField, Selects, actions */}</Window.Toolbar>
  <Window.Body><Table>{/* … */}</Table></Window.Body>
  <Pager page={page} total={total} pageSize={25} onPageChange={setPage} />
</Window>
```

A list toolbar ends with its tally and its actions: `<Window.Count right>412
orders</Window.Count>` pushes the count to the far end, and the actions are
plain `Button`s. erp's `ToolbarButton` is not a separate component here because
its tones are `Button`'s: `create` is `success`, `neutral` is `default`, and
`launch` / `danger` map to `primary` / `danger`. erp's own `launch` and `danger`
gradients are a shade off `BTN_TONES`, which is drift, not a reason for a fifth
and sixth tone.

`Sidebar` only owns layout + the classic-theme palette (`--terras-sidebar-*` tokens) — routing/active-match stays with the consuming app (works the same under Next.js or react-router).

Collapsing splits the same way: this package owns what the icon rail looks like,
the app owns whether it is collapsed. Pass `collapsed` (controlled, like an item's
`active`) and `onToggleCollapsed` to get the built-in chevron in the brand band;
omit the handler and no toggle chrome renders, for an app that would rather drive
the state from its own `AppHeader` action. Persisting the choice is the app's job —
under Next.js, seeding it from `localStorage` during render is a hydration mismatch,
and each app settles that its own way.

```jsx
const [collapsed, setCollapsed] = useState(false)

<Sidebar
  appName="Terras ERP"
  collapsed={collapsed}
  onToggleCollapsed={() => setCollapsed(c => !c)}
  sections={sections}
  footer={({ collapsed }) => (
    <IdentityCard
      collapsed={collapsed}
      name={user.name}
      role={user.role}
      avatar={<PixelAvatar seed={user.email} size={24} />}
      icon={<Settings size={12} />}
      active={onSettings}
      onClick={() => navigate('/settings')}
    />
  )}
/>
```

`SidebarAction` (same entry) is the rail's one solid action for the `top`
slot — erp's Quick Scan: full width, filled blue (`--terras-sidebar-action-*`),
an icon slot and a caps label that slides away on the rail, where it becomes the
title: `top={({ collapsed }) => <SidebarAction collapsed={collapsed} icon={…}
onClick={…}>Quick Scan</SidebarAction>}`.

`IdentityCard` (from the same entry) is erp's ID card, the account card all
three apps draw there: a light top-lit face, a coloured spine, the avatar (24px)
in a white photo well, name over a caps role tag, and a trailing icon that
darkens on hover. Hover lifts it like a button and rakes the sign-in badge's
glimmer across it — it is the same object as `LoginScreen.IdCard`. On the rail
only the face stays, gliding on the same `--terras-sidebar-motion` as the rows;
`title` then defaults to the name. Avatar and icon are slots. Its colours are
the `--terras-sidebar-card-*` tokens.

At rail width labels drop to a native `title` tooltip, a `sub` row keeps its
`--terras-sidebar-sub-bg` tint in place of its indent, and a section band shrinks to
its `icon` — or to a bare 6px gradient stripe when it has none, so two unrelated
groups of glyphs never run together. `section.right` is dropped rather than shrunk.
**Give every section an `icon`** unless you want that stripe. `top`, `navEnd` and
`footer` each accept a `({ collapsed }) => node` function for content that can't
survive 44px. `navEnd` renders after the last nav row *inside* the scrolling list
(erp's "Powered by" credit), so it scrolls away with the nav while `footer` stays put.

`expandOnHover` makes the rail open on demand. `collapsed` then means "not
pinned": the sidebar rests at icon width, opens while the pointer (after 120ms)
or keyboard focus is inside it, and closes 200ms after both leave — open fast,
close slow, so cutting a corner on the way to the table doesn't snap it shut. The
exception is a decisive exit: leaving rightward at speed (≥ 600 layout px/s) closes
it at once. That is judged at the edge, not projected ahead of it, so a quick dart
at the band's pin, which sits at the edge, never folds the rail away mid-reach.
That open state is the component's own, the same kind of transient UI state as
its row hover; pinning stays controlled. With `onToggleCollapsed`, the band gets a
pin control — "Pin sidebar open" on a hover-opened band, "Unpin sidebar"
(`aria-pressed`) on a pinned one. `pinIcon={({ pinned }) => …}` draws it from the
app's own icon set; without it, » and «. Start users pinned: the hover rail is
something to opt into, not a layout that changes under someone on day one.
`onExpandedChange(expanded)` reports the width it is drawn at, for a layout that
has to make room for it (a flex row needs nothing — the `<aside>` itself widens).

```jsx
const [pinned, setPinned] = useState(false)

<Sidebar
  expandOnHover
  collapsed={!pinned}
  onToggleCollapsed={() => setPinned(p => !p)}
  onExpandedChange={setRailOpen}   // only if the layout must follow it
  sections={sections}
/>
```

`approachDistance` (layout px) lets the rail start opening before the cursor
touches it: within that distance of its edge, a pointer whose last move —
carried four moves ahead — reaches the rail opens it at once, so it is already
widening on arrival. The heading check is what makes the zone safe to put over
whatever sits beside the rail: a cursor slowing into a table's first column,
drifting or clicking there never opens it.

Inside that zone the rail also reports how close the cursor is, 0 → 1, as the
`--terras-sidebar-approach` property on its `<aside>` and through
`onApproach(progress)`. The package draws nothing from it; the app grows the
rail with it — best over a gutter, where growing moves nothing — and once the
grown rail meets the cursor it opens outright, with no contact delay. Distance
is measured from the rail's resting edge, so the growth never chases the cursor.

Every glide transition (row padding, label fades, the band's controls) takes its
duration and easing from `--terras-sidebar-motion` (default `0.12s`). Set it on an
ancestor — and use the same value for whatever in your layout follows the rail's
width — so the whole shell moves on one curve; switch it with the open/closed
state to give opening and closing different feels — key it off the `<aside>`'s
`data-collapsed` (set in hover mode, in the same render as the layout change),
not off state fed by `onExpandedChange`, which lands a render later.

Touch screens have no hover: start such a device pinned (`matchMedia('(hover: none)')`).

`AppFrame` is the shell all three apps put this rail in — erp's inset shell: the
sidebar and the page are two cards on a darker desk, `--terras-shell-gap` (8px)
around and between them. It renders the `Sidebar` from its `sidebar` prop and
wires it to its card: the card follows the drawn width (`onExpandedChange`),
grows up to 20px toward an approaching cursor over the gap (`onApproach`, the
page card never moves), and moves on `--terras-shell-motion-open` /
`-close`, which it also hands the Sidebar's glide. Your own `onExpandedChange` /
`onApproach` still fire. Children fill the page card, a flex column:

```jsx
if (isMobile) return <MobileShell … />

<AppFrame sidebar={{ expandOnHover: canHover, collapsed: !pinned, onToggleCollapsed, pinIcon, sections, footer }}>
  <AppHeader title={title} right={…} />
  <main style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 'var(--terras-content-pad)' }}><Outlet /></main>
</AppFrame>
```

The desk fills `--terras-app-vh` (so it follows the interface scale). Colours
and curves are the `--terras-shell-*` tokens; erp, whose shell is laid out by
its own globals.css, reads the same tokens there.

Hover hooks exist on both rows and section bands (`onMouseEnter` / `onMouseLeave`
on an item or a section spec) for app-level work such as a debounced route
prefetch. They fire alongside the Sidebar's own hover paint, never instead of it.

`ConfirmProvider` + `useConfirm` are erp's way of asking first, in the app's
own chrome rather than the browser's `window.confirm` (its own font, captioned
with the origin, blocking the page). Mount the provider once; anywhere below:

```jsx
const { confirm } = useConfirm()
if (!(await confirm({ title: `Delete ${code}`, message: 'This cannot be undone.', confirmText: 'Delete' }))) return
```

A title starting "Delete" asks a second time, and that second button stays
disabled for 800ms — it sits where the first one was, so a double-click can't
answer both. Pass `twice` when the title is translated. The dialog renders
where the provider sits: if that's outside the theme class, give the provider
`className="ui-style-classic"`. `labels` words it in the app's language, `icons`
puts a glyph per tone in the title bar.

**Both stylesheets are required.** `terras-ui/css` is the custom properties; `terras-ui/chrome` carries the rules an inline style object cannot express (`:hover` / `:focus` / `::placeholder`, scrollbars, and the table `th`/`td` descendant selectors). Without the second one, buttons lose their press motion and tables render unruled. A third, `terras-ui/scale.css`, is optional — see **Interface scale** below.

### Cold-start frame

An app whose first HTML is static (crm, sku) paints its shell from `index.html`
before the bundle runs, then removes it once the session is known. The styles are
`terras-ui/boot.css`, linked after `chrome` (and `scale.css`); the markup is the
app's, since only it knows its nav and its pages:

```html
<div id="boot" class="terras-boot" role="status" aria-label="Loading Terras CRM">
  <div class="terras-shell">
    <div class="terras-shell-rail"><div class="terras-boot-nav">
      <div class="terras-boot-band"><img src="…/terras-mark.svg" alt="" /></div>
      <div class="terras-boot-action"><span class="terras-skel"></span></div>
      <!-- .terras-boot-row.terras-boot-home, then per section a
           .terras-boot-section and its .terras-boot-row, each row holding a
           .terras-skel.terras-boot-icon and a .terras-skel -->
      <div class="terras-boot-user"><span class="terras-skel"></span></div>
    </div></div>
    <div class="terras-shell-main">
      <div class="terras-boot-band terras-boot-header"></div>
      <div class="terras-boot-page"><div class="terras-boot-list">
        <!-- .terras-boot-toolbar, then .terras-boot-tr rows of <div> cells -->
      </div></div>
      <div class="terras-boot-tabs"></div> <!-- the phone's tab bar -->
    </div>
  </div>
</div>
```

`data-boot="login"` on `<html>`, set by an inline script when there is no session,
shows LoginScreen's navy instead; `data-boot-rail` starts the rail collapsed.
`--terras-boot-header-bg`, `--terras-boot-row-h` and `--terras-boot-home-h` on
`.terras-boot` match the app's own band and nav rows. A page that isn't a list
draws its own shape inside `.terras-boot-page`. erp renders its frame on the
server in React and doesn't need this.

### Phone screens

The phone carries the desktop's Sapphire Frost look in phone patterns: **one
band per screen** (`MobileHeader`, the flat accent with the dot matrix),
sections as `MobileCaption`s over white cards instead of stacked title bars,
64px tappable rows, key figures in `StatTile`s, the main action pinned in
`MobileShell`'s `actions` bar, and quick entry in a `BottomSheet` rather than a
new page.

```jsx
<MobileShell className="terras-touch" pageKey={pathname} tabs={tabs}
  header={<MobileHeader title="Toko Sinar Jaya" subtitle="C-0142 · Pasar Baru" onBack={back} right={callButton} />}
  actions={<><Button size="touch">Quote</Button><Button size="touch" tone="success" style={{ flex: 1 }}>Log visit</Button></>}>
  <StatGrid><StatTile value="Rp 12,4" unit=" jt" label="Credit left" />…</StatGrid>
  <MobileCaption right={<a href="/prices">See all</a>}>Their prices</MobileCaption>
  <MobileList>
    <MobileRow title="Sabun Cair 1L" meta="SKU-1042" trail={<b>Rp 18.500</b>} onClick={open} />
  </MobileList>
</MobileShell>
```

**`.terras-touch`** (chrome.css, opt-in on the shell or any subtree) is what
makes the classic components phone-sized without a phone copy of each: the
system face (Tahoma ships on neither iOS nor Android), the type scale a step
up, inputs and selects at 44px with 16px text (smaller makes iOS Safari zoom
the page on focus), toggle chips at 40px, and stretched filter bars
(`style={{ width: '100%' }}`). Buttons take `size="touch"` (48px) so a title-bar
action can stay `sm`. Colours are the `--terras-mobile-*` tokens.

erp's own mobile kit (`components/mobile/mobileTheme.tsx`) predates this; its
pieces map over as `MobilePanel` → `MobileCaption` + `MobileList` (or `Window`
+ `TitleBar` + `Body` where a framed panel is really wanted), `MobileScreenBar` →
`MobileHeader`, `MobileButton` → `<Button size="touch">` (`launch` → `primary`,
`create` → `success`, `neutral` → `default`, `compact` → `size="sm"`),
`MobileNotice` → `Callout`, `MobileEmpty` → `EmptyState`, `MobileSearchField` /
`MobileFilterBar` → `SearchField` / `FilterChipBar` under `.terras-touch`.
Mind `SearchField grow` inside a column flex box: its flex-basis becomes a
height there, so give it `style={{ width: '100%' }}` in a block instead.

## Usage (consuming app)

1. Add the dependency. Either:

   **From the git repo (no token)** — what terras-erp uses:

   ```json
   { "dependencies": { "@bryanadamg/terras-ui": "github:bryanadamg/terras-ui#semver:^1.7.0" } }
   ```

   `#semver:` matches the repo's `v*` tags, so `npm update` picks up new 1.x releases once their tag is pushed. `npm install`/`npm update` need `git` (they list the tags); `npm ci` from the lockfile fetches the locked commit as an https tarball and does not, so a git-less image like `node:24-alpine` builds fine. No `.npmrc` needed.

   **From GitHub Packages (token)** — what terras-crm and terras-sku use. Add a scoped registry mapping in the app's `.npmrc` (next to its `package.json` — commit it, it holds no secret):

   ```
   @bryanadamg:registry=https://npm.pkg.github.com
   //npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
   ```

   set `NODE_AUTH_TOKEN` (a classic PAT with `read:packages`) wherever `npm install` runs — local shell, CI secret, Docker build secret — and depend on `"@bryanadamg/terras-ui": "^1.0.0"`. GitHub Packages requires the token even for a public package.

2. Import both stylesheets, tokens first:

```ts
import '@bryanadamg/terras-ui/css'     // custom properties
import '@bryanadamg/terras-ui/chrome'  // :hover / :focus / table / scrollbar rules
```

## Interface scale (optional)

The apps are drawn dense enough that the browser's 100% looks oversized on a desktop
monitor — 80% is what operators were reaching for with Ctrl+minus. `terras-ui/scale.css`
+ `terras-ui/scale` are that, packaged: a root `zoom` on `<html>`, driven by a
`data-ui-scale` attribute. Opt-in — import the sheet and nothing changes until an app
stamps the attribute.

```ts
import '@bryanadamg/terras-ui/css'
import '@bryanadamg/terras-ui/chrome'
import '@bryanadamg/terras-ui/scale.css'            // third
import { applyUiScale, readUiScale } from '@bryanadamg/terras-ui/scale'

applyUiScale(readUiScale())   // top of the entry module, before anything renders
```

An SSR app paints one frame of server markup before that runs, which would flash at
full size and snap down. Inline `bootScript` in `<head>` instead (Next: a `<script>`
with `dangerouslySetInnerHTML`, and `suppressHydrationWarning` on `<html>` — the
server markup can't know about the attribute):

```tsx
import { bootScript } from '@bryanadamg/terras-ui/scale'
<script dangerouslySetInnerHTML={{ __html: bootScript }} />
```

Scales are `[70, 75, 80, 90, 100, 110]` (`UI_SCALES`), default 80, persisted under
`localStorage['ui_scale']`. The picker UI is the app's — map `UI_SCALES` into a select
and call `applyUiScale`. Phones and print are pinned back to 1 by the sheet: 44px touch
targets are the point on one, A4 measurements on the other.

Two things an app that opts in has to respect:

- **No raw `vh` / `vw`.** A root zoom does not rescale viewport units, so a bare `100vh`
  renders at 80% of the window. Size against `var(--app-vh)` / `--app-dvh` / `--app-vw`,
  which divide the zoom back out: `calc(var(--app-vh) * 70 / 100)`.
- **Screen px and layout px stop being the same unit.** `getBoundingClientRect()`,
  `clientX/Y`, `innerWidth/Height`, `scrollX/Y` and `movementX/Y` come back divided by the
  zoom; every CSS length you write (`style.top`, a React style prop) is multiplied by it.
  Convert with `toLayoutPx` / `layoutRectOf` / `layoutViewport` / `layoutScroll` from
  `terras-ui/scale` before a measured value becomes a length. Every component in this
  package that measures already does. `uiZoom()` reads the ratio off a fixed-width probe
  rather than `getComputedStyle().zoom`, which older Chromium serializes as `"80%"`.

`.ui-scale-exempt` on a subtree cancels the zoom back to 1:1 — for a WYSIWYG paper
surface, or a widget that measures its own box (a camera viewfinder). A `rectOf` /
`viewportHeight` prop on a component inside one should be passed the raw APIs, so the
correction isn't applied twice.

Or read raw values in JS/TS:

```ts
import tokens from '@bryanadamg/terras-ui'
tokens.color.statusFamily.blue.chipBg // '#dce4f5'
```

Apply `.ui-style-classic` on the root element: that block holds the Terras palette. The class name is historical, not a theme choice. The `.ui-style-blueprint` block (and tokens.json's `color.blueprint`, `radius.blueprint*`, `shadow.blueprint*`, `layout.*Blueprint`) is **deprecated** and goes in 2.0.0; the indigo `:root` defaults are leftovers. Don't build against either.

## Publishing (this repo)

No build step — hand-edit `src/tokens/tokens.css` + `src/tokens/tokens.json` together, bump `version` in `package.json` (semver), commit, tag, then:

```bash
NODE_AUTH_TOKEN=<PAT with write:packages,repo> npm publish
```

PAT needs `write:packages` + `repo` (private repo) scopes to publish.

Pushing the tag is the release for apps on the git install; `npm publish` is the release for apps on GitHub Packages. Do both.

From 1.0 the apps take `^1`, so every minor and patch reaches all three on their
next install. Major: removing or renaming an export, entry point, prop or token,
changing what a prop means, or raising a peer dependency. Minor: a new component,
prop or token, or a deliberate visual change to an existing component — say so
in the commit, since it lands in every app without a dependency bump. Patch: a fix
that brings a component back to what it was meant to look like or do.
