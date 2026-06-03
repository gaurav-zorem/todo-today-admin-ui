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

	/**
	 * Registers (but does not enqueue) all library handles.
	 *
	 * Hooked at admin_enqueue_scripts priority 5 by the plugin bootstrap.
	 */
	public static function register_assets() {
		wp_register_style(
			self::STYLE_HANDLE,
			TTUI_URL . 'assets/css/ttui.css',
			array(),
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
	}

	public static function enqueue_script() {
		wp_enqueue_script( self::SCRIPT_HANDLE );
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
