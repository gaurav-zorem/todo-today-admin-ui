---
name: ttui-admin-design
description: Design or build any WordPress admin page for a Todo.today plugin using the Todo.today Admin UI (TTUI) library — list pages, settings, drawers, modals, or migrating old admin CSS.
---

# Designing Todo.today admin UIs with TTUI

Every Todo.today wp-admin page is built from the shared library `todo-today-admin-ui` (repo: github.com/gaurav-zorem/todo-today-admin-ui). Consumer plugins write HTML with `ttui-*` classes; the library owns CSS, tokens and small JS. **Never hand-roll admin CSS that the library already covers.**

## Step 0 — Load the source of truth

The full component reference is `AGENTS.md` at the root of this repo (installed copy: `wp-content/plugins/todo-today-admin-ui/AGENTS.md`). Before writing markup:
1. Read `AGENTS.md` (or the relevant `assets/css/components/<name>.css` header comment, which mirrors it).
2. If a class appears in CSS but not in AGENTS.md, trust the CSS — docs lag the code.
3. Check `TTUI_VERSION` in `todo-today-admin-ui.php` and gate on the minimum version you rely on.

This skill is the *decision layer*: which page archetype, which components, which rules. AGENTS.md is the *markup layer*: copy markup from it verbatim.

## Step 1 — Integration (every page, no exceptions)

```php
add_action( 'admin_enqueue_scripts', function ( $hook ) {
    if ( $hook !== 'toplevel_page_my-plugin' ) return;
    $css = $js = array();
    if ( class_exists( 'TTUI' ) ) {
        TTUI::enqueue();            // CSS + JS + Inter + Material Symbols, adds body.ttui-page
        $css[] = TTUI::STYLE_HANDLE;
        $js[]  = TTUI::SCRIPT_HANDLE;
    }
    wp_enqueue_style(  'my-plugin-admin', plugins_url( 'assets/admin.css', __FILE__ ), $css, MY_VER );
    wp_enqueue_script( 'my-plugin-admin', plugins_url( 'assets/admin.js',  __FILE__ ), $js,  MY_VER, true );
} );
```

- Wrap the page: `<div class="wrap my-plugin-wrap ttui-scope">`. Nothing renders outside `.ttui-scope`.
- Bail soft: admin notice if `! class_exists( 'TTUI' )` or `! TTUI::is_at_least( 'x.y.z' )`. No fatals.
- Enqueue only on your own page hooks — never globally.
- TTUI hides all WP `.notice`s on TTUI pages. Your own notices must carry `.ttui-notice` and sit after `<hr class="wp-header-end">`. The WP footer is hidden too.

## Step 2 — Pick the page archetype

| The page is… | Archetype | Skeleton (top → bottom) |
|---|---|---|
| A list of records (events, payments, channels, users) | **List page** | pageheader → views → filter-bar → bulk-form(bulk-bar + card(card-header + table-scroll/table)) → pagination / empty-state |
| Plugin configuration | **Settings page** | pageheader → settings-layout(sidebar nav? + content(panel → section-header → card(form-rows + settings-card-footer))) |
| Looking at one record without leaving the list | **Drawer** | drawer(backdrop + panel(head: close, title, actions) + body) |
| Confirming a destructive / focused action | **Compact modal** | modal(backdrop + content(h2, modal-info, p, modal-actions)) |
| Reading AJAX-loaded content | **Large modal** | modal--lg(content(modal-head + modal-body w/ modal-loading)) |
| Dashboard / overview | — | cards + tables + badges under a pageheader; no new primitives |

Drawer vs modal: drawer = "look at this record, list stays relevant"; modal = "decide/finish this before continuing".

## Step 3 — Component picker

- **Title band** → `.ttui-pageheader` (brand icon = Material Symbol or dashicon, h1, version pill, optional right-side `.ttui-btn`s). Inside `.wrap` add `--in-wp-wrap` + scoped `body.<hook> { overflow-x: clip; }`. Long page → `--sticky`.
- **Status tabs with counts** → `.ttui-views` / `.ttui-view.is-active` / `.ttui-views-count` (no manual `|` separators).
- **Filters** → `.ttui-filter-bar > .ttui-filter-grid > .ttui-filter` (5 cols max per row; 6+ → second row via `.ttui-filter-actions-row`). Every control is `.ttui-field` (44px).
  - short list → `select.ttui-field`
  - long list → `.ttui-searchselect` (toggle = `.ttui-field.ttui-searchselect-toggle`)
  - dates → `.ttui-daterange-toggle` + `.ttui-daterange-popover` (consumer JS renders calendar)
  - text → `.ttui-search-field`
- **Loading** → `.ttui-filter-loading[hidden][aria-live=polite]` + `data-ttui-loading-target`, toggle with `TTUI.setLoading(el, bool)`.
- **Bulk actions** → `.ttui-bulk-form > .ttui-bulk-bar` with `select.ttui-bulk-op.ttui-field`, `.ttui-search-field.ttui-bulk-search`, `.ttui-bulk-count`. Table goes inside the same form.
- **Table** → `.ttui-card` > `.ttui-card-header` (text + `.ttui-card-toolbar` with columns popover + `.ttui-perpage`) > `.ttui-table-scroll > table.ttui-table`. Sortable: `th.ttui-sortable.is-sorted` + `.ttui-sort-indicator.is-active`. Selected row: `tr.is-selected`. Pin checkbox/actions columns with `.ttui-col-sticky-left/right` on th AND every td.
- **Column visibility** → `.ttui-columns` popover; listen for `ttui:columns-change`; persist yourself.
- **Row actions** → 1 action: `.ttui-btn-icon` (+`--primary`, always `aria-label`). 2+ actions: `.ttui-actions` kebab menu (danger items `.ttui-actions-menu-item--danger`, groups via divider).
- **Text buttons** → `.ttui-btn--primary` (max 1–2 per view) / `.ttui-btn--outline`. Never WP `.button-primary` in TTUI chrome.
- **Status** → `.ttui-badge` + semantic modifier: done/enabled = `paid`, in progress = `pending`, not started / awaiting user = `unpaid`, voided/disabled = `cancelled`, rolled back / warning = `reversed`. Pick by meaning, not colour.
- **Pagination** → `.ttui-pagination > .ttui-page-btn[data-page]`, `.is-active`, disable (don't remove) prev/next.
- **No results** → `.ttui-empty-state` (dashicon + h2 + p + outline "Clear filters" button). `dashicons-search` for filter misses, `dashicons-info` for first run.
- **Forms** → `.ttui-form-row > .ttui-form-label[for] + .ttui-form-control(input + .ttui-form-hint)`. Inputs: `.ttui-input` (+`--xs/sm/md/lg`), `.ttui-textarea`, `.ttui-select-native`. Errors: `.is-invalid` + `.ttui-form-hint--error`. Wide editors: `--stacked`. Save button in `.ttui-settings-card-footer`.
- **`.ttui-field` vs `.ttui-input`**: filter bar → field (44px); form row → input (40px). Never mix.

## Step 4 — Design rules

1. **Library first.** If a primitive exists, use it. If it's missing, propose adding it to the library (separate PR) — don't fork it in the consumer.
2. **Theme with tokens only.** Override `--ttui-accent`, `--ttui-pageheader-brand-bg`, `--ttui-radius`, etc. on `.my-plugin-page.ttui-scope`. No `!important` colour overrides, no token edits outside `.ttui-scope`.
3. **Consumer CSS = plugin-specific only**: column widths, per-cell content (thumbnails, inline-edit pencils), drawer body padding. Use the dual-class pattern (`class="ttui-table my-plugin-table"`) to hang these rules.
4. **Keep JS hook classes** alongside library classes (`class="ttui-btn-icon my-mark-paid-btn"`).
5. **One level of emphasis**: one primary CTA per region, outline for the rest, icon buttons in rows.
6. **Accessibility**: `aria-label` on icon buttons, `aria-expanded` on toggles, `aria-live="polite"` on loaders/counts, `label[for]` matches input `id`, `role=dialog aria-modal` on modal/drawer panels.
7. **Copy**: sentence case labels, counts in parentheses on views, "Showing X–Y of Z …" in card header, empty state tells the user what to change.

## Step 5 — JS responsibilities

Library handles automatically: kebab menus, columns popover open/close, modal + drawer close (`data-ttui-modal-close` / `data-ttui-drawer-close`, Esc, scroll lock on close), floating table scrollbar, custom table checkboxes.

Consumer handles: views/pagination/sort clicks, filter AJAX, searchable select + date range behaviour, settings tab switching, bulk-bar enable/count, opening modals (`hidden=false; style.display='block'; TTUI.refreshModalLock()`) and drawers (`hidden=false; TTUI.refreshDrawerLock()`), focus restore.

After any AJAX `innerHTML` swap containing `.ttui-table-scroll`:
```js
if (window.TTUI && typeof TTUI.scan === 'function') TTUI.scan(section);
```
Use delegated listeners on a stable ancestor so swapped markup keeps working.

## Step 6 — Migrating an existing page

Follow AGENTS.md §6: (1) enqueue + add `ttui-scope` → zero visual change; (2) migrate one family per commit in order badges → buttons → pagination → empty state → table → card → filter bar → page header, deleting the old CSS and leaving a one-line pointer comment; (3) update JS selectors + add `TTUI.scan`; (4) bump plugin version. Use the class-mapping table in §6.6.

## Deliverable format

When asked to design a page, return:
1. Archetype chosen + one line why.
2. The PHP view file (full markup, escaped with `esc_html`/`esc_attr`/`esc_url`, translatable strings).
3. The enqueue snippet if not already present.
4. Consumer CSS — only plugin-specific rules (often empty or a few column widths).
5. Consumer JS for the behaviours the library doesn't own.
6. If something needed isn't in the library: flag it as a proposed library addition rather than inventing local CSS.

## Pre-flight checklist (run before calling it done)

- [ ] `TTUI::enqueue()` gated by `class_exists`, only on own hooks; own assets depend on TTUI handles
- [ ] Wrap has `ttui-scope`; every component is inside it
- [ ] `--in-wp-wrap` header → scoped `overflow-x: clip` added
- [ ] Wide tables wrapped in `.ttui-table-scroll`; sticky classes on th + all tds
- [ ] Compound classes present: `ttui-bulk-op ttui-field`, `ttui-searchselect-toggle ttui-field`, `ttui-daterange-toggle ttui-field`, `ttui-badge ttui-badge-*`
- [ ] Menus/popovers are immediate siblings of their toggles; no `overflow:hidden` on `.ttui-card` or table ancestors
- [ ] Close triggers carry `data-ttui-modal-close` / `data-ttui-drawer-close`
- [ ] `TTUI.scan()` after AJAX swaps
- [ ] Plugin notices use `.ttui-notice` after `wp-header-end`
- [ ] No duplicated library CSS left in the consumer; no WP `.button-primary` / `.regular-text` mixed into TTUI chrome
- [ ] Plugin still loads (unstyled, no fatals) with the library deactivated
