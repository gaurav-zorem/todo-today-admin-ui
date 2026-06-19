# Todo.today Admin UI — Reference for AI agents

> **Version covered:** `0.15.0`. At runtime check `TTUI::version()` (PHP) or `window.TTUI.version` (JS).
>
> **What this file is for:** This is the complete reference for AI agents working with the Todo.today Admin UI library. Read it once, then you have everything needed to (a) build a new WordPress admin page using these components or (b) migrate an existing admin page to use them. No external lookups required.

---

## 1. What this library is

`todo-today-admin-ui` is a shared, plugin-distributed design library for WordPress admin pages owned by Todo.today (Affiliate Billing, Creator Channels, Onboarding, etc.). It ships:

- **CSS-only primitives** scoped under a `.ttui-scope` namespace (Bootstrap-style).
- **A small vanilla-JS core** that auto-installs delegated handlers for the kebab actions menu and a floating horizontal scrollbar for wide data tables.
- **Design tokens** as CSS custom properties (`--ttui-accent`, `--ttui-radius`, …) so consumers can re-skin per-page without forking the library.

The goal is that every Todo.today admin page looks identical without duplicating CSS in each plugin. When the design changes, you change it here and every consumer updates the next time their page renders.

## 2. When to use it

- You are building or modifying a WordPress admin page for a Todo.today plugin.
- The page has any of: a top page header band, a filter row, a data table, a card frame, action buttons, badges/status pills, pagination, an empty state.
- You want the page to look consistent with Affiliate Billing and the rest of the Todo.today admin surface.

## 3. When NOT to use it

- You are building a *frontend* (non-admin) UI. This library only targets `wp-admin`.
- You are building a one-off admin page that has nothing in common with the other Todo.today plugins' tables and forms. The lift to add `.ttui-scope` for two buttons isn't worth it.
- The plugin is unrelated to Todo.today and lives in a different design system.

---

## 4. Integration — 60 seconds

### 4.1 Activate the library

The library is a sibling plugin. It must be activated in WordPress for any consumer to render correctly. If it's missing, the consumer should bail soft (no fatal errors) and show an admin notice.

### 4.2 Enqueue on your admin page

In your plugin's `admin_enqueue_scripts` callback, after checking the current hook matches your admin page:

```php
add_action( 'admin_enqueue_scripts', function ( $current_hook ) {
    if ( $current_hook !== 'toplevel_page_my-plugin' ) {
        return;
    }

    if ( class_exists( 'TTUI' ) ) {
        TTUI::enqueue(); // styles + JS
    }

    // Your own plugin assets follow, listing TTUI handles as deps so the
    // cascade is library-first, plugin-overrides-second.
    wp_enqueue_style(
        'my-plugin-admin',
        plugins_url( 'assets/admin.css', __FILE__ ),
        class_exists( 'TTUI' ) ? array( TTUI::STYLE_HANDLE ) : array(),
        '1.0.0'
    );
    wp_enqueue_script(
        'my-plugin-admin',
        plugins_url( 'assets/admin.js', __FILE__ ),
        class_exists( 'TTUI' ) ? array( TTUI::SCRIPT_HANDLE ) : array(),
        '1.0.0',
        true
    );
} );
```

The library does NOT auto-enqueue anywhere — each consumer opts in on its own admin pages only. This keeps unrelated wp-admin pages fast.

### 4.3 Wrap your admin UI in `.ttui-scope`

Every component in this library only renders inside an ancestor with the class `.ttui-scope`. Add it to your wrap div:

```html
<div class="wrap ttui-scope">
    <!-- All TTUI components live in here. -->
</div>
```

You can keep your existing wrap classes alongside it (`class="wrap my-plugin-wrap ttui-scope"`).

**Why the wrapper:** prevents any of these styles from bleeding into other admin pages or third-party admin chrome on the same page.

### 4.4 Defensive dependency check (recommended)

In your plugin's `plugins_loaded` callback:

```php
add_action( 'admin_notices', function () {
    if ( ! class_exists( 'TTUI' ) ) {
        echo '<div class="notice notice-error"><p>'
            . esc_html__( 'My Plugin requires the Todo.today Admin UI library to be activated.', 'my-plugin' )
            . '</p></div>';
        return;
    }
    if ( ! TTUI::is_at_least( '0.8.0' ) ) {
        echo '<div class="notice notice-warning"><p>'
            . esc_html__( 'My Plugin recommends Todo.today Admin UI 0.8.0 or newer.', 'my-plugin' )
            . '</p></div>';
    }
} );
```

---

## 5. Component catalog

Every component is documented in the same 5-block structure:

> **Purpose** — what the component is for, one sentence.
> **Markup** — full, copy-paste-ready HTML.
> **Class reference** — what each class does.
> **Modifiers / states** — opt-in variations and stateful behavior.
> **Gotchas** — common mistakes when using it.

When in doubt, read the markup block. It's authoritative.

### 5.1 Page header

**Purpose:** Top-of-page band with a brand mark + h1 + version pill, and an optional cluster of action buttons on the right.

**Markup:**

```html
<header class="ttui-pageheader">
    <div class="ttui-pageheader-left">
        <div class="ttui-pageheader-brand" aria-hidden="true">
            <span class="material-symbols-outlined">payments</span>
        </div>
        <div class="ttui-pageheader-title">
            <h1>Affiliate Billing</h1>
            <span class="ttui-pageheader-version">v1.2.25</span>
        </div>
    </div>
    <div class="ttui-pageheader-right">
        <a class="ttui-btn ttui-btn--outline" href="…">
            <span class="dashicons dashicons-visibility"></span> View
        </a>
        <a class="ttui-btn ttui-btn--primary" href="…">
            <span class="dashicons dashicons-art"></span> Customize
        </a>
    </div>
</header>
```

The right slot is optional — omit `.ttui-pageheader-right` entirely for a title-only header.

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-pageheader` | Outer band. Required. White bg, bottom border, flex layout. |
| `.ttui-pageheader-left` | Left cluster (brand + title). Required. |
| `.ttui-pageheader-right` | Right cluster (action buttons). Optional. |
| `.ttui-pageheader-brand` | 44px rounded square icon box. Accepts a single Material Symbol or dashicon child. |
| `.ttui-pageheader-title` | Title cluster (h1 + version pill). |
| `.ttui-pageheader-version` | Small uppercase pill chip beside the title. |

**Modifiers:**

| Modifier | Purpose |
|---|---|
| `.ttui-pageheader--sticky` | Sticks the header to the viewport top below the WP admin bar (`top: 32px`). Use for long scrolling pages. |
| `.ttui-pageheader--in-wp-wrap` | Negates `.wrap`'s 10/20 gutters with negative margins so the header band reaches the edges of `#wpbody-content`. Use this when the header is rendered inside a `<div class="wrap">`. |

**Theming:** Set `--ttui-pageheader-brand-bg` to recolor the brand square per plugin:

```css
.my-plugin-page.ttui-scope {
    --ttui-pageheader-brand-bg: #c00;
}
```

**Gotchas:**

- When using `.ttui-pageheader--in-wp-wrap`, you MUST add `body { overflow-x: clip }` scoped to your admin page(s) to prevent the negative margins from triggering a horizontal scrollbar on the document:
  ```css
  body.toplevel_page_my-plugin { overflow-x: clip; }
  ```
- The brand icon must use Material Symbols (`<span class="material-symbols-outlined">…</span>`) or a dashicon (`<span class="dashicons dashicons-…"></span>`). Both are sized to 22px by the library.
- For action buttons in the right cluster, use the library `.ttui-btn` (see §5.10). Don't use WP core's `.button button-primary` — they have different sizing and will misalign.

### 5.2 Views (status tabs)

**Purpose:** The "All (108) | Enabled (106) | Disabled (2)" filter strip that sits above a data table. Mirrors WP_List_Table's `subsubsub` pattern.

**Markup:**

```html
<nav class="ttui-views" aria-label="Filter by status">
    <button type="button" class="ttui-view is-active" data-status="">
        All (<span class="ttui-views-count">108</span>)
    </button>
    <button type="button" class="ttui-view" data-status="1">
        Enabled (<span class="ttui-views-count">106</span>)
    </button>
    <button type="button" class="ttui-view" data-status="0">
        Disabled (<span class="ttui-views-count">2</span>)
    </button>
</nav>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-views` | Container. Flex row, muted color, 18px bottom margin. |
| `.ttui-view` | Each tab. Borderless button or anchor styled as a link. |
| `.is-active` | Marks the currently selected view. Darker text, no underline on hover. |
| `.ttui-views-count` | Inline count span. Optional — gives a stable selector for AJAX updates. |

**Notes:**

- **Pipe separators are auto-injected** via `.ttui-view + .ttui-view::before`. Do NOT add `<span>|</span>` elements yourself.
- Items can be `<button>` (for AJAX filtering) or `<a>` (for URL navigation). Both look identical.
- **No JS ships in the library** for this component. The consumer plugin handles click → AJAX → swap `.is-active` and update `.ttui-views-count` values.

**Gotchas:**

- Don't apply both `.ttui-view` and `.is-active` to multiple items. Exactly one should be active at a time.
- When refreshing counts via AJAX, change only the `.ttui-views-count` text content, not the whole `.ttui-view` element — otherwise focus/keyboard state on the button is lost.

### 5.3 Filter bar

**Purpose:** Top-of-page filter row composed of dropdowns, search fields, and date pickers. Sits transparent on the WP gray page background.

**Markup:**

```html
<form method="get" class="ttui-filter-bar" id="my-filter-form">
    <input type="hidden" name="page" value="my-plugin">

    <div class="ttui-filter-grid">
        <div class="ttui-filter">
            <select class="ttui-field" name="status">
                <option value="">All statuses</option>
                <option value="active">Active</option>
            </select>
        </div>
        <div class="ttui-filter">
            <button type="button" class="ttui-field">
                <span class="ttui-field-value">Koh Phangan (5)</span>
                <span class="dashicons dashicons-arrow-down-alt2 ttui-field-icon" aria-hidden="true"></span>
            </button>
            <!-- popover or hidden input goes here -->
        </div>
        <!-- more .ttui-filter slots — grid is 5 columns -->
    </div>

    <div class="ttui-filter-actions-row">
        <!-- optional Apply / Clear / Export pill buttons -->
    </div>
</form>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-filter-bar` | Outer `<form>` element. Required. Transparent bg, 14px bottom margin. |
| `.ttui-filter-grid` | Inner grid (5 columns at ≥900px, 2 at 600-899px, 1 below). |
| `.ttui-filter` | Each grid slot. Provides `position: relative` for absolutely-positioned popovers. |
| `.ttui-filter-actions-row` | Optional row of pill buttons below the grid. |
| `.ttui-hidden-form` | Sibling form receiving HTML5 `form=` attribute submits without nesting `<form>`s. |

**Field primitive (used inside `.ttui-filter`):**

| Class | Purpose |
|---|---|
| `.ttui-field` | 44px-tall pill — buttons AND `<select>`s share this class so they line up. |
| `.ttui-field-value` | Truncating ellipsis label inside `.ttui-field`. |
| `.ttui-field-icon` | Trailing icon slot (typically a chevron). |

The `.ttui-field` works on either a `<button>` (use for custom popovers) or a `<select>` (gets a custom SVG chevron, no native browser arrow).

**Gotchas:**

- Match field height by using `.ttui-field` everywhere — don't mix raw `<select>` and `.ttui-field`-styled buttons in the same row; they'll be different heights.
- For searchable single-selects (Local Channel, Creator), the library does NOT yet provide a primitive. Use `.ttui-field` for the toggle button and manage the popover yourself for now. See `partial-events-section.php` in Affiliate Billing for the established pattern (`.tta-searchselect-*` classes — plugin-specific).
- The 5-column grid means filter count drives layout breakage. With 6+ filters, group some into a secondary row using `.ttui-filter-actions-row`.

### 5.4 Search field

**Purpose:** A 44px-tall search input with leading icon. Used both in the filter bar and adjacent to bulk-action controls.

**Markup:**

```html
<div class="ttui-search-field">
    <span class="dashicons dashicons-search ttui-search-icon" aria-hidden="true"></span>
    <input type="search" name="s" placeholder="Search by title">
</div>
```

For use next to a bulk-action select (fixed width), add `.ttui-bulk-search`:

```html
<div class="ttui-search-field ttui-bulk-search">
    <span class="dashicons dashicons-search ttui-search-icon" aria-hidden="true"></span>
    <input type="search" name="s" placeholder="Search by title">
</div>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-search-field` | Outer wrapper. 44px tall, 1px border, focus ring. |
| `.ttui-search-icon` | Leading dashicon. Gray, 18px. |
| `.ttui-bulk-search` | Modifier: fixes width at 260px so it matches a bulk-action select. |

**Gotchas:**

- The native search input's "X clear" button and rounded corners are stripped — required to prevent WP-admin's input rules from offsetting the text.
- Don't add a leading `<label>` inside the wrapper; the placeholder + `aria-label` on the input is the documented accessibility pattern.

### 5.5 Loading spinner

**Purpose:** A small inline spinner for "Updating…" affordances next to filters or in the bulk bar, plus an optional dim-overlay on a target section while the AJAX request is in flight.

**Markup:**

```html
<span class="ttui-filter-loading"
      id="my-filter-loading"
      data-ttui-loading-target="#my-section"
      hidden
      aria-live="polite">
    <span class="ttui-spinner" aria-hidden="true"></span>
    Updating…
</span>
```

To toggle: use `TTUI.setLoading(loader, true|false)` (preferred) or manually toggle the `hidden` attribute. The library helper also handles the dim-overlay step below.

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-filter-loading` | Outer wrapper. `display: inline-flex` (8px gap), muted gray, 13px font. Hidden when `[hidden]` is present. |
| `.ttui-spinner` | Standalone 14px CSS spinner (border-with-accent-top, 0.8s rotation). |
| `.ttui-is-loading` | State class the library applies (via `TTUI.setLoading`) to the section pointed at by `data-ttui-loading-target`. Drops opacity to 0.55 + pointer-events: none + 0.15s ease transition. Scoped under `.ttui-scope` so it can't bleed into unrelated tables on the same page. |

**Optional dim-overlay wiring:**

Add `data-ttui-loading-target="<css-selector>"` to the loader element pointing at the section you want to dim. Then call:

```js
TTUI.setLoading(document.getElementById('my-filter-loading'), true);  // show + dim
TTUI.setLoading(document.getElementById('my-filter-loading'), false); // hide + restore
```

The helper:

- Toggles `[hidden]` on the loader.
- Reads `data-ttui-loading-target` and adds/removes `.ttui-is-loading` on every matching element (`querySelectorAll`, not just the first).
- Accepts a CSS selector string in place of the element, so `TTUI.setLoading('#my-filter-loading', true)` also works.

**Gotchas:**

- The library guards the `inline-flex` rule with `:not([hidden])` so toggling the `hidden` attribute actually hides it — otherwise display would override the UA `[hidden] { display: none }` rule.
- Use `aria-live="polite"` so screen readers announce the loading state.
- `.ttui-is-loading` uses opacity, not `visibility: hidden` — keeps layout stable so the section doesn't reflow during the AJAX swap.
- `data-ttui-loading-target` is optional. Omit it if you don't want the dim overlay (e.g. a tiny inline filter that doesn't have a paired content area).

### 5.6 Card

**Purpose:** White rounded frame that wraps a data table or other dashboard content, plus an optional header strip with a count/title on the left and a toolbar (Columns button + Per-page selector) on the right.

**Markup:**

```html
<section class="ttui-card">
    <header class="ttui-card-header">
        <span class="ttui-card-header-text">Showing 5 events · ฿3,600</span>
        <div class="ttui-card-toolbar">
            <button class="ttui-btn ttui-btn--outline" id="columns-toggle">
                <span class="dashicons dashicons-screenoptions"></span> Columns
            </button>
            <label class="ttui-perpage">
                Per page
                <select class="ttui-perpage-select" id="per-page-select">
                    <option>25</option>
                    <option>50</option>
                    <option>100</option>
                </select>
            </label>
        </div>
    </header>

    <div class="ttui-table-scroll">
        <table class="ttui-table">…</table>
    </div>
</section>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-card` | White frame, rounded, soft shadow. `overflow: visible` so popovers (e.g. Columns popover) can extend out. |
| `.ttui-card-header` | Optional 14/20 padding strip with a bottom border. Flex row. |
| `.ttui-card-header-text` | Left-side label slot (count, summary, etc.). Grows. |
| `.ttui-card-toolbar` | Right-side cluster (Columns + Per-page). Shrinks. |
| `.ttui-perpage` | Per-page label + `<select>` wrapper. Inline-flex. |
| `.ttui-perpage-select` | The native `<select>`. 32px tall (smaller than `.ttui-field`). |

**Gotchas:**

- The card has `overflow: visible` deliberately — needed for the Columns popover to extend below the card on short tables. Do NOT add `overflow: hidden` even if it looks cleaner; it breaks popovers.
- The card has the same `#fff` background as its contents, so removing `overflow: hidden` doesn't expose square corners poking out of the rounded card.
- Don't put the per-page selector outside `.ttui-card-toolbar` — the toolbar's `flex-shrink: 0` prevents it from collapsing on narrow screens.

### 5.7 Data table

**Purpose:** The actual rows-and-columns table. Drops the WP-list-table look in favor of a flat full-width table with `#fff` cells, light gray hover, and an uppercase muted header row.

**Markup (basic):**

```html
<div class="ttui-table-scroll">
    <table class="ttui-table">
        <thead>
            <tr>
                <th><input type="checkbox" id="select-all"></th>
                <th class="ttui-sortable is-sorted">
                    Date / Time
                    <span class="ttui-sort-indicator is-active dashicons dashicons-arrow-down-alt2" aria-hidden="true"></span>
                </th>
                <th class="ttui-sortable">
                    Event
                    <span class="ttui-sort-indicator" aria-hidden="true"></span>
                </th>
                <th>Status</th>
                <!-- ... -->
            </tr>
        </thead>
        <tbody>
            <tr class="is-selected">
                <td><input type="checkbox"></td>
                <td>Mon, May 18 2026</td>
                <td>Morning Meditation</td>
                <td><span class="ttui-badge ttui-badge-pending">Pending</span></td>
            </tr>
            <!-- ... -->
        </tbody>
    </table>
</div>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-table-scroll` | Wrap the `<table>` in this whenever column widths can exceed the viewport. Gives the table its own horizontal scroll region. |
| `.ttui-table` | The `<table>` element. Full width, no native borders, flat cells. |
| `.ttui-sortable` | Add to a `<th>` to make it click-sortable. Pairs with `.is-sorted` (on the active column) and `.is-active` (on the indicator). |
| `.ttui-sort-indicator` | A `<span>` inside the `<th>`. Library reserves space for the arrow so non-active columns don't jump when sort changes. |
| `.is-sorted` | On a `<th>` — marks the currently-sorted column (accent color text). |
| `.is-active` | On the `<span class="ttui-sort-indicator">` — makes the arrow visible. |
| `.is-selected` | On a `<tr>` — applies a subtle accent tint for row selection. |

**Floating bottom scrollbar:** When a wrapped `.ttui-table-scroll` extends below the viewport (so its native horizontal scrollbar isn't on screen) AND the table is wider than the wrapper, the library automatically renders `.ttui-table-scroll-proxy` — a thin horizontal scrollbar pinned to the bottom of the viewport, synced bidirectionally with the table's scroll position. It hides itself when:

- The table fits horizontally (no overflow).
- The table-scroll element's bottom edge is on screen (native scrollbar already visible).
- The user scrolls past the table.

No setup required. Works for any markup using `.ttui-table-scroll`.

**Custom checkboxes:** The library replaces native checkboxes inside `.ttui-table` (and `.ttui-table input[type="checkbox"]` only — checkboxes elsewhere in the page are NOT restyled) with a custom 18px rounded square. Hover, checked, and indeterminate states are all styled. No extra markup needed.

**Modifiers:**

The library does not yet ship column-width modifiers — column widths are plugin-specific and stay in the consumer's own CSS. Define them with class selectors on `<th>` and `<td>` (e.g. `.tta-col-price { width: 140px }`).

**Sticky column modifiers (since 0.14.0):**

| Class | Purpose |
|---|---|
| `.ttui-col-sticky-right` | Pin this column to the right edge of `.ttui-table-scroll` during horizontal scroll. Apply to the `<th>` AND every matching `<td>`. |
| `.ttui-col-sticky-left` | Same, pinned to the left edge. Use for row checkbox / icon columns. |

```html
<table class="ttui-table">
    <thead>
        <tr>
            <th class="ttui-col-sticky-left">☐</th>
            <th>…</th>
            <th>…</th>
            <th class="ttui-col-sticky-right">Actions</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td class="ttui-col-sticky-left"><input type="checkbox"></td>
            <td>…</td>
            <td>…</td>
            <td class="ttui-col-sticky-right">⋮</td>
        </tr>
    </tbody>
</table>
```

- The cell paints its own background that matches the table chrome — `#f8f9fa` in the thead, `#fff` in the body, with the same `#fafbfc` hover tint and `#f0f7ff` selected tint as a normal row. Columns sliding under it during scroll stay hidden.
- A short 8 px shadow on the inner edge gives the visible "floating column" cue.
- Header sticky cells sit at `z-index: 3`, body sticky cells at `z-index: 2`, so the header always wins at the corner.
- The library handles thead and selected-row tints automatically; you don't need to add per-state CSS.
- When a sticky cell contains a popover with `aria-expanded="true"` (the kebab actions menu, columns popover, etc.) the cell is auto-lifted to `z-index: 50` via a `:has()` rule, so the popover paints above the **next** row's sticky cell instead of being clipped by it. Modern browsers only (Chrome 105+, Firefox 121+, Safari 15.4+); older browsers fall back to the clipping bug.

**Sticky column gotchas:**

- The wrapping `.ttui-table-scroll` must be the only `overflow-x: auto` ancestor. If a parent (e.g. a custom card frame) sets `overflow: hidden`, `position: sticky` silently does nothing.
- Apply the modifier to the `<th>` AND every matching `<td>` — missing one will let a column underneath bleed through during scroll.
- The modifier doesn't set a width. Add `width: 60px` (or similar) in your plugin CSS so the sticky column doesn't get squeezed when content piles up.
- Don't combine `.ttui-col-sticky-right` and `.ttui-col-sticky-left` on the same cell — pick one side per column.

**Gotchas:**

- **Always wrap in `.ttui-table-scroll`** unless the table is guaranteed to fit (e.g. ≤3 columns). The floating proxy only activates for elements with this class.
- Use `.is-selected` (no `ttui-` prefix) for the row-selected state. This matches WP's convention (`.current`) and Bootstrap's (`.active`). The library's CSS targets `.is-selected` directly.
- For per-cell content (event thumbnails, inline-edit pencils, action buttons), define your own classes — these vary per plugin and aren't in the library.
- `<thead>` is currently NOT sticky by default. If you need sticky headers, apply `position: sticky; top: 0` in your plugin's CSS scoped to your table.
- After replacing the `.ttui-table-scroll` element via AJAX, call `window.TTUI.scan(newRootElement)` so the floating proxy re-detects the new dimensions. See §6 for details.

### 5.8 Badge

**Purpose:** Status pill for table cells and detail panels.

**Markup:**

```html
<span class="ttui-badge ttui-badge-paid">Paid</span>
<span class="ttui-badge ttui-badge-pending">Pending</span>
<span class="ttui-badge ttui-badge-unpaid">Unpaid</span>
<span class="ttui-badge ttui-badge-cancelled">Cancelled</span>
<span class="ttui-badge ttui-badge-reversed">Reversed</span>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-badge` | Base pill shape. Required — bare modifiers don't render correctly. |
| `.ttui-badge-paid` | Dark filled (near-black bg, white text). Use for active/completed states. |
| `.ttui-badge-pending` | Amber filled. Use for in-progress states. |
| `.ttui-badge-unpaid` | Muted gray. Use for awaiting/no-action states. |
| `.ttui-badge-cancelled` | Faded gray (lighter than unpaid). Use for voided states. |
| `.ttui-badge-reversed` | Warm light yellow with dark warm text. Use for rolled-back states. |

**Pick the modifier by semantics, not by color.**

- "Settled / done" → `paid`
- "In progress / awaiting action by the system" → `pending`
- "No action yet / awaiting action by the user" → `unpaid`
- "Voided, no further action" → `cancelled`
- "Was completed, then rolled back" → `reversed`

For non-financial domains, map your states to these five semantics:

- Channel enabled → `paid`
- Channel disabled → `cancelled`
- Setup in progress → `pending`
- Setup not started → `unpaid`

**Gotchas:**

- Don't add custom backgrounds to override the modifier. If a state doesn't fit one of these five, request a new modifier in the library rather than overriding inline — that keeps every plugin in sync.
- Required `.ttui-badge` base class — the modifiers only set bg/color; layout (padding, border-radius, min-width) is on the base.

### 5.9 Icon button

**Purpose:** 32px square button containing a single dashicon. For inline row actions (Mark Paid, View, Delete row, etc.).

**Markup:**

```html
<!-- Ghost (default): white bg, light border, accent on hover -->
<button type="button" class="ttui-btn-icon" aria-label="Edit">
    <span class="dashicons dashicons-edit" aria-hidden="true"></span>
</button>

<!-- Primary: accent-filled, white icon -->
<button type="button" class="ttui-btn-icon ttui-btn-icon--primary" aria-label="Mark paid">
    <span class="dashicons dashicons-yes-alt" aria-hidden="true"></span>
</button>

<!-- Disabled -->
<button type="button" class="ttui-btn-icon" disabled aria-label="Edit locked">
    <span class="dashicons dashicons-edit" aria-hidden="true"></span>
</button>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-btn-icon` | Base ghost button (32x32, white bg, light border). |
| `.ttui-btn-icon--primary` | Accent-filled, white icon. Use for primary positive actions. |

**Notes:**

- Disabled state uses the native `:disabled` pseudo — no extra class needed.
- The library resets WP's `.button` defaults (min-height, line-height) automatically so you can combine with `.button` if needed for behavior.
- The icon inside is sized to 16px regardless of the dashicon's default size.

**Gotchas:**

- ALWAYS include `aria-label` — icon-only buttons need an accessible label.
- The button doesn't include text. For text-with-icon buttons, use `.ttui-btn` (§5.10) instead.
- For row actions where you want a dropdown menu instead of a single click, use the Actions menu (§5.11).

### 5.10 Text button

**Purpose:** Text-label button with optional leading icon. For page-header CTAs, modal confirmations, form submissions.

**Markup:**

```html
<!-- Primary CTA -->
<a class="ttui-btn ttui-btn--primary" href="…">
    <span class="dashicons dashicons-art"></span> Customize
</a>

<!-- Secondary -->
<a class="ttui-btn ttui-btn--outline" href="…">
    <span class="dashicons dashicons-visibility"></span> View
</a>

<!-- As a submit button -->
<button type="submit" class="ttui-btn ttui-btn--primary">Save</button>

<!-- Disabled -->
<button type="button" class="ttui-btn ttui-btn--primary" disabled>Save</button>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-btn` | Base button shape (padding, radius, font, optional leading icon support). |
| `.ttui-btn--primary` | Dark filled (`#111827` → `#1f2937` on hover). The strongest CTA on a page; reserve for one or two per view. |
| `.ttui-btn--outline` | White bg, light gray border, dark text. Secondary action sitting next to a primary. |

**Notes:**

- Works as `<button>` or `<a>` — both look identical.
- Optional leading icon: place a `<span class="dashicons …">` or `<span class="material-symbols-outlined">…</span>` inside the button. The library sizes it to 16px.
- Min-height is 36px so the button visually balances `.ttui-field` (44px) and `.ttui-btn-icon` (32px).
- Disabled state uses native `:disabled`.

**Gotchas:**

- Don't combine `.ttui-btn` with WP's `.button button-primary`. Use the library's `--primary` modifier instead — the colors are tuned to the design system tokens.
- Use `.ttui-btn--primary` sparingly. The dark filled style is the strongest visual element on the page; if every button is primary, none feels primary.
- For icon-only buttons (no text), use `.ttui-btn-icon` (§5.9) instead — it's smaller and tuned for inline use.

### 5.11 Actions menu (kebab)

**Purpose:** Three-dot vertical "more actions" dropdown for table rows. Click the kebab → menu appears below; click outside or press Esc → menu closes.

**Markup:**

```html
<div class="ttui-actions">
    <button type="button"
            class="ttui-actions-toggle"
            aria-haspopup="true"
            aria-expanded="false"
            aria-label="Row actions">
        <span class="ttui-kebab" aria-hidden="true"></span>
    </button>
    <div class="ttui-actions-menu" hidden role="menu">
        <button type="button" role="menuitem" data-action="edit">Edit</button>
        <button type="button" role="menuitem" data-action="duplicate">Duplicate</button>
        <a href="…" target="_blank" rel="noopener" role="menuitem">View public page</a>
        <div class="ttui-actions-menu-divider"></div>
        <button type="button" role="menuitem" class="ttui-actions-menu-item--danger" data-action="delete">Delete</button>
    </div>
</div>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-actions` | Outer wrapper. Required `position: relative`. Inline-block. |
| `.ttui-actions-toggle` | The kebab button. Transparent, 32x32, gray hover. |
| `.ttui-kebab` | A `<span>` inside the toggle. Renders the three vertical dots (`⋮`) via `::before`. |
| `.ttui-actions-menu` | The dropdown panel. Absolutely positioned below the toggle, right-aligned. Toggle visibility via the `hidden` attribute. |
| `.ttui-actions-menu-item--danger` | Optional modifier on a menu item — red text for irreversible actions (Delete, Reverse). |
| `.ttui-actions-menu-divider` | Optional `<div>` separator between item groups. |

**JS behavior (automatic — library installs global handlers):**

- Click the `.ttui-actions-toggle` → toggles the `hidden` attribute on the sibling `.ttui-actions-menu`, syncs `aria-expanded`.
- Click anywhere outside → closes all open menus.
- Press Esc → closes all open menus.
- Click a menu item (`<a>` or `<button>`) → fires the item's own handler, then closes the menu.

**No per-element JS init required.** The handlers are document-level and delegated, so AJAX-inserted markup works automatically.

**Gotchas:**

- The `.ttui-actions-menu` MUST be the immediate next sibling of `.ttui-actions-toggle` inside `.ttui-actions`. The JS finds the menu via `toggle.parentNode.querySelector('.ttui-actions-menu')` and won't traverse deeper.
- Don't put the toggle and menu in different ancestors — the position relative comes from `.ttui-actions`, the absolute menu positions against that.
- Use `<button type="button">` for JS-driven menu items, `<a href="…">` for navigation. Both are styled identically.
- The default menu has `min-width: 150px` and right-aligns. If your menu overflows the right edge of the screen, that's an open issue — the library doesn't yet ship a left-align modifier.

### 5.12 Columns popover

**Purpose:** Screen-Options-style dropdown that toggles show/hide for individual columns in a data table. The library owns the open/close + click-outside behaviour + the toggle-switch styling; the consumer owns the actual hiding mechanism (typically a `<style>` block with `[data-col-key="..."] { display: none }` rules plus persistence to user_meta).

**Markup:**

```html
<div class="ttui-columns" data-ttui-columns>
    <button type="button" class="ttui-columns-toggle"
            aria-haspopup="true" aria-expanded="false">
        <span class="dashicons dashicons-screenoptions" aria-hidden="true"></span>
        <span class="ttui-columns-toggle-label">Columns</span>
    </button>
    <div class="ttui-columns-popover" hidden>
        <div class="ttui-columns-popover-header">Show / hide columns</div>
        <ul class="ttui-columns-list">
            <li class="ttui-columns-item">
                <label class="ttui-columns-row">
                    <span class="ttui-columns-name">Date / Time</span>
                    <span class="ttui-toggle-switch">
                        <input type="checkbox" class="ttui-toggle-input"
                               data-col-key="date" checked />
                        <span class="ttui-toggle-track" aria-hidden="true"></span>
                    </span>
                </label>
            </li>
            <!-- repeat per column -->
        </ul>
    </div>
</div>
```

**Class reference:**

| Class | Notes |
|---|---|
| `.ttui-columns` | Outer wrapper. Required `position: relative` so the popover anchors against it. |
| `.ttui-columns-toggle` | The "Columns" button. 32px tall pill with a dashicons-screenoptions icon + label. |
| `.ttui-columns-popover` | The dropdown panel. Absolutely positioned below the toggle, right-aligned. Toggle visibility via the `hidden` attribute. |
| `.ttui-columns-popover-header` | Optional ALL-CAPS section heading at the top of the popover. |
| `.ttui-columns-list` | The `<ul>` container. No height cap — let it grow with content. |
| `.ttui-columns-row` | The clickable `<label>` per column. Flex row with name on the left, toggle on the right. |
| `.ttui-columns-name` | The column label text inside the row. |
| `.ttui-toggle-switch` | Wrapper for the checkbox + track. `display: contents` so the track participates directly in the row's flex layout. |
| `.ttui-toggle-input` | The actual `<input type="checkbox">`. Visually hidden. Carries `data-col-key="..."` — read in the change event. |
| `.ttui-toggle-track` | The visible pill + knob. Animates colour + knob position when the input is checked. |

**Behaviour:**

- Click the `.ttui-columns-toggle` → toggles the `hidden` attribute on the sibling `.ttui-columns-popover`, syncs `aria-expanded`.
- Click outside any open popover → closes them all.
- Click inside the popover → leaves it open. Each switch flip fires a `change` event the library catches and re-dispatches.
- Escape → closes the active popover.

**Per-flip event the consumer listens for:**

```js
document.querySelector('.ttui-columns').addEventListener('ttui:columns-change', function (ev) {
    var key     = ev.detail.key;     // data-col-key from the toggled input
    var visible = ev.detail.visible; // true when checked, false when unchecked
    // …consumer applies the visibility + persists.
});
```

The event bubbles, so a single delegated listener on a stable ancestor (the events-section wrapper, the body, etc) survives AJAX swaps of the popover markup.

**No per-element JS init required.** Handlers are document-level + delegated. Markup loaded via AJAX into an existing card just works.

**Gotchas:**

- The `.ttui-columns-popover` MUST be the immediate next sibling of `.ttui-columns-toggle` inside `.ttui-columns`. The JS finds the popover via `toggle.parentNode.querySelector('.ttui-columns-popover')`.
- The toggle-switch JS-side state lives on the `<input>`'s `checked` property — let the browser handle it. Don't re-render the whole popover on every flip.
- The library does NOT save anything. Persistence (user_meta / localStorage / AJAX) is the consumer's job.

### 5.13 Pagination

**Purpose:** Numbered pill pagination row, typically at the bottom of a `.ttui-card` containing a data table.

**Markup:**

```html
<nav class="ttui-pagination">
    <button type="button" class="ttui-page-btn" disabled>« Prev</button>
    <button type="button" class="ttui-page-btn is-active">1</button>
    <button type="button" class="ttui-page-btn">2</button>
    <button type="button" class="ttui-page-btn">3</button>
    <span class="ttui-page-gap">…</span>
    <button type="button" class="ttui-page-btn">8</button>
    <button type="button" class="ttui-page-btn">Next »</button>
</nav>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-pagination` | Container. Centered flex row, wraps on narrow screens. |
| `.ttui-page-btn` | Each page button. 36px tall, white bg, light gray border. |
| `.is-active` | Marks the current page (filled accent bg, white text). |
| `:disabled` | Native attribute. Fades to 40% opacity, not-allowed cursor. |
| `.ttui-page-gap` | Spacer `<span>` for the `…` ellipsis between page ranges. |

**Notes:**

- No JS in the library. Consumer hooks click on `.ttui-page-btn` (read `data-page` attribute) and triggers their own AJAX swap or URL navigation.
- For a delegated handler that survives AJAX swaps:
  ```js
  document.getElementById('my-list-section')
      .addEventListener('click', function (ev) {
          var btn = ev.target.closest('.ttui-page-btn');
          if (!btn || btn.disabled) return;
          var page = parseInt(btn.getAttribute('data-page'), 10);
          if (!isNaN(page)) doFetch({ paged: page });
      });
  ```

**Gotchas:**

- Disable prev/next at boundaries with the `disabled` attribute, NOT by removing them — keeps the row width predictable.
- Set `data-page` on each button so the click handler can read the target page without parsing the label text (which may be translated).

### 5.14 Bulk actions bar

**Purpose:** Row that sits between the filter bar and the data table: a bulk-action `<select>`, optional search input, loading spinner, and selected-count counter.

**Markup:**

```html
<form method="post" class="ttui-bulk-form" id="my-bulk-form">
    <div class="ttui-bulk-bar">
        <select name="bulk_op" class="ttui-bulk-op ttui-field" disabled>
            <option value="">Bulk Actions</option>
            <option value="mark_paid">Mark as paid</option>
            <option value="export">Export to CSV</option>
        </select>

        <div class="ttui-search-field ttui-bulk-search">
            <span class="dashicons dashicons-search ttui-search-icon" aria-hidden="true"></span>
            <input type="search" name="s" placeholder="Search by title">
        </div>

        <span class="ttui-filter-loading" hidden aria-live="polite">
            <span class="ttui-spinner" aria-hidden="true"></span> Updating…
        </span>

        <span class="ttui-bulk-count" aria-live="polite">0 selected</span>
    </div>

    <!-- Data table follows inside the same form so the checkboxes submit. -->
</form>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-bulk-form` | Outer `<form>` element. 14px top margin. |
| `.ttui-bulk-bar` | Inner flex row containing the selector / search / spinner / count. Wraps on narrow screens. |
| `.ttui-bulk-op.ttui-field` | The bulk-action `<select>`. Fixed at 220px to balance the search field. |
| `.ttui-bulk-amount.ttui-field` | Optional narrow numeric input (140px, tabular-nums, right-aligned) for bulk operations that prompt for a value. |
| `.ttui-bulk-count` | "N selected" counter. `margin-left: auto` pushes it to the far right. |
| `.ttui-bulk-shortcuts` | Optional inline cluster for icon-button shortcuts. |

**Notes:**

- The library does NOT ship JS for the bulk bar. Consumer plugin handles: enable/disable the `<select>` based on row selection, run the bulk operation on submit, refresh the count text, etc.
- Pair with `.ttui-search-field` and `.ttui-bulk-search` (§5.4) for the search input.
- The loading indicator uses `.ttui-filter-loading` (§5.5) — same primitive, used in both filter bar and bulk bar.

**Gotchas:**

- The bulk-action select MUST also carry `.ttui-field` for height/border styling. Bare `.ttui-bulk-op` alone has no visual; the layout rule `.ttui-bulk-op.ttui-field` is a compound selector.
- Wrap the entire bulk bar PLUS the data table in `.ttui-bulk-form` so the row checkboxes submit with the bulk operation.

### 5.15 Searchable single-select

**Purpose:** Filter-as-you-type dropdown replacing a native `<select>` for lists too long to scroll comfortably (Local Channel, Creator, Tag, etc.).

**Markup:**

```html
<div class="ttui-searchselect" data-name="location_id">
    <input type="hidden" name="location_id" value="0">

    <button type="button" class="ttui-field ttui-searchselect-toggle"
            aria-haspopup="listbox" aria-expanded="false">
        <span class="ttui-field-value ttui-searchselect-label">All Locations</span>
        <span class="dashicons dashicons-arrow-down-alt2 ttui-field-icon" aria-hidden="true"></span>
    </button>

    <div class="ttui-searchselect-panel" hidden>
        <div class="ttui-searchselect-search">
            <span class="dashicons dashicons-search" aria-hidden="true"></span>
            <input type="text" class="ttui-searchselect-input" placeholder="Search locations">
        </div>
        <ul class="ttui-searchselect-options" role="listbox">
            <li role="option" class="ttui-searchselect-option is-selected" data-value="0">All Locations</li>
            <li role="option" class="ttui-searchselect-option" data-value="1">Koh Phangan (5)</li>
            <li role="option" class="ttui-searchselect-option" data-value="2">Chiang Mai (3)</li>
        </ul>
    </div>
</div>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-searchselect` | Outer wrapper. `position: relative` for the absolute panel. |
| `.ttui-searchselect-toggle` | Combines with `.ttui-field` — the visible 44px button that opens the panel. |
| `.ttui-searchselect-label` | Label inside the toggle. Use alongside `.ttui-field-value` for the truncate-with-ellipsis behavior. |
| `.ttui-searchselect-panel` | The dropdown panel. Toggle visibility via the `hidden` attribute. |
| `.ttui-searchselect-search` | Search input wrapper at the top of the panel. |
| `.ttui-searchselect-input` | The `<input type="text">` inside the search wrapper. 34px tall, focus ring. |
| `.ttui-searchselect-options` | Scrollable `<ul>` of options. Capped at 280px max-height. |
| `.ttui-searchselect-option` | Each `<li>` option. |
| `.is-selected` | Marks the currently-selected option. Solid accent fill. |
| `[hidden]` (on options) | Hidden by the search filter. Set programmatically by the consumer. |

**Consumer JS responsibilities:**

- **Open / close** the panel: toggle `[hidden]` on `.ttui-searchselect-panel`, sync `aria-expanded` on the toggle.
- **Filter on type:** read the `.ttui-searchselect-input` value, set `[hidden]` on options whose `textContent` doesn't match.
- **Click on an option:** update the hidden input value, update the `.ttui-searchselect-label` text, move `.is-selected` to the new option, close the panel, trigger the consumer's downstream action (e.g. AJAX reload).
- **Outside-click close** and **Esc close**.
- **AJAX option refresh:** when sibling filters change and the option list needs to update, replace the `.ttui-searchselect-options` innerHTML; library styling continues to apply.

**Library does NOT ship JS** because the AJAX refresh lifecycle and the consumer's data pipeline are tightly coupled — generic init would either be too rigid or duplicate work.

**Gotchas:**

- The toggle button MUST carry both `.ttui-field` AND `.ttui-searchselect-toggle`. The first gives it height/border; the second gives it `width: 100%; cursor: pointer`.
- After an AJAX refresh of the options list, recompute the `.is-selected` option from the hidden input value — don't trust the server-rendered HTML to have the right `.is-selected` if the user changed selection between the request and response.
- Use `data-value` on each option (not the visible text) to map back to the hidden input value.

### 5.16 Date range picker

**Purpose:** WC-Analytics-style date range popover hanging below a `.ttui-field` toggle button. Two tabs (Presets / Custom), each with its own pane; Custom includes a month calendar with range-pick interaction.

**Trigger markup:**

```html
<div class="ttui-filter ttui-filter-daterange">
    <button type="button" class="ttui-field ttui-daterange-toggle"
            aria-haspopup="true" aria-expanded="false">
        <span class="ttui-field-value ttui-daterange-label">Jun 1, 2026 – Jun 30, 2026</span>
        <span class="dashicons dashicons-calendar-alt ttui-field-icon" aria-hidden="true"></span>
    </button>
    <div class="ttui-daterange-popover" hidden>
        <!-- popover content (below) -->
    </div>
    <input type="hidden" name="start_date" value="2026-06-01">
    <input type="hidden" name="end_date"   value="2026-06-30">
</div>
```

**Popover content:**

```html
<div class="ttui-dr-header">SELECT A DATE RANGE</div>

<div class="ttui-dr-tabs" role="tablist">
    <button type="button" class="ttui-dr-tab is-active" data-tab="presets" role="tab" aria-selected="true">Presets</button>
    <button type="button" class="ttui-dr-tab" data-tab="custom" role="tab" aria-selected="false">Custom</button>
</div>

<div class="ttui-dr-pane ttui-dr-pane-presets" data-pane="presets">
    <div class="ttui-dr-preset-grid">
        <button type="button" class="ttui-dr-preset" data-preset="today" data-start="2026-06-15" data-end="2026-06-15">
            <span class="ttui-dr-marker" aria-hidden="true"></span>
            <span class="ttui-dr-preset-label">Today</span>
        </button>
        <!-- more presets in a 2-column grid -->
    </div>
</div>

<div class="ttui-dr-pane ttui-dr-pane-custom" data-pane="custom" hidden>
    <div class="ttui-dr-inputs">
        <div class="ttui-dr-input-wrap">
            <span class="dashicons dashicons-calendar-alt" aria-hidden="true"></span>
            <input type="date" placeholder="mm/dd/yyyy">
        </div>
        <span class="ttui-dr-to">to</span>
        <div class="ttui-dr-input-wrap">
            <span class="dashicons dashicons-calendar-alt" aria-hidden="true"></span>
            <input type="date" placeholder="mm/dd/yyyy">
        </div>
    </div>
    <div class="ttui-dr-calendar">
        <!-- Calendar markup rendered by consumer JS (see below) -->
    </div>
</div>

<div class="ttui-dr-footer">
    <button type="button" class="ttui-dr-reset button" hidden>Reset</button>
    <button type="button" class="button button-primary ttui-dr-update">Update</button>
</div>
```

**Calendar markup (consumer-rendered into `.ttui-dr-calendar`):**

```html
<div class="ttui-dr-cal-nav">
    <button class="ttui-dr-cal-arrow" data-nav="prev" aria-label="Previous month">&larr;</button>
    <span class="ttui-dr-cal-title">June 2026</span>
    <button class="ttui-dr-cal-arrow" data-nav="next" aria-label="Next month">&rarr;</button>
</div>
<div class="ttui-dr-cal-grid">
    <div class="ttui-dr-cal-dayhead">Su</div>
    <!-- ... Mo Tu We Th Fr Sa ... -->
    <div class="ttui-dr-cal-dayhead">Sa</div>
    <button class="ttui-dr-cal-day is-other" data-date="2026-05-31">31</button>
    <button class="ttui-dr-cal-day is-today" data-date="2026-06-15">15</button>
    <button class="ttui-dr-cal-day is-in-range" data-date="2026-06-10">10</button>
    <button class="ttui-dr-cal-day is-start" data-date="2026-06-01">1</button>
    <button class="ttui-dr-cal-day is-end" data-date="2026-06-30">30</button>
    <!-- ... 42 cells total, 6 rows × 7 columns ... -->
</div>
```

**Class reference (chrome):**

| Class | Purpose |
|---|---|
| `.ttui-daterange-toggle` | The visible toggle button (combines with `.ttui-field`). |
| `.ttui-daterange-label` | Label inside the toggle. Slightly heavier (500) than `.ttui-field-value`. |
| `.ttui-daterange-popover` | The dropdown panel. Toggle visibility via `[hidden]`. |
| `.ttui-dr-header` | All-caps "SELECT A DATE RANGE" header strip. |
| `.ttui-dr-tabs` | 2-column tab switcher. |
| `.ttui-dr-tab` | Each tab. `.is-active` shows an accent underline. |
| `.ttui-dr-pane` | Each pane. Toggle `[hidden]` to switch. |
| `.ttui-dr-preset-grid` | 2-column grid of preset buttons. |
| `.ttui-dr-preset` | Each preset. `.is-active` highlights the matching range. |
| `.ttui-dr-marker` | Small square indicator beside each preset; fills accent on `.is-active`. |
| `.ttui-dr-inputs` | Date-input row in the Custom pane. |
| `.ttui-dr-input-wrap` | Wrapper around each `<input type="date">` + leading icon. |
| `.ttui-dr-to` | The "to" separator between the two dates. |
| `.ttui-dr-footer` | Bottom row with Reset / Update buttons. |
| `.ttui-dr-reset` | The Reset button. Hidden by default via `[hidden]`. |
| `.ttui-dr-update` | The Update button. |

**Class reference (calendar):**

| Class | Purpose |
|---|---|
| `.ttui-dr-calendar` | Container; consumer JS writes calendar HTML here. |
| `.ttui-dr-cal-nav` | Top row of the calendar (prev / month label / next). |
| `.ttui-dr-cal-arrow` | Prev / Next month arrow buttons. |
| `.ttui-dr-cal-title` | "June 2026" month-year label. |
| `.ttui-dr-cal-grid` | 7-column day grid. |
| `.ttui-dr-cal-dayhead` | "Su / Mo / Tu / We / Th / Fr / Sa" labels. |
| `.ttui-dr-cal-day` | Each day button. |
| `.is-other` | Day belongs to the previous or next month (muted). |
| `.is-today` | Today's date (outlined). |
| `.is-in-range` | Day strictly between start and end (light accent bg). |
| `.is-start` / `.is-end` | Range endpoints (filled accent). |

**Consumer JS responsibilities:**

- Open / close popover (toggle `[hidden]`, sync `aria-expanded` on the toggle).
- Tab switching (toggle `.is-active` on tabs, `[hidden]` on panes).
- Preset click → set draft start/end, mark active.
- Typed date input → sync draft to calendar.
- **Calendar rendering** — build the HTML for `.ttui-dr-cal-nav` + `.ttui-dr-cal-grid` based on the current month and draft range. The library does NOT render the calendar; it only styles it.
- Range-pick logic on day click (1st click = start, 2nd = end, etc.).
- Update / Reset button handlers.
- Outside-click and Esc close.

**Library ships only the visual chrome** because date math is locale-dependent and the form-binding lifecycle (submit, AJAX reload, URL update) is consumer-specific.

**Gotchas:**

- The toggle button MUST combine `.ttui-field` AND `.ttui-daterange-toggle`. Same dual-class pattern as searchable select.
- Don't put the calendar markup in your view file — render it from JS so it reflects the current draft state. The library styles whatever HTML you render into `.ttui-dr-calendar`.
- Reference implementation: `assets/admin.js::initDateRange()` in Affiliate Billing. Copy the rendering, range-pick, and state-management logic; the CSS is identical.

### 5.17 Modal

**Purpose:** Full-viewport overlay with backdrop + centered content panel. Two flavors: compact confirm modal and large content viewer.

**Markup — compact confirm modal:**

```html
<div class="ttui-modal" id="my-modal" hidden>
    <div class="ttui-modal-backdrop" data-ttui-modal-close></div>
    <div class="ttui-modal-content">
        <h2>Reverse this payment?</h2>
        <p class="ttui-modal-info">Payment #123 · ฿9,000 · Gaurav Patel</p>
        <p>All events in this payment will return to unpaid.</p>
        <label for="reason"><strong>Reason (optional):</strong></label>
        <textarea id="reason" rows="3" placeholder="e.g. Duplicate payment"></textarea>
        <div class="ttui-modal-actions">
            <button type="button" class="button" data-ttui-modal-close>Cancel</button>
            <button type="button" class="button button-primary">Reverse payment</button>
        </div>
    </div>
</div>
```

**Markup — large content viewer (AJAX body):**

```html
<div class="ttui-modal ttui-modal--lg" id="payment-modal" hidden>
    <div class="ttui-modal-backdrop" data-ttui-modal-close></div>
    <div class="ttui-modal-content" role="dialog" aria-modal="true" aria-labelledby="payment-modal-title">
        <div class="ttui-modal-head">
            <h2 id="payment-modal-title" class="ttui-modal-title">Payment</h2>
            <button type="button" class="ttui-modal-close" data-ttui-modal-close aria-label="Close">
                <span class="dashicons dashicons-no-alt" aria-hidden="true"></span>
            </button>
        </div>
        <div class="ttui-modal-body" id="payment-modal-body">
            <div class="ttui-modal-loading">
                <span class="ttui-spinner" aria-hidden="true"></span> Loading…
            </div>
        </div>
    </div>
</div>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-modal` | Outer fixed-position overlay. Required. Toggle visibility via `[hidden]`. |
| `.ttui-modal--lg` | Modifier: widens content (720px), adds height cap with flex column layout, prepares for sticky header bar. Use for AJAX-loaded content viewers. |
| `.ttui-modal-backdrop` | Semi-transparent backdrop. Mark with `data-ttui-modal-close` to close on click. |
| `.ttui-modal-content` | Centered white panel. 480px max for default, 720px for `--lg`. |
| `.ttui-modal-info` | Optional bold lead line for confirm modals (the "what does this confirm" summary). |
| `.ttui-modal-actions` | Right-aligned action button row at the bottom of a compact modal. |
| `.ttui-modal-head` | Sticky-ish header bar inside `--lg` (title + close-X). |
| `.ttui-modal-title` | h2 inside the head bar. |
| `.ttui-modal-close` | The close-X button inside the head bar. Mark with `data-ttui-modal-close`. |
| `.ttui-modal-body` | Scrollable content area inside `--lg`. |
| `.ttui-modal-loading` | Centered loading placeholder (use with `.ttui-spinner`). |
| `body.ttui-modal-open` | Applied to `<body>` while any modal is open. Locks page scroll. |

**Auto-installed JS behavior:**

- Click on any element marked `data-ttui-modal-close` (or a descendant) inside a `.ttui-modal` → closes that modal (sets `hidden`, `style.display = "none"`).
- Esc key → closes the topmost open modal.
- The body scroll lock (`body.ttui-modal-open`) is synced automatically based on which modals are open.

**Consumer JS responsibilities:**

- **Opening** the modal: remove `hidden`, set `style.display = "block"` (back-compat with old code), then call `TTUI.refreshModalLock()` to apply the body scroll lock. The library does the rest.
- **Restoring focus** after close: save `document.activeElement` before opening, restore in your own close callback if you need it (the library does not currently restore focus).
- **Populating body content** for AJAX-driven modals.

**Gotchas:**

- ALWAYS mark close triggers with `data-ttui-modal-close` (the backdrop, the close-X, Cancel buttons). The library only listens for that attribute.
- Don't rely solely on `hidden` — set `style.display = "block"` on open and `"none"` on close for compatibility with older browsers and to defeat any inline `display: none` from initial markup.
- For modals that need focus trap or focus restore, layer that logic on top in consumer JS. The library handles dismiss + scroll lock only; focus management is consumer-owned (this is by design — keeps the library small and avoids stomping on plugin-specific focus needs).
- Use `.ttui-modal--lg` whenever the body is AJAX-loaded or scrollable. The default compact modal has no max-height; long content will overflow.

### 5.18 Drawer

**Purpose:** Right-anchored side panel that slides in over the page. Use for detail / overview views that should stay attached to the current context (no page navigation). Default width is 485px; height fills the viewport.

Drawer vs modal: use a **modal** for confirms or focused tasks the user must complete before continuing; use a **drawer** for "look at this record" detail views where the surrounding list stays meaningful behind a dimmed backdrop.

**Markup:**

```html
<div class="ttui-drawer" id="user-overview-drawer" hidden>
    <div class="ttui-drawer-backdrop" data-ttui-drawer-close></div>
    <aside class="ttui-drawer-panel" role="dialog" aria-modal="true"
           aria-labelledby="user-overview-drawer-title">
        <header class="ttui-drawer-head">
            <button type="button" class="ttui-drawer-close" data-ttui-drawer-close aria-label="Close">
                <span class="dashicons dashicons-no-alt" aria-hidden="true"></span>
            </button>
            <h2 id="user-overview-drawer-title" class="ttui-drawer-title">User Overview</h2>
            <div class="ttui-drawer-actions">
                <a class="ttui-btn ttui-btn--primary" href="#">Edit User</a>
            </div>
        </header>
        <div class="ttui-drawer-body" id="user-overview-drawer-body">
            <!-- consumer content; scrolls when taller than viewport -->
        </div>
    </aside>
</div>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-drawer` | Outer fixed-position overlay (`inset: 0`, flex justify-end). Required. Toggle visibility via `[hidden]`. |
| `.ttui-drawer-backdrop` | Semi-transparent backdrop covering the rest of the page. Mark with `data-ttui-drawer-close` to dismiss on click. |
| `.ttui-drawer-panel` | The 485px white panel on the right. Flex column, full viewport height, slide-in animation. |
| `.ttui-drawer-head` | Top bar inside the panel (close-X + title + optional CTA). Has the 1px bottom border. |
| `.ttui-drawer-close` | The 32×32 circular close-X button. Mark with `data-ttui-drawer-close`. |
| `.ttui-drawer-title` | h2 inside the head bar. Flexes to fill, truncates via `min-width: 0`. |
| `.ttui-drawer-actions` | Right-aligned slot in the head for an optional primary CTA (e.g. "Edit User"). |
| `.ttui-drawer-body` | Scrollable content area below the head. `overflow-y: auto`. |
| `body.ttui-drawer-open` | Applied to `<body>` while any drawer is open. Locks page scroll. |

**Auto-installed JS behavior:**

- Click on any element marked `data-ttui-drawer-close` (or a descendant) inside a `.ttui-drawer` → closes that drawer (sets `hidden`, clears any inline `display`).
- Esc key → closes the topmost open drawer.
- The body scroll lock (`body.ttui-drawer-open`) is synced automatically based on which drawers are open.

**Consumer JS responsibilities:**

- **Opening** the drawer: set `drawer.hidden = false`, clear any inline `display: none`, then call `TTUI.refreshDrawerLock()` so `body.ttui-drawer-open` applies. (Closing via the library's `[data-ttui-drawer-close]` triggers or Esc syncs the lock automatically — only opens need the explicit refresh.)
- **Populating body content** for AJAX-driven drawers (loading placeholder → swap in fetched HTML).
- **Restoring focus** after close: save `document.activeElement` before opening, restore in your own close callback if you need it.

**Gotchas:**

- ALWAYS mark close triggers with `data-ttui-drawer-close` (the backdrop, the close-X). Without it, the library cannot dismiss the drawer.
- The library overrides `.ttui-drawer[hidden]` with `display: none !important` so legacy inline `display: flex` from prior markup cannot leak through. Do not fight this — use `[hidden]` to hide and remove it to show.
- For consumer-specific styling (custom widths, body padding, etc.), keep a secondary plugin class on the outer `.ttui-drawer` element (e.g. `<div class="ttui-drawer my-plugin-drawer">`) and target `.my-plugin-drawer .ttui-drawer-panel` to override. Don't fork the library file.
- Drawer and modal scroll locks are independent (`ttui-drawer-open` vs `ttui-modal-open`). Don't toggle both at once on the same element.

### 5.19 Settings layout

**Purpose:** Skeleton for plugin settings pages — optional left sidebar with vertical tab nav + content column with section headers and form cards.

**Markup — with sidebar (most plugin settings):**

```html
<div class="wrap ttui-scope">
    <header class="ttui-pageheader">…</header>

    <div class="ttui-settings-layout">
        <nav class="ttui-settings-sidebar">
            <ul class="ttui-settings-nav">
                <li>
                    <a class="ttui-settings-nav-link is-active" data-tab="whatsapp" href="#whatsapp">
                        <span class="material-symbols-outlined">chat</span> WhatsApp OTP
                    </a>
                </li>
                <li>
                    <a class="ttui-settings-nav-link" data-tab="google" href="#google">
                        <span class="material-symbols-outlined">passkey</span> Google OAuth
                    </a>
                </li>
                <!-- … -->
            </ul>
        </nav>

        <div class="ttui-settings-content">
            <div class="ttui-settings-panel is-active" data-tab-panel="whatsapp">
                <div class="ttui-settings-section-header">
                    <h2>WhatsApp OTP</h2>
                    <p>Configure WhatsApp Business API for OTP-based phone verification.</p>
                </div>

                <section class="ttui-card">
                    <div class="ttui-form-row">…</div>
                    <div class="ttui-form-row">…</div>
                    <footer class="ttui-settings-card-footer">
                        <button class="ttui-btn ttui-btn--primary">Save Changes</button>
                    </footer>
                </section>
            </div>

            <div class="ttui-settings-panel" data-tab-panel="google">…</div>
        </div>
    </div>
</div>
```

**Markup — without sidebar (single-page settings):**

```html
<div class="ttui-settings-layout">
    <div class="ttui-settings-content">
        <div class="ttui-settings-section-header">
            <h2>Hub Content</h2>
        </div>
        <section class="ttui-card">…</section>
    </div>
</div>
```

The content column auto-fills the full width when there's no sibling sidebar.

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-settings-layout` | Outer flex row. Flips to column at ≤900px viewport. |
| `.ttui-settings-sidebar` | Optional left nav column. Fixed 240px wide. Card-style frame. |
| `.ttui-settings-nav` | `<ul>` inside sidebar. Resets list styles. |
| `.ttui-settings-nav-link` | Each tab. Works as `<a>` or `<button>`. Pad + icon + label flex row. |
| `.is-active` (on a nav-link) | Dark-filled active tab (`#111827` bg, white text). |
| `.ttui-settings-content` | Right column (or full width when no sidebar). |
| `.ttui-settings-panel` | One panel per tab. Hidden by default; `.is-active` reveals. |
| `.ttui-settings-section-header` | h2 + description pair above each card. |
| `.ttui-settings-card-footer` | Right-aligned action row at the bottom of a `.ttui-card`. Use for Save Changes. |

**Notes:**

- **The library does NOT ship JS for tab switching.** Consumer plugin handles: clicking a nav-link → swap `.is-active` from old to new (both nav-link and panel) → optionally update URL hash or hidden form input. This stays plugin-specific because some plugins want URL-routed tabs (full reload), some want hash-based (no reload), and the form-saving lifecycle varies.
- Nav-link icons accept Material Symbols (`<span class="material-symbols-outlined">…</span>`) or dashicons (`<span class="dashicons dashicons-…">…</span>`) — both are sized to 18px.

**Gotchas:**

- Place `.ttui-settings-panel` elements as direct children of `.ttui-settings-content`. The library hides non-active panels via `display: none`; nesting them deeper still works but breaks the CSS-only show/hide.
- The dark-active style is intentionally strong (it's the only "selected" affordance). Don't add an additional outline or background to the link's hover state when it's already active — it'll look noisy.
- For settings pages without tabs, the sidebar can be omitted entirely; you don't need to include an empty `<nav>` placeholder.

### 5.20 Form row

**Purpose:** Labeled form field with optional hint. The atom of every settings card.

**Markup:**

```html
<section class="ttui-card">
    <div class="ttui-form-row">
        <label class="ttui-form-label" for="api-token">API Token</label>
        <div class="ttui-form-control">
            <input id="api-token" type="password" class="ttui-input">
            <p class="ttui-form-hint">Used to authenticate server-to-server requests.</p>
        </div>
    </div>

    <div class="ttui-form-row">
        <label class="ttui-form-label" for="otp-template">OTP Template Name</label>
        <div class="ttui-form-control">
            <input id="otp-template" type="text" class="ttui-input" value="otp_verification">
            <p class="ttui-form-hint">Template used for OTP login codes and phone number verification.</p>
        </div>
    </div>

    <footer class="ttui-settings-card-footer">
        <button class="ttui-btn ttui-btn--primary">Save Changes</button>
    </footer>
</section>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-form-row` | Each labeled field. Horizontal flex (label \| control), auto-divider between sibling rows. |
| `.ttui-form-label` | Left column. Fixed 200px wide, top-aligned, bold. |
| `.ttui-form-control` | Right column. Grows, contains the input + optional hint. |
| `.ttui-form-hint` | Help text below the input. Muted, 13px. |
| `.ttui-form-hint--error` | Error variant. Red text. |
| `.ttui-form-row--stacked` | Modifier: label sits ABOVE the control (use for wide controls like an editor). |

**Notes:**

- Rows automatically gain top borders between siblings (`.ttui-form-row + .ttui-form-row`), so the first row has no top border and adjacent rows share one. **Do not** add manual `<hr>` between rows.
- The label column is 200px deliberately — this matches the scan-line width used by every Todo.today settings page. Don't override unless the field's label is extra-long.
- Stacks to a single column at ≤700px viewport.

**Gotchas:**

- For inputs styled by this library, use `.ttui-input` / `.ttui-textarea` / `.ttui-select-native` (§5.21). Mixing in raw WP-styled inputs will look mismatched against the labeled row.
- The label's `for=` MUST match the input's `id` — otherwise clicking the label won't focus the input. Library doesn't enforce this; standard HTML responsibility.

### 5.21 Input (text / textarea / native select)

**Purpose:** Standardized text input, textarea, and native `<select>` for settings pages and modals.

**Markup:**

```html
<input  type="text"     class="ttui-input" placeholder="API Token">
<input  type="password" class="ttui-input" placeholder="•••••">
<textarea               class="ttui-textarea" placeholder="Description"></textarea>
<select                 class="ttui-select-native">
    <option>summary</option>
    <option>summary_large_image</option>
</select>

<!-- Short input -->
<input type="text" class="ttui-input ttui-input--sm" placeholder="ZIP">
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-input` | 40px tall text input. White bg, 1px border, accent focus ring. |
| `.ttui-textarea` | Multi-line input. Auto-height with 96px minimum, vertical resize handle. |
| `.ttui-select-native` | Native `<select>`, custom chevron. Matches `.ttui-input` height. |
| `.is-invalid` (on .ttui-input) | Red border, red focus ring. Pair with `.ttui-form-hint--error`. |
| `--xs` / `--sm` / `--md` / `--lg` | Width modifiers (96 / 160 / 280 / 480 px max-width). Apply on input, textarea, OR native select with their matching prefix. |

**Distinction from `.ttui-field`:**

| | `.ttui-field` (§5.3) | `.ttui-input` (this) |
|---|---|---|
| Use case | Filter bar pill, daterange/searchselect toggle | Settings page text input |
| Height | 44px | 40px |
| Box shadow | Yes (subtle outline) | No |
| Width | Always `width: 100%` | 100% default but capped via `--xs/sm/md/lg` |

When in doubt: in a filter bar use `.ttui-field`; in a `.ttui-form-row` use `.ttui-input`.

**Notes:**

- For `<select>`, the class is `.ttui-select-native` (not `.ttui-select`) — `.ttui-select-*` is reserved for future searchable / multi-select primitives.
- Disabled state via native `:disabled`. No extra class needed.
- The custom chevron on `.ttui-select-native` is a tiny inline SVG — no extra HTTP request.

**Gotchas:**

- Don't combine WP's `.regular-text` or `.large-text` with `.ttui-input` — WP's classes set fixed widths that fight `.ttui-input`'s width modifiers. Drop the WP classes and use `--sm/md/lg` instead.
- `.ttui-textarea` opts into `resize: vertical`. If you need a non-resizable textarea (e.g. for very small fields), override locally with `resize: none`.
- Native `<select>` chevron color is hard-coded to `#98a2b3` (the placeholder color) inside the SVG data URI. If you re-theme `--ttui-accent`, the chevron stays gray — by design (chevrons are passive indicators, not active CTAs).

### 5.22 Empty state

**Purpose:** Dashed-border "no results" panel shown in place of a table when filters yield zero rows.

**Markup:**

```html
<div class="ttui-empty-state">
    <span class="dashicons dashicons-search" aria-hidden="true"></span>
    <h2>No events match these filters.</h2>
    <p>Try widening the date range or clearing the Creator filter.</p>
    <p>
        <a class="ttui-btn ttui-btn--outline" href="?page=my-plugin">Clear all filters</a>
    </p>
</div>
```

**Class reference:**

| Class | Purpose |
|---|---|
| `.ttui-empty-state` | Container. White bg, dashed border, centered text, 36/20 padding. |

Inside the container, the library styles:

- `.dashicons` — sized to 36px, opacity 0.5
- `h2` — 1.1em, dark gray, 8px top margin
- `p` — 4px vertical margin

**Notes:**

- The dashicon at the top sets the visual tone — use `dashicons-search` for filter-driven empty states, `dashicons-info` for first-run states, etc.
- Use `.ttui-btn` (§5.10) for any action buttons inside; they'll be sized correctly.

**Gotchas:**

- Don't put `<form>` or complex content inside. This is a status-message panel, not a workspace.

---

## 6. Migration playbook — converting an existing plugin

This section assumes you're migrating an admin page that already exists in a Todo.today plugin (e.g. Creator Channels, Onboarding) to use the library. The pattern is **incremental, low-risk, and reversible** — each phase has a verifiable visual checkpoint.

### 6.1 When to migrate

- The plugin has its own admin CSS that visually overlaps with what's described above (filter bar, data table, badges, etc.).
- You want this plugin's admin UI to stay consistent with Affiliate Billing going forward.
- The plugin is actively maintained — don't migrate an abandoned plugin "just to clean it up."

### 6.2 Phases overview

| Phase | What you do | Risk | Reversible? |
|---|---|---|---|
| 1 | Enqueue library on admin page; add `.ttui-scope` to wrap | None — no visual change | Yes |
| 2 | Migrate one component family at a time (markup → strip CSS) | Per-family visual diff | Yes per phase |
| 3 | Migrate JS hooks (class names + post-AJAX `TTUI.scan` calls) | Small — verify behaviors after each | Yes |
| 4 | Bump plugin version; commit | None | Yes |

Each phase should be its own commit so a single phase can be reverted without backing out the whole migration.

### 6.3 Phase 1: Enqueue + scope

#### 6.3.1 Update the enqueue hook

Find your plugin's `admin_enqueue_scripts` callback (often in a class like `Your_Plugin_Admin_Menu::enqueue_assets`). Add the library-first cascade:

```php
public static function enqueue_assets( $current_hook ) {
    if ( ! in_array( $current_hook, self::$hook_suffixes, true ) ) {
        return;
    }

    $css_deps = array();
    $js_deps  = array();
    if ( class_exists( 'TTUI' ) ) {
        TTUI::enqueue();
        $css_deps[] = TTUI::STYLE_HANDLE;
        $js_deps[]  = TTUI::SCRIPT_HANDLE;
    }

    wp_enqueue_style(  'my-plugin-admin', /*…*/ $css_deps, /*…*/ );
    wp_enqueue_script( 'my-plugin-admin', /*…*/ $js_deps,  /*…*/ );
}
```

The bail-soft pattern (`if class_exists`) means the plugin still works if the library is missing — it just looks unstyled.

#### 6.3.2 Add `.ttui-scope` to your wrap

Find your top-level view (often `view-dashboard.php`):

```diff
- <div class="wrap my-plugin-wrap">
+ <div class="wrap my-plugin-wrap ttui-scope">
```

Keep all your existing classes. Just add `ttui-scope` alongside.

**Visual check:** reload the admin page. It should look IDENTICAL to before. The library's CSS is loaded but no `.ttui-*` markup uses it yet.

### 6.4 Phase 2: Markup migration

Migrate one component family at a time. After each, run a visual check. The recommended order — primitives first, layout last — minimizes cascade-related surprises:

1. Badges
2. Buttons (icon + text)
3. Pagination
4. Empty state
5. Data table chrome + scroll wrapper
6. Card frame + per-page selector + count toolbar
7. Filter bar (filter, field, search field, spinner)
8. Page header

For each family, follow the same sub-steps.

#### 6.4.1 Sub-steps per family

**(a) Find every markup occurrence in your views.** Use grep for the old class names. Example for badges:

```
grep -rn "ttcc-badge\b\|ttcc-badge-" includes/admin/views/ assets/admin.js
```

**(b) Apply class renames in markup.** Use the mappings table in §6.6 or read the corresponding §5 component section.

**(c) Use the dual-class pattern for layout/cell selectors.** Some classes in your plugin's CSS target the OLD class plus an AB-specific child (e.g. `.ttcc-table .ttcc-col-status`). Keep the old class as a secondary so those rules continue to match:

```html
<!-- Before -->
<table class="ttcc-table">

<!-- After -->
<table class="ttui-table ttcc-table">
```

The library targets `.ttui-table`, your AB-specific column-width rules still target `.ttcc-table .ttcc-col-status`. Both work.

**(d) Strip the migrated rules from your plugin's CSS.** Once markup is migrated, the old `.ttcc-badge` rules in your CSS are redundant (and may conflict). Delete them. Replace with a one-line pointer comment so future readers know the styles moved:

```css
/* Badges (.ttui-badge / .ttui-badge-*) ship from todo-today-admin-ui v0.8.0+
   — see assets/css/components/badge.css there. */
```

**(e) Verify visually.** Reload, compare against a screenshot from before migration. Pixel parity is the goal.

#### 6.4.2 Worked example — migrating a badge

**Before (your plugin):**

Markup:
```html
<span class="ttcc-badge ttcc-badge-enabled">Enabled</span>
```

Your CSS:
```css
.ttcc-badge { display: inline-block; padding: 4px 12px; border-radius: 6px; /* … */ }
.ttcc-badge-enabled { background: #101828; color: #fff; }
.ttcc-badge-disabled { background: #f2f4f7; color: #475467; }
```

**After:**

Markup:
```html
<span class="ttui-badge ttui-badge-paid">Enabled</span>
```

Your CSS — delete the badge rules entirely. Library handles them.

**Mapping reasoning:**

- "Enabled" = active/working state → `.ttui-badge-paid` (dark filled).
- "Disabled" = voided state → `.ttui-badge-cancelled` (light muted).

When semantics don't map cleanly to financial states, treat the modifiers as visual buckets: `paid`/`pending` for "strong" states, `unpaid`/`cancelled` for "muted" states, `reversed` for "warning" states.

### 6.5 Phase 3: JS migration

Two changes typically required:

#### 6.5.1 Update class-based JS selectors

If your plugin's JS uses `closest('.ttcc-page-btn')` or similar, update to `.ttui-page-btn`. Find them with:

```
grep -n "closest('\.ttcc-\|querySelector('\.ttcc-\|classList.*ttcc-" assets/admin.js
```

For each, check whether the class was migrated:
- Yes → update to `.ttui-*`
- No (e.g. AB-specific column class) → leave alone

#### 6.5.2 Call `TTUI.scan` after AJAX swaps

If your plugin AJAX-swaps a region containing `.ttui-table-scroll` or any new markup the library needs to wire up, call `TTUI.scan(section)` after the swap:

```js
section.innerHTML = json.data.html;
// … re-init any plugin-specific behaviors …
if (window.TTUI && typeof TTUI.scan === 'function') {
    TTUI.scan(section);
}
```

This refreshes the floating table-scroll proxy and any future scan-based components. The defensive check keeps the plugin working if the library is missing.

#### 6.5.3 What you do NOT need to do for JS

- Actions menu — globally delegated; works for AJAX-inserted markup automatically.
- Pagination buttons — library doesn't ship JS; your delegated click handler keeps working.
- Sortable headers — same.
- Custom checkboxes — pure CSS; no JS.

### 6.6 Class mapping cheatsheet

Common pre-migration class name patterns and their library equivalents. Adapt prefix to your plugin's (`ttcc-`, `tta-`, etc.).

| Was (any prefix) | Now (library) | Notes |
|---|---|---|
| `<plugin>-filter-bar` | `ttui-filter-bar` | Form wrapper |
| `<plugin>-filter-grid` | `ttui-filter-grid` | 5-col grid |
| `<plugin>-filter` | `ttui-filter` | Each grid slot |
| `<plugin>-field` | `ttui-field` | 44px pill (button or select) |
| `<plugin>-field-value` | `ttui-field-value` | Label inside field |
| `<plugin>-field-icon` | `ttui-field-icon` | Trailing icon |
| `<plugin>-search-field` | `ttui-search-field` | 44px search wrapper |
| `<plugin>-search-icon` | `ttui-search-icon` | Leading search icon |
| `<plugin>-spinner` | `ttui-spinner` | 14px CSS spinner |
| `<plugin>-filter-loading` | `ttui-filter-loading` | "Updating…" wrapper |
| `<plugin>-card` / `-events-card` | `ttui-card` *(dual class)* | Card frame |
| `<plugin>-card-header` / `-events-count` | `ttui-card-header` | Header strip |
| `<plugin>-events-perpage` | `ttui-perpage` | Per-page label+select |
| `<plugin>-per-page-select` | `ttui-perpage-select` | Native select inside |
| `<plugin>-events-toolbar` | `ttui-card-toolbar` | Right cluster |
| `<plugin>-table` / `-events-table` | `ttui-table` *(dual class)* | Base table |
| `<plugin>-table-scroll` | `ttui-table-scroll` | New wrapper required |
| `<plugin>-sortable` | `ttui-sortable` | On `<th>` |
| `<plugin>-sort-indicator` | `ttui-sort-indicator` | Arrow span |
| `<plugin>-row-selected` | `is-selected` | State class, no prefix |
| `<plugin>-badge` | `ttui-badge` | Base pill |
| `<plugin>-badge-paid` | `ttui-badge-paid` | Modifier |
| (similar for pending / unpaid / cancelled / reversed) | | |
| `<plugin>-icon-btn` | `ttui-btn-icon` | 32px icon button |
| `<plugin>-btn-primary` / WP `.button-primary` | `ttui-btn ttui-btn--primary` | Text CTA |
| `<plugin>-action-toggle` | `ttui-actions-toggle` | Kebab toggle |
| `<plugin>-action-menu` | `ttui-actions-menu` | Dropdown panel |
| `<plugin>-kebab` | `ttui-kebab` | Three dots span |
| `<plugin>-pagination` | `ttui-pagination` | Nav row |
| `<plugin>-page-btn` | `ttui-page-btn` | Page button |
| `<plugin>-page-gap` | `ttui-page-gap` | … spacer |
| `<plugin>-empty-state` | `ttui-empty-state` | Empty state panel |
| `<plugin>-admin-header` | `ttui-pageheader` | Top page header |
| `<plugin>-admin-header__left` | `ttui-pageheader-left` | Left cluster |
| `<plugin>-admin-header__right` | `ttui-pageheader-right` | Right cluster |
| `<plugin>-admin-brand-mark` | `ttui-pageheader-brand` | Icon box |
| `<plugin>-admin-header__title` | `ttui-pageheader-title` | Title cluster |
| `<plugin>-admin-version` | `ttui-pageheader-version` | Version pill |
| `<plugin>-status-tabs` | `ttui-views` | Views container |
| `<plugin>-tab` | `ttui-view` | Each tab |
| `<plugin>-bulk-form` | `ttui-bulk-form` | Bulk-action form wrapper |
| `<plugin>-bulk-bar` | `ttui-bulk-bar` | Bulk-action row |
| `<plugin>-bulk-op` | `ttui-bulk-op` + `ttui-field` | Bulk select (compound) |
| `<plugin>-bulk-count` | `ttui-bulk-count` | "N selected" counter |
| `<plugin>-searchselect` | `ttui-searchselect` | Searchable select container |
| `<plugin>-searchselect-toggle` | `ttui-searchselect-toggle` + `ttui-field` | Compound toggle button |
| `<plugin>-searchselect-panel` | `ttui-searchselect-panel` | Dropdown panel |
| `<plugin>-searchselect-input` | `ttui-searchselect-input` | Search input inside panel |
| `<plugin>-searchselect-options` | `ttui-searchselect-options` | `<ul>` of options |
| `<plugin>-searchselect-option` | `ttui-searchselect-option` | Each `<li>` option |
| `<plugin>-daterange-toggle` | `ttui-daterange-toggle` + `ttui-field` | Date-range toggle button (compound) |
| `<plugin>-daterange-popover` | `ttui-daterange-popover` | Date-range dropdown |
| `<plugin>-dr-tab` / `-pane` / `-preset` / etc. | `ttui-dr-*` | All date-range internals |
| `<plugin>-modal` | `ttui-modal` | Modal overlay |
| `<plugin>-modal-backdrop` | `ttui-modal-backdrop` | Backdrop |
| `<plugin>-modal-content` | `ttui-modal-content` | Centred panel |
| `<plugin>-modal-head` / `-title` / `-close` / `-body` | `ttui-modal-head` / `-title` / `-close` / `-body` | Large-variant chrome |
| `<plugin>-modal-info` / `-actions` / `-loading` | `ttui-modal-info` / `-actions` / `-loading` | Compact-variant chrome |
| `data-<plugin>-close` (attribute) | `data-ttui-modal-close` | Close-trigger marker |
| `body.<plugin>-modal-open` | `body.ttui-modal-open` | Body scroll lock |
| `<plugin>-drawer` | `ttui-drawer` | Side drawer overlay |
| `<plugin>-drawer-backdrop` | `ttui-drawer-backdrop` | Drawer backdrop |
| `<plugin>-drawer-panel` | `ttui-drawer-panel` | Right-anchored panel |
| `<plugin>-drawer-head` / `-title` / `-close` / `-actions` / `-body` | `ttui-drawer-head` / `-title` / `-close` / `-actions` / `-body` | Drawer chrome |
| `data-<plugin>-drawer-close` (attribute) | `data-ttui-drawer-close` | Drawer close-trigger marker |
| `body.<plugin>-drawer-open` | `body.ttui-drawer-open` | Body scroll lock while drawer open |
| `<plugin>-admin-body` / `-admin-layout` | `ttui-settings-layout` | Settings page outer flex (sidebar + content) |
| `<plugin>-admin-sidebar` | `ttui-settings-sidebar` | Settings left nav column |
| `<plugin>-admin-nav` | `ttui-settings-nav` | Nav `<ul>` inside sidebar |
| `<plugin>-admin-nav-link` (+ `--active`) | `ttui-settings-nav-link` (+ `.is-active`) | Each tab |
| `<plugin>-admin-content` | `ttui-settings-content` | Right column |
| `<plugin>-admin-section-header` | `ttui-settings-section-header` | h2 + description above each card |
| `<plugin>-admin-card` | `ttui-card` *(library)* | Container card (use existing card primitive) |
| `<plugin>-admin-card__footer` | `ttui-settings-card-footer` | Right-aligned save button row |
| `<plugin>-form-row` / `<plugin>-form-table tr` | `ttui-form-row` | Labeled field |
| `<plugin>-form-label` / `<plugin>-admin-table th` | `ttui-form-label` | Label column |
| `<plugin>-form-control` / `<plugin>-admin-table td` | `ttui-form-control` | Input column |
| `<plugin>-form-hint` / `.description` | `ttui-form-hint` | Hint text below input |
| `<plugin>-input` / `.regular-text` / `.large-text` | `ttui-input` (+ `--xs/sm/md/lg`) | Text input |
| `<plugin>-textarea` | `ttui-textarea` | Multi-line input |
| `<plugin>-select` (native) | `ttui-select-native` | Native select with custom chevron |

### 6.7 Dual-class pattern explained

When migrating a wide-impact class like `.ttcc-table`, your plugin's CSS likely has many descendant selectors like:

```css
.ttcc-table .ttcc-col-price { width: 140px; }
.ttcc-table .ttcc-event-name { font-weight: 500; }
```

These are **plugin-specific** (column widths, per-cell content) and don't belong in the library. Don't migrate them.

To keep them working, the markup keeps BOTH the library class AND the plugin-specific class:

```html
<table class="ttui-table ttcc-table">
```

This way:

- `.ttui-table` (library) applies generic table chrome — borders, hover, thead style.
- `.ttcc-table .ttcc-col-price` (plugin) applies the AB-specific column width.

Same pattern works for `.ttui-card` + your plugin's `.ttcc-events-card`, `.ttui-pagination` + your plugin's `.ttcc-events-pagination`, etc.

JS hooks also follow this rule — if your JS uses `closest('.ttcc-mark-paid-btn')`, keep `.ttcc-mark-paid-btn` as a secondary class on the button even after migrating to `.ttui-btn-icon`.

### 6.8 Phase 4: Verify + commit

After each phase, before committing:

1. **PHP lint** all touched files.
2. **Browse the admin page** at every breakpoint that matters to you (1366px / 1024px / 768px). The library tests at 900px and 600px breakpoints.
3. **Deactivate the library** and confirm your plugin still loads (no fatals). The UI should fall back to native browser styling — that's expected proof of the dependency contract.
4. **Test AJAX swaps** if your plugin has them. Filter the table, sort columns, paginate — all should still work.

Commit each phase separately:

```
Phase 2.1: Migrate badges to ttui-badge
Phase 2.2: Migrate buttons to ttui-btn / ttui-btn-icon
Phase 2.3: Migrate pagination to ttui-page-btn
…
```

Bump your plugin's patch version (e.g. `1.0.5` → `1.0.6`) at the start of the migration. Bump again at the end.

---

## 7. JavaScript API

The library exposes a small global object `window.TTUI` and a PHP facade `TTUI` (static class).

### 7.1 PHP — `TTUI` class

| Method | Returns | Purpose |
|---|---|---|
| `TTUI::register_assets()` | void | Internal — called on `admin_enqueue_scripts` priority 5. Registers handles but doesn't enqueue. Also registers the Inter + Material Symbols Google Fonts as deps of `STYLE_HANDLE`, so they load automatically with the stylesheet. |
| `TTUI::enqueue()` | void | Enqueues both CSS and JS. Most common call. |
| `TTUI::enqueue_style()` | void | Enqueues only CSS. |
| `TTUI::enqueue_script()` | void | Enqueues only JS. |
| `TTUI::version()` | string | Returns the library semver (e.g. `'0.8.0'`). |
| `TTUI::is_at_least( $v )` | bool | True if library version ≥ `$v`. |

| Constant | Value | Purpose |
|---|---|---|
| `TTUI::STYLE_HANDLE` | `'ttui-css'` | Use as a dep when enqueuing your own styles. Depends on `FONTS_HANDLE` + `ICONS_HANDLE`, so enqueuing it pulls in the webfonts too. |
| `TTUI::SCRIPT_HANDLE` | `'ttui-js'` | Use as a dep when enqueuing your own scripts. |
| `TTUI::FONTS_HANDLE` | `'ttui-fonts'` | Inter Google Font. Auto-loaded as a dep of `STYLE_HANDLE`. |
| `TTUI::ICONS_HANDLE` | `'ttui-material-symbols'` | Material Symbols Outlined Google Font. Auto-loaded as a dep of `STYLE_HANDLE`. |
| `TTUI_VERSION` | `'0.8.0'` | Defined at plugin bootstrap. |

### 7.2 JavaScript — `window.TTUI`

| Member | Type | Purpose |
|---|---|---|
| `TTUI.version` | string | Library version string. |
| `TTUI.register( name, initFn )` | function | Register a component initializer for `data-ttui-<name>` elements. Currently unused by shipped components — reserved for future extensions. |
| `TTUI.scan( root )` | function | Re-walks `root` (defaults to `document`) and instantiates any newly inserted `data-ttui-*` components. Also re-evaluates the floating table-scroll proxy. |
| `TTUI.refreshModalLock()` | function | Sync `body.ttui-modal-open` against the current set of open `.ttui-modal` elements. Call after programmatically opening a modal so the body scroll lock applies immediately. |
| `TTUI.refreshDrawerLock()` | function | Sync `body.ttui-drawer-open` against the current set of open `.ttui-drawer` elements. Call after programmatically opening a drawer so the body scroll lock applies immediately. |
| `TTUI.setLoading( loader, on )` | function | Toggle the `[hidden]` attribute on a `.ttui-filter-loading` element and, when the element carries a `data-ttui-loading-target` selector, add/remove `.ttui-is-loading` on every matching node. `loader` accepts either a DOM element or a CSS selector string. See §5.5 for the markup contract. |

### 7.3 Auto-installed behaviors

These run on DOMContentLoaded with no consumer setup:

#### Actions menu

Global delegated click handler. Click on any `.ttui-actions-toggle` → toggles the sibling `.ttui-actions-menu`. Click outside → closes all open menus. Esc → closes all open menus. Syncs `aria-expanded` automatically.

**Required markup contract:** `.ttui-actions-menu` must be the immediate next sibling of `.ttui-actions-toggle` inside `.ttui-actions`.

#### Floating table-scroll proxy

Single shared `.ttui-table-scroll-proxy` element pinned to viewport bottom. On scroll/resize, library picks the first visible `.ttui-table-scroll` that (a) has horizontal overflow and (b) extends below viewport bottom, and aligns the proxy to it. Bidirectional scroll sync between proxy and source.

**Required markup contract:** wrap the `<table>` in a `<div class="ttui-table-scroll">…</div>`. The library does the rest.

#### Modal

Global delegated click + Esc handler. Clicking any element marked `data-ttui-modal-close` (or a descendant) inside a `.ttui-modal` closes that modal. Esc closes the topmost open modal. Body scroll lock (`body.ttui-modal-open`) is synced automatically.

**Required markup contract:** put `data-ttui-modal-close` on every element that should close the modal (backdrop, close-X, Cancel buttons). The library does not auto-close on backdrop click without this attribute.

#### Drawer

Global delegated click + Esc handler. Clicking any element marked `data-ttui-drawer-close` (or a descendant) inside a `.ttui-drawer` closes that drawer. Esc closes the topmost open drawer. Body scroll lock (`body.ttui-drawer-open`) is synced automatically on close; on open, the consumer must call `TTUI.refreshDrawerLock()` to apply the lock.

**Required markup contract:** put `data-ttui-drawer-close` on every element that should close the drawer (backdrop, close-X). The library does not auto-close on backdrop click without this attribute.

### 7.4 When you DO need to call `TTUI.scan(root)`

After AJAX-replacing a region's `innerHTML` if that region contains either:

- A `.ttui-table-scroll` element (the floating proxy needs to re-target).
- A future `data-ttui-*` component (none ship today, but reserve the pattern).

Defensive call pattern:

```js
section.innerHTML = json.data.html;
// Re-init plugin-specific behaviors first.
initBulkActions();
// Then refresh the library's components.
if (window.TTUI && typeof TTUI.scan === 'function') {
    TTUI.scan(section);
}
```

### 7.5 When you do NOT need to call it

- After toggling visibility (`hidden` attribute, `display`) — not a structural change.
- After updating text content (e.g. count numbers, badge labels) — class lists unchanged.
- After adding/removing classes — library handlers are class-based and run at event time.
- Actions menu auto-init is global — newly inserted kebab menus work without `TTUI.scan`.

---

## 8. Theming with CSS custom properties

All visual tokens are CSS custom properties scoped to `.ttui-scope`. Override them in a more specific scope to re-skin per-plugin or per-page.

### 8.1 Full token list

Defined in `assets/css/tokens.css`. Grouped:

**Surfaces & borders:**

| Token | Default | Purpose |
|---|---|---|
| `--ttui-bg-soft` | `#f6f7f7` | Soft gray background |
| `--ttui-bg-soft-2` | `#f0f0f1` | Soft gray, slightly darker |
| `--ttui-border` | `#dcdcde` | Default border |
| `--ttui-border-strong` | `#c3c4c7` | Strong border (e.g. empty state dashed) |
| `--ttui-border-field` | `#e4e7eb` | Field/search-input border |
| `--ttui-border-hover` | `#c0c7d1` | Field hover border |

**Text:**

| Token | Default | Purpose |
|---|---|---|
| `--ttui-text` | `#1f2937` | Body text |
| `--ttui-text-strong` | `#111827` | Headings, active states |
| `--ttui-text-muted` | `#50575e` | Muted UI text |
| `--ttui-text-soft` | `#6b7280` | Softer secondary text |
| `--ttui-text-placeholder` | `#98a2b3` | Placeholder & icon text |

**Accent:**

| Token | Default | Purpose |
|---|---|---|
| `--ttui-accent` | `#2271b1` | Brand accent (matches WP `--wp-admin-theme-color`) |
| `--ttui-accent-ring` | `rgba(34,113,177,0.12)` | Focus ring color |

**Radii:**

| Token | Default | Purpose |
|---|---|---|
| `--ttui-radius-sm` | `4px` | Small (checkboxes) |
| `--ttui-radius` | `8px` | Default (fields, cards) |
| `--ttui-radius-lg` | `12px` | Large (brand mark, primary buttons) |
| `--ttui-radius-pill` | `999px` | Full pill |

**Sizes:**

| Token | Default | Purpose |
|---|---|---|
| `--ttui-field-h` | `44px` | Filter field/search height |
| `--ttui-row-h` | `56px` | Data-table row min-height (reference; not directly applied) |
| `--ttui-icon-sm` | `14px` | Small icon |
| `--ttui-icon` | `18px` | Default icon |
| `--ttui-icon-lg` | `22px` | Large icon (brand) |

**Shadows:**

| Token | Default | Purpose |
|---|---|---|
| `--ttui-shadow-sm` | subtle 1px | Inputs, light cards |
| `--ttui-shadow` | medium | Default card |
| `--ttui-shadow-lg` | large | Popovers, modals |

**Motion:**

| Token | Default | Purpose |
|---|---|---|
| `--ttui-transition` | `120ms ease` | Default transition |

**Typography:**

| Token | Default | Purpose |
|---|---|---|
| `--ttui-font` | `'Inter', system-ui` stack | Default font family. The library loads the Inter webfont itself (via `FONTS_HANDLE`), so consumers don't need to enqueue it. |
| `--ttui-font-size` | `14px` | Default body size |
| `--ttui-font-size-sm` | `13px` | Small (table cells, pagination buttons) |
| `--ttui-font-size-xs` | `11px` | Extra small (version pill, thead labels) |

**Per-component tokens:**

| Token | Default | Purpose |
|---|---|---|
| `--ttui-pageheader-brand-bg` | `#171717` | Color of the brand square in the page header |

### 8.2 Override patterns

#### Per-plugin override

Apply a more specific class to your wrap div, and override tokens scoped to it:

```css
.my-plugin-page.ttui-scope {
    --ttui-accent: #c00;
    --ttui-pageheader-brand-bg: #c00;
}
```

This affects only pages where the wrap div has both `my-plugin-page` and `ttui-scope`.

#### Per-page override

Same pattern, scoped narrower (e.g. add a `page-` body class via `add_filter('admin_body_class', …)`):

```css
.my-plugin-settings-page.ttui-scope {
    --ttui-radius: 4px; /* tighter corners on this page only */
}
```

#### Per-component override

Override a token on a specific component's root:

```css
.my-special-card.ttui-card {
    --ttui-radius: 0; /* sharper corners on this card only */
}
```

### 8.3 What NOT to do

- Don't override library colors via property-level CSS (`background: red !important`). Use tokens.
- Don't change `--ttui-accent` per-component for state variations. Use the modifier classes (`.ttui-btn--primary`, `.ttui-badge-pending`) which encode semantics.
- Don't redefine tokens outside `.ttui-scope` — they have no effect there and pollute global CSS.

---

## 9. Versioning policy

The library follows semantic versioning:

- **Patch** (0.8.x): bug fixes, no new components, no markup changes.
- **Minor** (0.x.0): new components or new modifiers on existing components. Existing consumer markup keeps working.
- **Major** (x.0.0): breaking markup or class renames.

Consumers should declare a minimum version using `TTUI::is_at_least( '0.8.0' )` and gracefully fall back if not met.

### 9.1 Breaking change protocol

When a class is renamed or removed in a future major version:

1. The README lists the change in a "Breaking changes" section.
2. The new class ships in the prior minor version alongside the old one when feasible (e.g. `0.8.0` ships both `.ttui-foo` and the deprecated `.ttui-bar`).
3. Consumers update at their own pace.
4. The major version removes the deprecated class.

---

## 10. Quick reference card

Most common patterns, copy-pasteable.

### A page that lists records with filtering, pagination, and row actions

```html
<div class="wrap my-plugin-wrap ttui-scope">

    <header class="ttui-pageheader ttui-pageheader--in-wp-wrap">
        <div class="ttui-pageheader-left">
            <div class="ttui-pageheader-brand"><span class="material-symbols-outlined">groups</span></div>
            <div class="ttui-pageheader-title">
                <h1>Members</h1>
                <span class="ttui-pageheader-version">v1.0.0</span>
            </div>
        </div>
    </header>

    <nav class="ttui-views" aria-label="Filter by status">
        <button type="button" class="ttui-view is-active">All (<span class="ttui-views-count">108</span>)</button>
        <button type="button" class="ttui-view">Enabled (<span class="ttui-views-count">106</span>)</button>
        <button type="button" class="ttui-view">Disabled (<span class="ttui-views-count">2</span>)</button>
    </nav>

    <form method="get" class="ttui-filter-bar">
        <div class="ttui-filter-grid">
            <div class="ttui-filter">
                <select class="ttui-field" name="location">
                    <option>All locations</option>
                </select>
            </div>
            <div class="ttui-filter">
                <div class="ttui-search-field">
                    <span class="dashicons dashicons-search ttui-search-icon"></span>
                    <input type="search" name="s" placeholder="Search by name">
                </div>
            </div>
        </div>
    </form>

    <section class="ttui-card my-plugin-card">
        <header class="ttui-card-header">
            <span class="ttui-card-header-text">Showing 1–50 of 108 members</span>
            <div class="ttui-card-toolbar">
                <label class="ttui-perpage">
                    Per page
                    <select class="ttui-perpage-select"><option>25</option><option>50</option></select>
                </label>
            </div>
        </header>

        <div class="ttui-table-scroll">
            <table class="ttui-table my-plugin-table">
                <thead>
                    <tr>
                        <th><input type="checkbox"></th>
                        <th class="ttui-sortable is-sorted">Name <span class="ttui-sort-indicator is-active dashicons dashicons-arrow-down-alt2"></span></th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><input type="checkbox"></td>
                        <td>Jane Doe</td>
                        <td><span class="ttui-badge ttui-badge-paid">Enabled</span></td>
                        <td>
                            <div class="ttui-actions">
                                <button class="ttui-actions-toggle" aria-haspopup="true" aria-expanded="false" aria-label="Row actions">
                                    <span class="ttui-kebab"></span>
                                </button>
                                <div class="ttui-actions-menu" hidden role="menu">
                                    <button type="button" role="menuitem">Edit</button>
                                    <button type="button" role="menuitem" class="ttui-actions-menu-item--danger">Disable</button>
                                </div>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>

    <nav class="ttui-pagination">
        <button class="ttui-page-btn" disabled>« Prev</button>
        <button class="ttui-page-btn is-active">1</button>
        <button class="ttui-page-btn">2</button>
        <button class="ttui-page-btn">3</button>
        <button class="ttui-page-btn">Next »</button>
    </nav>

</div>
```

### Pre-flight checklist (for AI agents)

Before responding to a request to use this library, confirm:

1. [ ] Is the consumer plugin's `admin_enqueue_scripts` callback calling `TTUI::enqueue()` (gated by `class_exists( 'TTUI' )`)?
2. [ ] Does the wrap div carry the `ttui-scope` class?
3. [ ] Is every component you wrote scoped inside `.ttui-scope`?
4. [ ] If you used `.ttui-pageheader--in-wp-wrap`, did you also add the `body { overflow-x: clip }` scoped rule to the plugin's CSS?
5. [ ] If the page AJAX-swaps a region containing a `.ttui-table-scroll`, did you add `TTUI.scan(section)` after the swap?
6. [ ] Are JS hook classes (e.g. `.my-plugin-mark-paid-btn`) preserved alongside library classes?
7. [ ] For tables wider than typical viewports, is the `<table>` wrapped in `.ttui-table-scroll`?
8. [ ] Did you delete the now-redundant CSS from the consumer plugin (replace with a one-line pointer comment)?

If any answer is no, fix it before reporting the task complete.

---

## 11. Where to find this library at runtime

| Artifact | Path |
|---|---|
| Main plugin file | `wp-content/plugins/todo-today-admin-ui/todo-today-admin-ui.php` |
| PHP facade | `wp-content/plugins/todo-today-admin-ui/includes/class-ttui.php` |
| Master CSS (concat target) | `wp-content/plugins/todo-today-admin-ui/assets/css/ttui.css` |
| Design tokens | `wp-content/plugins/todo-today-admin-ui/assets/css/tokens.css` |
| Per-component CSS | `wp-content/plugins/todo-today-admin-ui/assets/css/components/<name>.css` |
| JS core | `wp-content/plugins/todo-today-admin-ui/assets/js/ttui.js` |
| Human README | `wp-content/plugins/todo-today-admin-ui/README.md` |
| **This file** | `wp-content/plugins/todo-today-admin-ui/AGENTS.md` |

When verifying behavior, prefer reading the per-component CSS file (the header comments document each component's contract identically to §5 above) over reading minified output.

---

## 12. Source of truth + escalation

- **First** — re-read this file. The answer is in here.
- **If a class is missing here but exists in the CSS** — the docs are stale. Open an issue at `https://github.com/gaurav-zorem/todo-today-admin-ui/issues` and proceed with the markup you find in the source.
- **If a component you need does not exist** — do NOT extend the library inline from your consumer plugin. Add the primitive to the library in a separate PR so every consumer benefits.
- **If a primitive needs a new modifier you can describe semantically** — open an issue with the use case. New modifiers are how the library grows; don't fork them locally.
