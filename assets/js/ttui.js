/* ttui.js — vanilla-JS core for the Todo.today Admin UI library.
 *
 * Bootstrap-style auto-init: scans the DOM on DOMContentLoaded for
 * data-ttui-* attributes and instantiates the matching component. Future
 * components register themselves via TTUI.register(name, initFn).
 *
 * Phase 0 ships only the registry + bootstrap; component files will be
 * concatenated into this file (or loaded separately) as they are extracted
 * from consumer plugins.
 *
 * Consumer plugins should NOT depend on internal helper shapes — only on
 * the documented data-ttui-* contract.
 */
(function (window, document) {
	'use strict';

	if (window.TTUI) {
		return;
	}

	var components = {};
	var ready = false;
	var pendingScans = [];

	/**
	 * Register a component initializer.
	 *
	 * @param {string}   name    Unique component name (matches data-ttui-<name>).
	 * @param {Function} initFn  Receives (element, options) for each match.
	 */
	function register(name, initFn) {
		if (typeof initFn !== 'function') {
			return;
		}
		components[name] = initFn;
		if (ready) {
			scan(document, name);
		}
	}

	/**
	 * Walk a root element and instantiate any data-ttui-* component found.
	 * Limit to a single component name by passing the second argument.
	 *
	 * Idempotent — each element gets a ttuiInitialized:<name> flag so a
	 * second scan of the same root doesn't double-instantiate.
	 *
	 * @param {Element|Document} root
	 * @param {string} [only]
	 */
	function scan(root, only) {
		var names = only ? [only] : Object.keys(components);
		for (var i = 0; i < names.length; i++) {
			var name = names[i];
			var initFn = components[name];
			if (!initFn) {
				continue;
			}
			var selector = '[data-ttui-' + name + ']';
			var nodes = root.querySelectorAll(selector);
			for (var j = 0; j < nodes.length; j++) {
				var el = nodes[j];
				var flag = '_ttuiInit_' + name;
				if (el[flag]) {
					continue;
				}
				el[flag] = true;
				try {
					initFn(el);
				} catch (e) {
					if (window.console && console.error) {
						console.error('[TTUI] component "' + name + '" failed:', e);
					}
				}
			}
		}
	}

	function onReady() {
		ready = true;
		scan(document);
		while (pendingScans.length) {
			scan(pendingScans.shift());
		}
		installActionsMenuGlobalHandlers();
		installColumnsGlobalHandlers();
		installTableScrollProxy();
		installModalGlobalHandlers();
		installDrawerGlobalHandlers();
	}

	/* ------------------------------------------------------------------
	 * Actions-menu (kebab dropdown) — globally-delegated handler.
	 *
	 * The CSS classes themselves are the contract — there is no per-
	 * element init, so AJAX-inserted markup works for free. One document
	 * click handler handles:
	 *   - click on .ttui-actions-toggle → toggle the sibling .ttui-actions-menu
	 *   - click anywhere else → close every open menu
	 *
	 * A separate keydown handler closes the active menu on Escape.
	 * ------------------------------------------------------------------ */

	function closeAllActionsMenus(except) {
		var menus = document.querySelectorAll('.ttui-actions-menu');
		for (var i = 0; i < menus.length; i++) {
			if (menus[i] !== except) {
				menus[i].hidden = true;
			}
		}
		// Sync aria-expanded on every toggle.
		var toggles = document.querySelectorAll('.ttui-actions-toggle');
		for (var j = 0; j < toggles.length; j++) {
			var menu = toggles[j].parentNode &&
				toggles[j].parentNode.querySelector('.ttui-actions-menu');
			if (menu && menu !== except) {
				toggles[j].setAttribute('aria-expanded', 'false');
			}
		}
	}

	function installActionsMenuGlobalHandlers() {
		document.addEventListener('click', function (event) {
			var toggle = event.target.closest('.ttui-actions-toggle');
			if (toggle) {
				var menu = toggle.parentNode &&
					toggle.parentNode.querySelector('.ttui-actions-menu');
				if (!menu) {
					return;
				}
				var willOpen = menu.hidden;
				closeAllActionsMenus(willOpen ? menu : null);
				menu.hidden = !willOpen;
				toggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
				event.stopPropagation();
				return;
			}

			// Click inside a menu = let the item handler run, but close
			// the menu after. The item's own click handler fires first
			// because event.target.closest('.ttui-actions-menu') matches
			// after the inner button/link's bound handler has executed.
			var insideMenu = event.target.closest('.ttui-actions-menu');
			if (insideMenu) {
				// Close on click of any item — but not on clicks against the
				// menu padding/background itself.
				var item = event.target.closest('a, button');
				if (item && insideMenu.contains(item)) {
					closeAllActionsMenus();
				}
				return;
			}

			// Click outside any toggle or menu = close all.
			closeAllActionsMenus();
		});

		document.addEventListener('keydown', function (event) {
			if (event.key === 'Escape') {
				closeAllActionsMenus();
			}
		});
	}

	/* ------------------------------------------------------------------
	 * Columns popover — Screen-Options-style show/hide column toggles.
	 *
	 * The CSS classes are the contract: no per-element init, AJAX-
	 * inserted markup works for free. One document click handler:
	 *   - click on .ttui-columns-toggle → toggle sibling .ttui-columns-popover
	 *   - click inside the popover → leave it open (consumer's switch flip)
	 *   - click anywhere else → close every open popover
	 *
	 * Each switch flip dispatches a `ttui:columns-change` CustomEvent on
	 * the parent .ttui-columns element with `{key, visible}` in the
	 * detail. The consumer listens for that event and owns the actual
	 * column-hiding mechanism (CSS rule on the table, persist to
	 * user_meta, AJAX call, etc).
	 *
	 * Escape closes the active popover.
	 * ------------------------------------------------------------------ */

	function closeAllColumnsPopovers(except) {
		var popovers = document.querySelectorAll('.ttui-columns-popover');
		for (var i = 0; i < popovers.length; i++) {
			if (popovers[i] !== except) {
				popovers[i].hidden = true;
			}
		}
		var toggles = document.querySelectorAll('.ttui-columns-toggle');
		for (var j = 0; j < toggles.length; j++) {
			var popover = toggles[j].parentNode &&
				toggles[j].parentNode.querySelector('.ttui-columns-popover');
			if (popover && popover !== except) {
				toggles[j].setAttribute('aria-expanded', 'false');
			}
		}
	}

	function installColumnsGlobalHandlers() {
		document.addEventListener('click', function (event) {
			var toggle = event.target.closest('.ttui-columns-toggle');
			if (toggle) {
				var popover = toggle.parentNode &&
					toggle.parentNode.querySelector('.ttui-columns-popover');
				if (!popover) {
					return;
				}
				var willOpen = popover.hidden;
				closeAllColumnsPopovers(willOpen ? popover : null);
				popover.hidden = !willOpen;
				toggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
				event.stopPropagation();
				return;
			}

			// Click inside an open popover → leave it open. The inner
			// `change` handler picks up the switch flip via a separate
			// listener below.
			var insidePopover = event.target.closest('.ttui-columns-popover');
			if (insidePopover) {
				return;
			}

			// Click outside any toggle or popover → close all.
			closeAllColumnsPopovers();
		});

		document.addEventListener('change', function (event) {
			var input = event.target;
			if (!input || !input.classList || !input.classList.contains('ttui-toggle-input')) {
				return;
			}
			var root = input.closest('.ttui-columns');
			if (!root) {
				return;
			}
			var key = input.getAttribute('data-col-key');
			if (!key) {
				return;
			}
			root.dispatchEvent(new CustomEvent('ttui:columns-change', {
				detail: { key: key, visible: !!input.checked },
				bubbles: true,
			}));
		});

		document.addEventListener('keydown', function (event) {
			if (event.key === 'Escape') {
				closeAllColumnsPopovers();
			}
		});
	}

	/* ------------------------------------------------------------------
	 * Floating proxy scrollbar for .ttui-table-scroll.
	 *
	 * One shared proxy element fixed to the viewport bottom. On every
	 * scroll / resize, we pick the first .ttui-table-scroll that:
	 *   - is partially visible in the viewport
	 *   - has horizontal overflow (scrollWidth > clientWidth)
	 *   - has its bottom edge below the viewport bottom (so the native
	 *     scrollbar isn't already on screen)
	 * and align the proxy to that element. Scroll position is synced
	 * bidirectionally so dragging the proxy scrolls the table and
	 * vice-versa.
	 *
	 * Works automatically for any markup using the .ttui-table-scroll
	 * class. Survives AJAX swaps because we re-query the DOM on every
	 * update tick — removed elements drop out, new ones appear.
	 * ------------------------------------------------------------------ */

	var tableProxy = null;
	var tableProxyInner = null;
	var tableProxyActive = null;
	var tableProxyRaf = 0;

	function installTableScrollProxy() {
		// Single shared proxy, lazily created on first paint.
		tableProxy = document.createElement('div');
		tableProxy.className = 'ttui-table-scroll-proxy';
		tableProxyInner = document.createElement('div');
		tableProxyInner.className = 'ttui-table-scroll-proxy-inner';
		tableProxy.appendChild(tableProxyInner);
		document.body.appendChild(tableProxy);

		// proxy → source sync. Guarded so the reverse sync below doesn't
		// re-trigger us in a loop.
		var syncing = false;
		tableProxy.addEventListener('scroll', function () {
			if (syncing || !tableProxyActive) {
				return;
			}
			syncing = true;
			tableProxyActive.scrollLeft = tableProxy.scrollLeft;
			// Release the lock on the next frame so the source scroll
			// event has run.
			requestAnimationFrame(function () {
				syncing = false;
			});
		});

		// source → proxy sync. Listened in capture phase so we catch
		// scroll events on any .ttui-table-scroll without per-element
		// listeners. Filtered to only the currently active element.
		document.addEventListener('scroll', function (event) {
			var t = event.target;
			if (!t || !t.classList || !t.classList.contains('ttui-table-scroll')) {
				return;
			}
			if (syncing || t !== tableProxyActive) {
				return;
			}
			syncing = true;
			tableProxy.scrollLeft = t.scrollLeft;
			requestAnimationFrame(function () {
				syncing = false;
			});
		}, true);

		// Viewport changes — recompute which table is active.
		window.addEventListener('scroll', scheduleTableProxyUpdate, { passive: true });
		window.addEventListener('resize', scheduleTableProxyUpdate);

		// Initial paint.
		scheduleTableProxyUpdate();
	}

	function scheduleTableProxyUpdate() {
		if (tableProxyRaf) {
			return;
		}
		tableProxyRaf = requestAnimationFrame(function () {
			tableProxyRaf = 0;
			updateTableProxy();
		});
	}

	function updateTableProxy() {
		if (!tableProxy) {
			return;
		}

		var viewportH = window.innerHeight;
		var candidates = document.querySelectorAll('.ttui-table-scroll');
		var picked = null;
		var pickedRect = null;

		for (var i = 0; i < candidates.length; i++) {
			var el = candidates[i];
			if (el.scrollWidth <= el.clientWidth) {
				continue; // no horizontal overflow
			}
			var rect = el.getBoundingClientRect();
			if (rect.bottom <= 0 || rect.top >= viewportH) {
				continue; // entirely off screen
			}
			if (rect.bottom <= viewportH) {
				continue; // native scrollbar already visible at element's bottom
			}
			picked = el;
			pickedRect = rect;
			break;
		}

		if (!picked) {
			tableProxy.classList.remove('is-visible');
			tableProxyActive = null;
			return;
		}

		tableProxyActive = picked;
		tableProxy.style.left = pickedRect.left + 'px';
		tableProxy.style.width = pickedRect.width + 'px';
		tableProxyInner.style.width = picked.scrollWidth + 'px';
		// Re-sync scrollLeft in case the active element changed.
		if (tableProxy.scrollLeft !== picked.scrollLeft) {
			tableProxy.scrollLeft = picked.scrollLeft;
		}
		tableProxy.classList.add('is-visible');
	}

	/* ------------------------------------------------------------------
	 * Modal — backdrop click / close button / Esc handling + body lock.
	 *
	 * Consumer markup pattern:
	 *
	 *   <div class="ttui-modal" id="my-modal" hidden>
	 *     <div class="ttui-modal-backdrop" data-ttui-modal-close></div>
	 *     <div class="ttui-modal-content">
	 *       …
	 *       <button data-ttui-modal-close>Close</button>
	 *     </div>
	 *   </div>
	 *
	 * Behaviour:
	 *   - Any click on an element marked data-ttui-modal-close (or a
	 *     descendant of one) inside a .ttui-modal closes that modal.
	 *   - Esc closes the topmost open modal (last in DOM order).
	 *   - While at least one .ttui-modal is open and not [hidden],
	 *     <body> carries .ttui-modal-open so the page beneath stops
	 *     scrolling.
	 *
	 * Consumer is responsible for OPENING (removing the [hidden]
	 * attribute) and for restoring focus to the element that triggered
	 * the open. The library handles the rest.
	 * ------------------------------------------------------------------ */

	function installModalGlobalHandlers() {
		document.addEventListener('click', function (event) {
			var closer = event.target.closest('[data-ttui-modal-close]');
			if (!closer) {
				return;
			}
			var modal = closer.closest('.ttui-modal');
			if (!modal) {
				return;
			}
			closeModal(modal);
		});

		document.addEventListener('keydown', function (event) {
			if (event.key !== 'Escape') {
				return;
			}
			var openModals = getOpenModals();
			if (!openModals.length) {
				return;
			}
			// Close the topmost (last in DOM order — typical stacking).
			closeModal(openModals[openModals.length - 1]);
		});
	}

	function getOpenModals() {
		var all = document.querySelectorAll('.ttui-modal');
		var open = [];
		for (var i = 0; i < all.length; i++) {
			if (!all[i].hidden && all[i].style.display !== 'none') {
				open.push(all[i]);
			}
		}
		return open;
	}

	function closeModal(modal) {
		modal.hidden = true;
		modal.style.display = 'none';
		syncBodyModalLock();
	}

	function syncBodyModalLock() {
		if (getOpenModals().length) {
			document.body.classList.add('ttui-modal-open');
		} else {
			document.body.classList.remove('ttui-modal-open');
		}
	}

	// Re-sync body lock after any external open: provide a public helper.
	function refreshModalLock() {
		syncBodyModalLock();
	}

	/* ------------------------------------------------------------------
	 * Drawer (right-anchored side panel).
	 *
	 * Markup contract — see assets/css/components/drawer.css for the full
	 * markup example. Same close-trigger pattern as the modal:
	 *
	 *   <div class="ttui-drawer" id="my-drawer" hidden>
	 *     <div class="ttui-drawer-backdrop" data-ttui-drawer-close></div>
	 *     <aside class="ttui-drawer-panel">
	 *       <header class="ttui-drawer-head">
	 *         <button data-ttui-drawer-close>…</button>
	 *         <h2 class="ttui-drawer-title">…</h2>
	 *         <div class="ttui-drawer-actions">…</div>
	 *       </header>
	 *       <div class="ttui-drawer-body">…consumer content…</div>
	 *     </aside>
	 *   </div>
	 *
	 * Behaviour:
	 *   - Click on [data-ttui-drawer-close] (or descendant) inside a
	 *     .ttui-drawer closes that drawer.
	 *   - Esc closes the topmost open drawer.
	 *   - body.ttui-drawer-open while at least one drawer is open, so
	 *     the page beneath stops scrolling.
	 * ------------------------------------------------------------------ */

	function installDrawerGlobalHandlers() {
		document.addEventListener('click', function (event) {
			var closer = event.target.closest('[data-ttui-drawer-close]');
			if (!closer) {
				return;
			}
			var drawer = closer.closest('.ttui-drawer');
			if (!drawer) {
				return;
			}
			closeDrawer(drawer);
		});

		document.addEventListener('keydown', function (event) {
			if (event.key !== 'Escape') {
				return;
			}
			var openDrawers = getOpenDrawers();
			if (!openDrawers.length) {
				return;
			}
			closeDrawer(openDrawers[openDrawers.length - 1]);
		});
	}

	function getOpenDrawers() {
		var all = document.querySelectorAll('.ttui-drawer');
		var open = [];
		for (var i = 0; i < all.length; i++) {
			if (!all[i].hidden && all[i].style.display !== 'none') {
				open.push(all[i]);
			}
		}
		return open;
	}

	function closeDrawer(drawer) {
		drawer.hidden = true;
		drawer.style.display = 'none';
		drawer.setAttribute('aria-hidden', 'true');
		syncBodyDrawerLock();
	}

	function syncBodyDrawerLock() {
		if (getOpenDrawers().length) {
			document.body.classList.add('ttui-drawer-open');
		} else {
			document.body.classList.remove('ttui-drawer-open');
		}
	}

	function refreshDrawerLock() {
		syncBodyDrawerLock();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', onReady);
	} else {
		// Defer to next tick so consumer scripts that registered components
		// inline have a chance to enqueue before the initial scan runs.
		setTimeout(onReady, 0);
	}

	window.TTUI = {
		version: '0.10.7',
		register: register,

		/**
		 * Public re-scan entry point. Use after AJAX swaps to wire up any
		 * newly inserted [data-ttui-*] elements.
		 *
		 * @param {Element|Document} [root=document]
		 */
		scan: function (root) {
			root = root || document;
			if (!ready) {
				pendingScans.push(root);
				return;
			}
			scan(root);
			// AJAX swaps replace .ttui-table-scroll elements wholesale,
			// so the proxy needs to re-pick its active target after the
			// new markup has settled.
			scheduleTableProxyUpdate();
		},

		/**
		 * Sync the body.ttui-modal-open scroll-lock class against the
		 * current set of open .ttui-modal elements. Call after opening
		 * a modal programmatically.
		 */
		refreshModalLock: function () {
			refreshModalLock();
		},

		/**
		 * Same as refreshModalLock but for .ttui-drawer elements. Call
		 * after toggling drawer.hidden so body.ttui-drawer-open syncs.
		 */
		refreshDrawerLock: function () {
			refreshDrawerLock();
		},

		/**
		 * Toggle the visible state of a .ttui-filter-loading element and
		 * (optionally) dim a target section while an AJAX request is in
		 * flight. Pair with `data-ttui-loading-target="<selector>"` on
		 * the loader element to wire up the dim — the library adds
		 * `.ttui-is-loading` to every matching node when on=true and
		 * removes it on off.
		 *
		 * @param {Element|string} loader  The loader element (or CSS selector for it).
		 * @param {boolean}        on      true = show + dim target; false = hide + restore.
		 */
		setLoading: function (loader, on) {
			if (typeof loader === 'string') {
				loader = document.querySelector(loader);
			}
			if (!loader) {
				return;
			}
			loader.hidden = !on;
			var sel = loader.getAttribute('data-ttui-loading-target');
			if (sel) {
				var targets = document.querySelectorAll(sel);
				for (var i = 0; i < targets.length; i++) {
					targets[i].classList.toggle('ttui-is-loading', !!on);
				}
			}
		},
	};
})(window, document);
