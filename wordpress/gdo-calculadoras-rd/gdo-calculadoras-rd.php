<?php
/**
 * Plugin Name:       Calculadoras laborales y fiscales RD
 * Plugin URI:        https://github.com/Bookidord/calculadoras-rd
 * Description:       Prestaciones, salario neto, nómina y TSS, regalía pascual e ITBIS de República Dominicana con un shortcode.
 * Version:           1.0.0
 * Requires at least: 5.8
 * Requires PHP:      7.4
 * Author:            Gestióndo
 * Author URI:        https://gestiondo.com.do
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       gdo-calculadoras-rd
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function gdocrd_tipos() {
	return array(
		'prestaciones' => array( 'Calculadora de prestaciones laborales', 'calculadora-prestaciones-laborales-rd' ),
		'salario-neto' => array( 'Calculadora de salario neto', 'calculadora-salario-neto-rd' ),
		'nomina-tss'   => array( 'Calculadora de nómina y TSS', 'calculadora-nomina-tss-rd' ),
		'regalia'      => array( 'Calculadora de regalía pascual', 'calculadora-regalia-pascual-rd' ),
		'itbis'        => array( 'Calculadora de ITBIS y propina legal', 'calculadora-itbis' ),
	);
}

// [gdo_calculadora tipo="regalia" credito="si"]. El enlace de crédito va apagado salvo que lo pidas.
function gdocrd_shortcode( $atts ) {
	$a     = shortcode_atts( array( 'tipo' => 'prestaciones', 'credito' => 'no' ), $atts, 'gdo_calculadora' );
	$tipo  = sanitize_key( $a['tipo'] );
	$tipos = gdocrd_tipos();
	if ( ! isset( $tipos[ $tipo ] ) ) {
		return '';
	}
	wp_enqueue_script( 'gdocrd', plugins_url( 'calculadoras.js', __FILE__ ), array(), '1.0.0', true );
	$html = '<div data-gdo-calc="' . esc_attr( $tipo ) . '"></div>';
	if ( in_array( strtolower( trim( $a['credito'] ) ), array( 'si', 'sí' ), true ) ) {
		$url   = 'https://gestiondo.com.do/' . $tipos[ $tipo ][1] . '/';
		$html .= '<p class="gdocrd-credito"><a href="' . esc_url( $url ) . '" rel="noopener">' . esc_html( $tipos[ $tipo ][0] ) . '</a> de Gestióndo</p>';
	}
	return $html;
}
add_shortcode( 'gdo_calculadora', 'gdocrd_shortcode' );
