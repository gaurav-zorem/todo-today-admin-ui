<?php
/**
 * Public facade for consumer plugins.
 *
 * Usage in a consumer plugin's admin_enqueue_scripts callback:
 *
 *     if ( class_exists( 'TTUI' ) ) {
 *         TTUI::enqueue();   // styles + JS
 *     }
 *
 * Or selectively:
 *
 *     TTUI::enqueue_style();
 *     TTUI::enqueue_script();
 *
 * The library does NOT auto-enqueue anywhere. Consumers opt in on their own
 * admin pages.
 *
 * @package Todo_Today_Admin_UI
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class TTUI {

	const STYLE_HANDLE  = 'ttui-css';
	const SCRIPT_HANDLE = 'ttui-js';
	const FONTS_HANDLE  = 'ttui-fonts';
	const ICONS_HANDLE  = 'ttui-material-symbols';

	/**
	 * Registers (but does not enqueue) all library handles.
	 *
	 * Hooked at admin_enqueue_scripts priority 5 by the plugin bootstrap.
	 */
	public static function register_assets() {
		// Webfonts the design tokens assume. --ttui-font leads with 'Inter',
		// and the page-header / brand-mark components render Material Symbols
		// glyphs. The library OWNS loading these so every consumer is
		// consistent — without them, Inter falls back to the system font
		// (Segoe UI on Windows) and the header looks different per machine.
		// `null` version: these are Google Fonts URLs with their own query
		// string; WP's ?ver= would corrupt them.
		wp_register_style(
			self::FONTS_HANDLE,
			'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap',
			array(),
			null
		);

		wp_register_style(
			self::ICONS_HANDLE,
			'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0',
			array(),
			null
		);

		wp_register_style(
			self::STYLE_HANDLE,
			TTUI_URL . 'assets/css/ttui.css',
			array( self::FONTS_HANDLE, self::ICONS_HANDLE ),
			TTUI_VERSION
		);

		wp_register_script(
			self::SCRIPT_HANDLE,
			TTUI_URL . 'assets/js/ttui.js',
			array(),
			TTUI_VERSION,
			true
		);
	}

	/**
	 * Enqueues both CSS and JS. Convenience for the common case.
	 */
	public static function enqueue() {
		self::enqueue_style();
		self::enqueue_script();
	}

	public static function enqueue_style() {
		wp_enqueue_style( self::STYLE_HANDLE );
		self::mark_body_as_ttui_page();
	}

	public static function enqueue_script() {
		wp_enqueue_script( self::SCRIPT_HANDLE );
	}

	/**
	 * Adds `ttui-page` to `<body class="…">` on the current admin page.
	 * The admin-notice component (and any future component that needs
	 * body-level scoping) keys off this class. Idempotent — multiple
	 * calls in one request only register the filter once.
	 *
	 * Timing: `admin_enqueue_scripts` fires before `admin_body_class` is
	 * evaluated in admin-header.php, so the filter applies this request.
	 *
	 * Scoped here (inside enqueue_style) instead of in register_assets so
	 * unrelated admin pages — that load the library through a stray
	 * dependency but never call enqueue() — don't pick up the class.
	 */
	private static function mark_body_as_ttui_page() {
		static $added = false;
		if ( $added ) {
			return;
		}
		add_filter( 'admin_body_class', function ( $classes ) {
			$existing = is_string( $classes ) ? $classes : '';
			if ( false !== strpos( ' ' . $existing . ' ', ' ttui-page ' ) ) {
				return $existing;
			}
			return trim( $existing . ' ttui-page' );
		} );
		$added = true;
	}

	/**
	 * Returns the library version. Useful for consumer dependency checks.
	 *
	 * @return string
	 */
	public static function version() {
		return TTUI_VERSION;
	}

	/**
	 * Bail-with-notice helper for consumer plugins. Returns true if the
	 * required library version is present, false (and queues an admin
	 * notice) otherwise. Consumers can use this in their plugins_loaded
	 * callback to disable cleanly when the library is missing.
	 *
	 *     if ( ! class_exists( 'TTUI' ) || ! TTUI::is_at_least( '0.1.0' ) ) {
	 *         return;
	 *     }
	 *
	 * @param string $min_version Minimum acceptable TTUI version (semver).
	 * @return bool
	 */
	public static function is_at_least( $min_version ) {
		return version_compare( TTUI_VERSION, $min_version, '>=' );
	}
}
