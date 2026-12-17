<?php
/**
 * Plugin Name: Universal Store Engine Banner
 * Description: OCA Banner Studio, 18 animowanych banerów branżowych i własne projekty Canvas dla WordPressa, WooCommerce oraz OCA Store Engine.
 * Version: 1.0.0
 * Author: Organic Chemistry Alpha
 * Requires at least: 6.3
 * Requires PHP: 8.0
 * License: GPL-2.0-or-later
 */
namespace OCA\UniversalBanner;
defined( 'ABSPATH' ) || exit;

const VERSION = '1.0.0';
const OPTION  = 'oca_banner_options';
const PROJECT = 'oca_banner_project';
const SLUG    = 'oca-banner';
const MAX_BYTES = 1500000;

// Keys match OCA Store Engine's profile manifests, in the order of its installer list.
const PROFILES = [
    'luxury-fashion'          => 'Moda luksusowa',
    'beauty-cosmetics'        => 'Kosmetyki i perfumy',
    'home-interior'           => 'Dom i wnętrza',
    'electronics-technology'  => 'Elektronika i technologia',
    'sport-fitness'           => 'Sport i fitness',
    'automotive'              => 'Motoryzacja',
    'pet-shop'                => 'Sklep zoologiczny',
    'digital-products'        => 'Produkty cyfrowe',
    'apparel-accessories'     => 'Odzież i akcesoria',
    'footwear'                => 'Obuwie',
    'pharmacy'                => 'Produkty farmaceutyczne',
    'books-music-film'        => 'Książki, płyty i filmy',
    'av-appliances'           => 'RTV i AGD',
    'sportswear'              => 'Odzież sportowa',
    'groceries'               => 'Żywność',
    'smartphones-accessories' => 'Smartfony i akcesoria',
    'jewellery'               => 'Biżuteria',
    'kids-essentials'         => 'Artykuły dziecięce',
    'oca'                     => 'Organic Chemistry Alpha • atom',
];

function settings(): array {
    $value = get_option( OPTION, [] );
    return ( is_array( $value ) ? $value : [] ) + [ 'profile' => 'auto', 'store' => false, 'shop' => false, 'link' => '' ];
}

function active_profile(): string {
    $id = get_option( 'oca_universal_active', '' );
    return is_string( $id ) && isset( PROFILES[ $id ] ) ? $id : 'luxury-fashion';
}

function safe_link( $value ): string {
    if ( ! is_string( $value ) || strlen( $value ) > 2048 ) {
        return '';
    }
    $value = trim( $value );
    if ( '' === $value || str_contains( $value, '\\' ) || preg_match( '/[\x00-\x20\x7f]/', $value ) ) {
        return '';
    }
    if ( str_starts_with( $value, '/' ) && ! str_starts_with( $value, '//' ) ) {
        return esc_url_raw( $value, [ 'https' ] );
    }
    $parts = wp_parse_url( $value );
    if ( empty( $parts['host'] ) || 'https' !== strtolower( $parts['scheme'] ?? '' ) || isset( $parts['user'] ) || isset( $parts['pass'] ) ) {
        return '';
    }
    return esc_url_raw( $value, [ 'https' ] );
}

function valid_image( $src ): bool {
    if ( ! is_string( $src ) || ! preg_match( '~^data:image/(png|jpeg|webp);base64,~', $src, $prefix ) ) {
        return false;
    }
    $bytes = base64_decode( substr( $src, strlen( $prefix[0] ) ), true );
    if ( ! $bytes || ! function_exists( 'getimagesizefromstring' ) ) {
        return false;
    }
    $dims = @getimagesizefromstring( $bytes );
    return $dims && $dims['mime'] === 'image/' . $prefix[1] && $dims[0] >= 1 && $dims[1] >= 1
        && $dims[0] <= 8192 && $dims[1] <= 8192 && $dims[0] * $dims[1] <= 16777216;
}

// Treat imported projects as inert data. No external images, markup, executable fields or arbitrary nesting.
function parse_project( string $raw ): ?array {
    if ( strlen( $raw ) > MAX_BYTES ) {
        return null;
    }
    $data = json_decode( $raw, true, 6 );
    if ( ! is_array( $data ) || 1 !== ( $data['version'] ?? 0 ) || ! is_array( $data['layers'] ?? null ) ||
        count( $data['layers'] ) > 24 || ! is_string( $data['profile'] ?? null ) ||
        ( 'custom' !== $data['profile'] && ! isset( PROFILES[ $data['profile'] ] ) ) ) {
        return null;
    }
    foreach ( [ 'width', 'height' ] as $dimension ) {
        if ( ! is_int( $data[ $dimension ] ?? null ) || $data[ $dimension ] < 1 || $data[ $dimension ] > 8192 ) {
            return null;
        }
    }
    foreach ( $data['layers'] as $i => $layer ) {
        if ( ! is_int( $i ) || ! is_array( $layer ) ||
            ! in_array( $layer['type'] ?? null, [ 'text', 'motif', 'shape', 'image', 'button' ], true ) ||
            ( 'image' === $layer['type'] && ! valid_image( $layer['src'] ?? '' ) ) ) {
            return null;
        }
    }
    $rows = $data['layers'];
    unset( $data['layers'] );
    foreach ( [ $data, ...array_values( $rows ) ] as $row ) {
        foreach ( $row as $key => $value ) {
            if ( ! is_string( $key ) || ! preg_match( '/^[a-zA-Z][a-zA-Z0-9_]{0,40}$/D', $key ) ||
                in_array( $key, [ 'prototype', 'constructor' ], true ) ||
                ( ! is_scalar( $value ) && null !== $value ) || ( is_float( $value ) && ! is_finite( $value ) ) ||
                ( 'src' === $key && ! empty( $value ) && 'image' !== ( $row['type'] ?? '' ) ) ||
                ( 'src' !== $key && is_string( $value ) && strlen( $value ) > 4096 ) ) {
                return null;
            }
        }
    }
    $data['layers'] = array_values( $rows );
    $data['link']   = safe_link( $data['link'] ?? '' );
    $data['alt']    = is_string( $data['alt'] ?? null ) ? sanitize_text_field( $data['alt'] ) : '';
    return $data;
}

function asset( string $file ): string {
    return plugins_url( $file, __FILE__ );
}

function render_banner( $attributes = [] ): string {
    $opt = settings();
    $id  = $attributes['profile'] ?? $opt['profile'];
    $id  = 'auto' === $id ? active_profile() : $id;
    $project = 'custom' === $id ? get_option( PROJECT, null ) : null;
    if ( ! is_string( $id ) || ( ! isset( PROFILES[ $id ] ) && ! is_array( $project ) ) ) {
        return '';
    }
    wp_enqueue_script( 'oca-banner-motifs', asset( 'assets/motifs.js' ), [], VERSION, true );
    wp_enqueue_script( 'oca-banner-engine', asset( 'assets/engine.js' ), [ 'oca-banner-motifs' ], VERSION, true );
    wp_enqueue_script( 'oca-banner-front', asset( 'assets/front.js' ), [ 'oca-banner-engine' ], VERSION, true );
    $link = safe_link( $opt['link'] ) ?: safe_link( $project['link'] ?? '' );
    $alt  = ( $project['alt'] ?? '' ) ?: ( PROFILES[ $id ] ?? 'Baner sklepu' );
    $w    = (int) ( $project['width'] ?? 1600 );
    $h    = (int) ( $project['height'] ?? 600 );
    ob_start();
    ?>
    <div data-oca-banner="<?php echo esc_attr( $id ); ?>" style="display:block;position:relative;width:100%;margin:0 auto;overflow:hidden">
        <?php if ( $project ) : ?>
        <script type="application/json" data-oca-project><?php echo wp_json_encode( $project, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES ); ?></script>
        <?php endif; ?>
        <?php if ( $link ) : ?><a href="<?php echo esc_url( $link, [ 'https' ] ); ?>" style="display:block"><?php endif; ?>
        <canvas role="img" width="<?php echo $w; ?>" height="<?php echo $h; ?>" aria-label="<?php echo esc_attr( $alt ); ?>" style="display:block;width:100%;max-width:100%;height:auto"></canvas>
        <span data-oca-fallback style="position:absolute;inset:0;display:grid;place-items:center;background:#100e0b;color:#ffdf9a"><?php echo esc_html( $alt ); ?></span>
        <?php if ( $link ) : ?></a><?php endif; ?>
        <button type="button" data-oca-pause hidden style="position:absolute;top:5px;left:5px;min-width:36px;min-height:36px;padding:4px;line-height:1;font-size:15px;cursor:pointer;background:#0b0b0bd9;color:#fff4d5;border:1px solid #fff6;border-radius:20px">Ⅱ</button>
    </div>
    <?php
    return (string) ob_get_clean();
}

add_shortcode( 'oca_banner', __NAMESPACE__ . '\\render_banner' );

// Only automatic placements deduplicate. Multiple deliberate shortcodes remain independent.
function automatic( string $location ): string {
    static $placed = false;
    if ( $placed || is_admin() || is_feed() || empty( settings()[ $location ] ) ) {
        return '';
    }
    if ( 'shop' === $location && ( ! function_exists( 'is_shop' ) || ! is_shop() ) ) {
        return '';
    }
    $placed = true;
    return render_banner();
}

add_filter( 'do_shortcode_tag', static function ( $output, $tag ) {
    return 'oca_storefront' === $tag && str_contains( $output, 'oca-store' ) ? automatic( 'store' ) . $output : $output;
}, 10, 2 );

function shop_banner(): void {
    echo automatic( 'shop' );
}
add_action( 'woocommerce_before_shop_loop', __NAMESPACE__ . '\\shop_banner', 5 );
add_action( 'woocommerce_no_products_found', __NAMESPACE__ . '\\shop_banner', 5 );
add_filter( 'render_block_woocommerce/product-collection', static function ( $html, $block ) {
    if ( ! empty( $block['attrs']['query']['inherit'] ) ) {
        return automatic( 'shop' ) . $html;
    }
    return $html;
}, 10, 2 );

function post_string( string $key ): string {
    return is_string( $_POST[ $key ] ?? null ) ? wp_unslash( $_POST[ $key ] ) : '';
}

add_action( 'admin_post_oca_banner_settings', static function () {
    if ( ! current_user_can( 'manage_options' ) ) {
        wp_die( 'Brak uprawnień.', '', [ 'response' => 403 ] );
    }
    check_admin_referer( 'oca_banner_settings' );
    $id = post_string( 'profile' );
    if ( 'auto' !== $id && ! isset( PROFILES[ $id ] ) && ( 'custom' !== $id || ! get_option( PROJECT, null ) ) ) {
        wp_die( 'Najpierw zapisz projekt w Studiu.' );
    }
    $url = trim( post_string( 'link' ) );
    if ( '' !== $url && ! safe_link( $url ) ) {
        wp_die( 'Podaj adres HTTPS lub ścieżkę zaczynającą się od jednego znaku /.' );
    }
    $next = [ 'profile' => $id, 'shop' => isset( $_POST['shop'] ), 'store' => isset( $_POST['store'] ), 'link' => safe_link( $url ) ];
    if ( ! update_option( OPTION, $next, false ) && settings() !== $next ) {
        wp_die( 'Nie udało się zapisać ustawień.' );
    }
    wp_safe_redirect( admin_url( 'options-general.php?page=' . SLUG . '&saved=1' ) );
    exit;
} );

add_action( 'wp_ajax_oca_banner_project', static function () {
    if ( ! current_user_can( 'manage_options' ) || ! check_ajax_referer( 'oca_banner_project', 'nonce', false ) ) {
        wp_send_json_error( 'Odśwież stronę i sprawdź uprawnienia.', 403 );
    }
    $project = parse_project( post_string( 'design' ) );
    if ( ! $project ) {
        wp_send_json_error( 'Sprawdź format projektu, obrazy, limit 24 warstw i 1 500 000 bajtów.', 400 );
    }
    if ( ! update_option( PROJECT, $project, false ) && get_option( PROJECT ) !== $project ) {
        wp_send_json_error( 'Błąd zapisu projektu.', 500 );
    }
    $opt = settings();
    $opt['profile'] = 'custom';
    if ( ! update_option( OPTION, $opt, false ) && settings() !== $opt ) {
        wp_send_json_error( 'Zapisano projekt. Wybierz ręcznie tryb projektu ze Studia.', 500 );
    }
    wp_send_json_success( 'Zapisano projekt i wybrano go w WordPressie.' );
} );

add_action( 'admin_menu', static function () {
    $hook = add_options_page( 'OCA Banner', 'OCA Banner', 'manage_options', SLUG, __NAMESPACE__ . '\\admin_page' );
    add_action( 'load-' . $hook, static function () {
        wp_enqueue_script( 'oca-banner-admin', asset( 'assets/front.js' ), [], VERSION, true );
    } );
} );

function admin_page(): void {
    if ( ! current_user_can( 'manage_options' ) ) {
        return;
    }
    $opt = settings();
    $project = get_option( PROJECT, null );
    $src = add_query_arg( [ 'wp' => 1, 'ver' => VERSION ], asset( 'studio.html' ) );
    ?>
    <div class="wrap" id="oca-banner-settings" data-nonce="<?php echo esc_attr( wp_create_nonce( 'oca_banner_project' ) ); ?>" data-ajax="<?php echo esc_url( admin_url( 'admin-ajax.php' ) ); ?>">
        <h1>OCA Banner</h1>
        <?php if ( isset( $_GET['saved'] ) ) : ?><div class="notice notice-success is-dismissible"><p>Zapisano ustawienia.</p></div><?php endif; ?>
        <p>Wstaw <code>[oca_banner]</code> w bloku „Krótki kod” albo wybierz automatyczne miejsce wyświetlania. Na innej stronie możesz użyć np. <code>[oca_banner profile="footwear"]</code>.</p>
        <form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="padding:18px;background:white;border:1px solid #c3c4c7">
            <input type="hidden" name="action" value="oca_banner_settings">
            <?php wp_nonce_field( 'oca_banner_settings' ); ?>
            <label for="oca-profile"><strong>Wybrany baner</strong></label>
            <select id="oca-profile" name="profile" style="max-width:100%">
                <option value="auto" <?php selected( 'auto', $opt['profile'] ); ?>>Automatycznie z OCA Store Engine</option>
                <option value="custom" <?php disabled( ! $project ); ?> <?php selected( 'custom', $opt['profile'] ); ?>>Projekt ze Studia</option>
                <?php foreach ( PROFILES as $id => $label ) : ?>
                <option value="<?php echo esc_attr( $id ); ?>" <?php selected( $id, $opt['profile'] ); ?>><?php echo esc_html( $label ); ?></option>
                <?php endforeach; ?>
            </select>
            <p>Tryb automatyczny wybiera teraz „<?php echo esc_html( PROFILES[ active_profile() ] ); ?>”. Bez rozpoznanego profilu domyślnie wyświetla modę luksusową.</p>
            <fieldset>
                <legend><strong>Wyświetlaj automatycznie</strong></legend>
                <label><input type="checkbox" name="store" <?php checked( $opt['store'] ); ?>> Katalog OCA</label> &nbsp;
                <label><input type="checkbox" name="shop" <?php checked( $opt['shop'] ); ?>> Sklep WooCommerce</label>
            </fieldset>
            <p><label for="oca-link">Adres po kliknięciu, wspólny dla wszystkich banerów</label><br>
            <input class="regular-text" name="link" id="oca-link" maxlength="2048" placeholder="https://… lub /sklep/" value="<?php echo esc_attr( $opt['link'] ); ?>">
            <br>Wyczyść pole, aby użyć odnośnika z projektu lub wyświetlić wzór bez odnośnika.</p>
            <?php submit_button( 'Zapisz ustawienia', 'primary', 'submit', false ); ?>
        </form>
        <h2>Studio banerów</h2>
        <p>Zapis ze Studia zastępuje poprzedni projekt i od razu wybiera go dla sklepu. Wcześniej wyeksportuj kopię JSON. Zmiany miejsc wyświetlania i wspólnego adresu zatwierdź osobno.</p>
        <p id="oca-banner-state" role="status"></p>
        <script type="application/json" id="oca-banner-initial"><?php echo wp_json_encode( $project, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES ); ?></script>
        <div id="oca-studio-box" style="background:#111618">
            <div style="padding:7px;text-align:right"><button class="button" id="oca-expand" type="button" aria-expanded="false">Powiększ Studio</button></div>
            <iframe allowfullscreen title="OCA Banner Studio" id="oca-studio" data-src="<?php echo esc_url( $src ); ?>" style="display:block;width:100%;height:max(850px,90vh);border:0"></iframe>
        </div>
    </div>
    <?php
}
