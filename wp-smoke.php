<?php
/**
 * Run with the plugin active, e.g. wp eval-file wp-smoke.php.
 * Temporary filters only. Does not change saved options, pages or products.
 */
defined( 'ABSPATH' ) || exit;
$verify_banner = static function ( $ok, $label ) {
    if ( ! $ok ) {
        throw new RuntimeException( 'OCA Banner test failed: ' . $label );
    }
    echo 'PASS ' . $label . PHP_EOL;
};
$fake_mode = static fn() => [ 'profile' => 'auto' ];
$fake_active = static fn() => 'footwear';
add_filter( 'pre_option_oca_banner_options', $fake_mode );
add_filter( 'pre_option_oca_universal_active', $fake_active );
$verify_banner( shortcode_exists( 'oca_banner' ), 'shortcode registered' );
$verify_banner( str_contains( do_shortcode( '[oca_banner]' ), 'data-oca-banner="footwear"' ), 'OCA active profile' );
foreach ( array_keys( \OCA\UniversalBanner\PROFILES ) as $id ) {
    $out = do_shortcode( '[oca_banner profile="' . $id . '"]' );
    $verify_banner( str_contains( $out, 'data-oca-banner="' . $id . '"' ) && str_contains( $out, '<canvas' ), $id );
}
$verify_banner( '' === do_shortcode( '[oca_banner profile="bad"]' ), 'invalid profile' );
$verify_banner( wp_script_is( 'oca-banner-front', 'enqueued' ), 'front-end adapter enqueued' );
foreach ( [ 'javascript:alert(1)', '//foo.example', '/\\foo.example', 'https://name:secret@example.org', 'data:image/svg+xml,<svg>' ] as $bad ) {
    $verify_banner( '' === \OCA\UniversalBanner\safe_link( $bad ), 'reject malformed link' );
}
$verify_banner( '/shop/' === \OCA\UniversalBanner\safe_link( '/shop/' ), 'local URL' );
$verify_banner( 'https://example.org/' === \OCA\UniversalBanner\safe_link( 'https://example.org/' ), 'HTTPS URL' );
$project = [
    'version' => 1, 'profile' => 'custom', 'width' => 1600, 'height' => 600,
    'layers' => [ [ 'type' => 'text', 'text' => '</script><img src=x>' ] ],
];
$clean = \OCA\UniversalBanner\parse_project( wp_json_encode( $project ) );
$verify_banner( isset( $clean['layers'][0]['text'] ), 'project schema' );
$fake_project = static fn() => $clean;
add_filter( 'pre_option_oca_banner_project', $fake_project );
$out = do_shortcode( '[oca_banner profile="custom"]' );
$verify_banner( str_contains( $out, 'data-oca-project' ) && ! str_contains( $out, '<img' ), 'inert user text' );
$project['layers'] = [ [ 'type' => 'image', 'src' => 'https://example.org/1.png' ] ];
$verify_banner( null === \OCA\UniversalBanner\parse_project( wp_json_encode( $project ) ), 'reject remote image' );
$project['layers'] = array_fill( 0, 25, [ 'type' => 'shape' ] );
$verify_banner( null === \OCA\UniversalBanner\parse_project( wp_json_encode( $project ) ), '24 layer limit' );
$project['layers'] = [ [ 'type' => 'text', '__proto__' => 'unsafe' ] ];
$verify_banner( null === \OCA\UniversalBanner\parse_project( wp_json_encode( $project ) ), 'reject reserved keys' );
remove_filter( 'pre_option_oca_banner_options', $fake_mode );
remove_filter( 'pre_option_oca_universal_active', $fake_active );
remove_filter( 'pre_option_oca_banner_project', $fake_project );
