# Todo.today Admin UI

Shared admin design library for Todo.today WordPress plugins. CSS + vanilla JS,
Bootstrap-style: consumer plugins write HTML with documented classes, the
library carries the styles and behaviour.

## Why

Three plugins were drifting visually because each one carried its own copy of
admin CSS. Changing the filter-bar look in one didn't reach the others. This
library centralises the design tokens, primitives, and JS components so all
consumers stay in sync.

## Install

Activate this plugin alongside any consumer plugin (Affiliate Billing,
Creator Channels, etc.). The library does not auto-enqueue anywhere —
consumers opt in on their own admin pages.

## Consumer integration

### 1. Defensive dependency check (recommended)

```php
add_action( 'admin_notices', function () {
    if ( ! class_exists( 'TTUI' ) ) {
        echo '<div class="notice notice-error"><p>Plugin X requires Todo.today Admin UI to be activated.</p></div>';
    }
} );
```

### 2. Enqueue on your admin page

```php
add_action( 'admin_enqueue_scripts', function ( $hook ) {
    if ( $hook !== 'your_admin_page_hook' ) {
        return;
    }
    if ( class_exists( 'TTUI' ) ) {
        TTUI::enqueue();           // both CSS + JS
        // or:
        // TTUI::enqueue_style();
        // TTUI::enqueue_script();
    }

    // Your own plugin assets continue to enqueue as normal.
    wp_enqueue_style(  'my-plugin', plugins_url( 'assets/my-plugin.css', __FILE__ ), array( TTUI::STYLE_HANDLE ) );
    wp_enqueue_script( 'my-plugin', plugins_url( 'assets/my-plugin.js',  __FILE__ ), array( TTUI::SCRIPT_HANDLE ) );
} );
```

### 3. Wrap your admin UI in `.ttui-scope`

```php
<div class="wrap ttui-scope">
    <!-- TTUI components only render correctly inside this wrapper -->
</div>
```

Nothing outside `.ttui-scope` is affected — TTUI styles do not leak into the
rest of wp-admin.

## Markup contract

### Filter bar

```html
<form class="ttui-filter-bar" data-ttui-filter-form>
    <div class="ttui-filter-grid">
        <div class="ttui-filter">
            <select name="status" class="ttui-field">
                <option value="">All statuses</option>
                <!-- ... -->
            </select>
        </div>
        <div class="ttui-filter">
            <button type="button" class="ttui-field">
                <span class="ttui-field-value">Koh Phangan (5)</span>
                <span class="ttui-field-icon dashicons dashicons-arrow-down-alt2"></span>
            </button>
        </div>
        <!-- more .ttui-filter slots... -->
    </div>

    <div class="ttui-filter-actions-row">
        <!-- optional action pills -->
    </div>
</form>
```

### Search field (filter bar or bulk bar)

```html
<div class="ttui-search-field ttui-bulk-search">
    <span class="ttui-search-icon dashicons dashicons-search"></span>
    <input type="search" name="s" placeholder="Search by Title">
</div>
```

### Loading affordance

```html
<span class="ttui-filter-loading" hidden>
    <span class="ttui-spinner"></span>
    Updating…
</span>
```

Toggle `[hidden]` from JS to show/hide.

## Token overrides

Override any CSS custom property inside a more specific scope:

```css
.my-plugin-page.ttui-scope {
    --ttui-accent: #c00;
    --ttui-row-h: 64px;
}
```

Full token list lives in `assets/css/tokens.css`.

## JS — auto-init

`ttui.js` scans the DOM on `DOMContentLoaded` for `data-ttui-*` attributes
and instantiates the matching component. After an AJAX swap, call
`TTUI.scan(newRootElement)` to wire up newly inserted elements.

No components ship in v0.1.0 — the registry is in place for future ones
(searchable select, columns popover, debounced search, modal, ajax-swap).

## Versioning

The library uses semver. Consumers should declare a minimum version:

```php
if ( ! class_exists( 'TTUI' ) || ! TTUI::is_at_least( '0.1.0' ) ) {
    return;  // bail cleanly
}
```

## Components shipped in v0.10.0

| Component | Selectors | Notes |
|---|---|---|
| Page header | `.ttui-pageheader` (+ `--sticky`, `--in-wp-wrap`), `.ttui-pageheader-left`, `.ttui-pageheader-right`, `.ttui-pageheader-brand`, `.ttui-pageheader-title`, `.ttui-pageheader-version` | Top-of-page band: 44px brand mark + h1 + version pill, optional action buttons on the right. `--sticky` keeps it pinned below the WP admin bar; `--in-wp-wrap` negates `.wrap`'s gutters for a full-bleed look. Brand bg can be themed via `--ttui-pageheader-brand-bg`. |
| Views (status tabs) | `.ttui-views`, `.ttui-view` (+ `.is-active`), `.ttui-views-count` | "All (108) \| Enabled (106) \| Disabled (2)" filter strip. Pipe separators auto-injected via CSS — no `<span>\|</span>` needed in markup. Works with `<button>` or `<a>`. |
| Filter bar | `.ttui-filter-bar`, `.ttui-filter-grid`, `.ttui-filter`, `.ttui-filter-actions-row`, `.ttui-hidden-form` | 5-col grid, responsive at 900px / 600px breakpoints |
| Field (pill) | `.ttui-field`, `.ttui-field-value`, `.ttui-field-icon`, `select.ttui-field` | 44px tall, used by buttons and `<select>`s |
| Search field | `.ttui-search-field`, `.ttui-search-icon`, `.ttui-bulk-search` | 44px tall, strips native search chrome |
| Loading | `.ttui-filter-loading`, `.ttui-spinner` | inline, `[hidden]`-toggleable |
| Card | `.ttui-card`, `.ttui-card-header`, `.ttui-card-header-text`, `.ttui-card-toolbar`, `.ttui-perpage`, `.ttui-perpage-select` | White rounded frame around tables; `overflow:visible` so popovers can extend out |
| Data table | `.ttui-table-scroll` (wrap the `<table>`), `.ttui-table`, `.ttui-table th.ttui-sortable`, `.ttui-sort-indicator`, `tr.is-selected` | Drops the WP-list-table look; custom 18px checkboxes inside the table. Wrap in `.ttui-table-scroll` whenever column widths can exceed the viewport — gives the table its own horizontal scroll region. Library JS automatically attaches a floating proxy scrollbar at the bottom of the viewport while a long, horizontally-overflowing table is in view (`.ttui-table-scroll-proxy`) — no per-element config needed; survives AJAX swaps. After replacing a `.ttui-table-scroll` via AJAX, call `TTUI.scan(newRootElement)` so the proxy re-picks up the new dimensions. |
| Badge | `.ttui-badge`, `.ttui-badge-paid`, `.ttui-badge-pending`, `.ttui-badge-unpaid`, `.ttui-badge-cancelled`, `.ttui-badge-reversed` | Status pills — dark filled for active states, muted for inert |
| Icon button | `.ttui-btn-icon` (+ `.ttui-btn-icon--primary`) | 32px square dashicon button; primary = accent-filled, ghost default |
| Text button | `.ttui-btn` (+ `.ttui-btn--primary`, `.ttui-btn--outline`) | Text-label button with optional leading icon. Primary = near-black fill, Outline = white bg + gray border. |
| Actions menu | `.ttui-actions`, `.ttui-actions-toggle`, `.ttui-kebab`, `.ttui-actions-menu` (+ `.ttui-actions-menu-item--danger`, `.ttui-actions-menu-divider`) | Kebab dropdown for row actions. JS is global: click-to-toggle, click-outside / Esc to close. No per-element init — AJAX-inserted markup works automatically. |
| Pagination | `.ttui-pagination`, `.ttui-page-btn` (+ `.is-active`, `:disabled`), `.ttui-page-gap` | Numbered pill pagination, centered, wraps |
| Empty state | `.ttui-empty-state` (+ `h2`, `p`, `.dashicons`) | Dashed-border "no results" panel |
| Bulk actions bar | `.ttui-bulk-form`, `.ttui-bulk-bar`, `.ttui-bulk-op`, `.ttui-bulk-amount`, `.ttui-bulk-count`, `.ttui-bulk-shortcuts` | Row between filter bar and data table: bulk-action select + search + spinner + count |
| Searchable single-select | `.ttui-searchselect` (+ `-toggle`, `-panel`, `-search`, `-input`, `-options`, `-option` + `.is-selected`, `[hidden]`) | Replaces a native `<select>` for long lists. Consumer JS owns open/close + AJAX option refresh; library ships only the chrome |
| Date range picker | `.ttui-daterange-toggle`, `.ttui-daterange-label`, `.ttui-daterange-popover`, `.ttui-dr-*` (header, tabs, presets, custom pane, month calendar, footer) | WC-Analytics-style popover with Presets / Custom tabs. Calendar markup is rendered by consumer JS into `.ttui-dr-calendar` |
| Modal | `.ttui-modal` (+ `.ttui-modal--lg`), `.ttui-modal-backdrop`, `.ttui-modal-content`, `.ttui-modal-info`, `.ttui-modal-actions`, `.ttui-modal-head`, `.ttui-modal-title`, `.ttui-modal-close`, `.ttui-modal-body`, `.ttui-modal-loading`, `body.ttui-modal-open` | Two variants: compact confirm modal and large content viewer. JS auto-installs backdrop click / Esc close + body scroll lock |
| Settings layout | `.ttui-settings-layout`, `.ttui-settings-sidebar`, `.ttui-settings-nav`, `.ttui-settings-nav-link` (+ `.is-active`), `.ttui-settings-content`, `.ttui-settings-section-header`, `.ttui-settings-card-footer`, `.ttui-settings-panel` (+ `.is-active`) | Plugin settings-page skeleton. Optional 240px left sidebar with dark-active nav tabs, then content column. Layout flattens to a stack at ≤900px |
| Form row | `.ttui-form-row` (+ `--stacked`), `.ttui-form-label`, `.ttui-form-control`, `.ttui-form-hint` (+ `--error`) | Labeled field pattern: 200px label column \| flex input column \| hint under input. Auto-dividers between sibling rows. Stacks at ≤700px |
| Input | `.ttui-input` (+ `.is-invalid`, `--xs/sm/md/lg`), `.ttui-textarea`, `.ttui-select-native` | Standardized text input / textarea / native select. 40px tall, accent focus ring. Width modifiers cap them for short fields |

### Page header — markup contract

```html
<header class="ttui-pageheader">
    <div class="ttui-pageheader-left">
        <div class="ttui-pageheader-brand" aria-hidden="true">
            <span class="material-symbols-outlined">payments</span>
        </div>
        <div class="ttui-pageheader-title">
            <h1>Affiliate Billing</h1>
            <span class="ttui-pageheader-version">v1.2.22</span>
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

Omit `.ttui-pageheader-right` for a title-only header. Theme the brand
square by setting `--ttui-pageheader-brand-bg` in a more specific scope:

```css
.my-plugin-page.ttui-scope {
    --ttui-pageheader-brand-bg: #c00;
}
```

### Actions menu — markup contract

```html
<div class="ttui-actions">
    <button class="ttui-actions-toggle" aria-haspopup="true" aria-expanded="false" aria-label="Row actions">
        <span class="ttui-kebab" aria-hidden="true"></span>
    </button>
    <div class="ttui-actions-menu" hidden role="menu">
        <button type="button" role="menuitem">Edit</button>
        <a href="…" role="menuitem">View</a>
        <div class="ttui-actions-menu-divider"></div>
        <button type="button" class="ttui-actions-menu-item--danger" role="menuitem">Delete</button>
    </div>
</div>
```

The wrapper, toggle, and menu must be siblings (menu is the immediate
next sibling of the toggle) — the JS looks up the menu via
`toggle.parentNode.querySelector('.ttui-actions-menu')`.

Coming in later phases: bulk bar, columns popover, searchable select,
modal, text-label button primitives (`.ttui-btn`, `.ttui-btn-ghost`,
`.ttui-btn-pill`).
