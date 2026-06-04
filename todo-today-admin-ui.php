<?php
/**
 * Plugin Name:       Todo.today Admin UI
 * Plugin URI:        https://github.com/gaurav-zorem/todo-today-admin-ui
 * Description:       Shared admin design library (CSS + vanilla JS) for Todo.today plugins. Provides a Bootstrap-style component set under the .ttui-scope wrapper so consumer plugins can ship identical-looking filter bars, data tables, bulk actions, modals, and other primitives without duplicating styles.
 * Version:           0.10.7
 * Requires at least: 5.8
 * Requires PHP:      7.4
 * Author:            Todo.today
 * Author URI:        https://github.com/gaurav-zorem
 * License:           GPL v2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       todo-today-admin-ui
 *
 * @package Todo_Today_Admin_UI
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'TTUI_VERSION', '0.10.7' );
define( 'TTUI_FILE', __FILE__ );
define( 'TTUI_DIR', plugin_dir_path( __FILE__ ) );
define( 'TTUI_URL', plugin_dir_url( __FILE__ ) );

require_once TTUI_DIR . 'includes/class-ttui.php';

// Register handles early so consumer plugins can enqueue them in their own
// admin_enqueue_scripts callbacks. Priority 5 keeps us ahead of typical
// consumer registrations at default priority 10.
add_action( 'admin_enqueue_scripts', array( 'TTUI', 'register_assets' ), 5 );
