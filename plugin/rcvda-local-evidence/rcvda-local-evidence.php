<?php
/**
 * Plugin Name:       RCVDA Local Evidence
 * Description:       The Local Evidence Dashboard — deprivation, business density, start-ups and VCSE density for the five Tees Valley authorities, with ready-to-paste sourced sentences for funding bids, via the [rcvda_local_evidence] shortcode. Read live from the public open-data repo over the jsDelivr CDN, with automatic fallback to a bundled copy. Data lives in rcvda/tees-valley-local-evidence.
 * Version:           0.2.3
 * Author:            RCVDA
 * License:           MIT
 * Text Domain:       rcvda-local-evidence
 * Update URI:        https://github.com/rcvda/rcvda-local-evidence
 * Primary Branch:    main
 * Release Asset:     true
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'RCVDA_LOCAL_EVIDENCE_VER', '0.2.3' );
define( 'RCVDA_LOCAL_EVIDENCE_URL', plugin_dir_url( __FILE__ ) );
define( 'RCVDA_LOCAL_EVIDENCE_DIR', plugin_dir_path( __FILE__ ) );

function rcvda_local_evidence_default_ref() {
	return apply_filters( 'rcvda_local_evidence_ref', 'main' );
}

function rcvda_local_evidence_cdn_url( $repo, $path, $ref = '' ) {
	$ref = $ref ? $ref : rcvda_local_evidence_default_ref();
	return sprintf( 'https://cdn.jsdelivr.net/gh/%s@%s/%s', $repo, rawurlencode( $ref ), ltrim( $path, '/' ) );
}

function rcvda_local_evidence_register_assets() {
	wp_register_style(
		'rcvda-local-evidence',
		RCVDA_LOCAL_EVIDENCE_URL . 'assets/css/local-evidence.css',
		array(),
		RCVDA_LOCAL_EVIDENCE_VER
	);
	wp_register_script(
		'rcvda-local-evidence',
		RCVDA_LOCAL_EVIDENCE_URL . 'assets/js/local-evidence.js',
		array(),
		RCVDA_LOCAL_EVIDENCE_VER,
		true
	);
}
add_action( 'init', 'rcvda_local_evidence_register_assets' );

/**
 * [rcvda_local_evidence source="live" ref="" title="" area=""]
 *
 * source — "live" (default): load from the jsDelivr CDN, falling back to the bundled copies.
 *          "bundled": use only the bundled copies.
 * ref    — git branch or release tag for live data (default filterable "main").
 * title  — heading shown in the masthead (default "Local Evidence"; "none" suppresses it).
 * area   — optional GSS code of the borough to spotlight on load (default Tees Valley).
 */
function rcvda_local_evidence_shortcode( $atts ) {
	$atts = shortcode_atts(
		array(
			'source' => 'live',
			'ref'    => '',
			'title'  => '',
			'area'   => '',
		),
		$atts,
		'rcvda_local_evidence'
	);

	wp_enqueue_style( 'rcvda-local-evidence' );
	wp_enqueue_script( 'rcvda-local-evidence' );

	$repo   = 'rcvda/tees-valley-local-evidence';
	$source = ( 'bundled' === strtolower( $atts['source'] ) ) ? 'bundled' : 'live';

	$bundled_data = RCVDA_LOCAL_EVIDENCE_URL . 'assets/data/local-evidence-dashboard-data.json';
	$bundled_lsoa = RCVDA_LOCAL_EVIDENCE_URL . 'assets/data/local-evidence-lsoa-lookup.json';
	$bundled_geo  = RCVDA_LOCAL_EVIDENCE_URL . 'assets/data/geo/tv-boroughs.geojson';
	$bundled_geolsoa = RCVDA_LOCAL_EVIDENCE_URL . 'assets/data/geo/tv-lsoa-2021-bsc.geojson';

	if ( 'live' === $source ) {
		$dsrc = rcvda_local_evidence_cdn_url( $repo, 'data/local-evidence-dashboard-data.json', $atts['ref'] );
		$lsrc = rcvda_local_evidence_cdn_url( $repo, 'data/local-evidence-lsoa-lookup.json', $atts['ref'] );
	} else {
		$dsrc = $bundled_data;
		$lsrc = $bundled_lsoa;
	}
	$dfb = $bundled_data;
	$lfb = $bundled_lsoa;
	$geo = $bundled_geo;
	$geolsoa = $bundled_geolsoa;

	$title = $atts['title'];
	if ( 'none' === strtolower( trim( $title ) ) ) {
		$title = '';
	} elseif ( '' === $title ) {
		$title = 'Local Evidence';
	}

	static $n = 0;
	$n++;
	$id = 'rcvda-local-evidence-' . $n;

	return sprintf(
		'<div class="rcvda-local-evidence" id="%s" data-src="%s" data-fallback="%s" data-lsoa-src="%s" data-lsoa-fallback="%s" data-geo="%s" data-geo-lsoa="%s" data-title="%s" data-area="%s"></div>',
		esc_attr( $id ),
		esc_url( $dsrc ),
		esc_url( $dfb ),
		esc_url( $lsrc ),
		esc_url( $lfb ),
		esc_url( $geo ),
		esc_url( $geolsoa ),
		esc_attr( $title ),
		esc_attr( strtoupper( trim( $atts['area'] ) ) )
	);
}
add_shortcode( 'rcvda_local_evidence', 'rcvda_local_evidence_shortcode' );
