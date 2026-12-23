=== RCVDA Local Evidence ===
Contributors: RCVDA
Requires at least: 6.0
Tested up to: 6.6
Stable tag: 0.2.3
License: MIT

The Local Evidence Dashboard — deprivation, business density, start-ups and VCSE density for the five Tees Valley authorities, with ready-to-paste sourced sentences for funding bids.

== Description ==
Renders the Local Evidence Dashboard via the [rcvda_local_evidence] shortcode: an area picker (five
boroughs, Tees Valley, or a postcode), KPI tiles with numerator and denominator, an LSOA-level
deprivation choropleth (each neighbourhood shaded by its IMD 2025 decile, borough outlines on top),
comparison bars against Tees Valley and England, and a ready-to-paste sourced sentence per measure.

Data is read live from the public open-data repo rcvda/tees-valley-local-evidence over the jsDelivr
CDN, with a bundled copy inside the plugin as an automatic fallback. Borough colours come from
rcvda-core's shared Tees Valley colour tokens and track dark mode. No external JavaScript libraries
are used. Postcode lookup uses the public postcodes.io API (OGL) at the visitor's request.

== Shortcode ==
[rcvda_local_evidence]                       — the dashboard, live, Tees Valley on load
[rcvda_local_evidence source="bundled"]      — self-contained from the bundled copy (no external data request)
[rcvda_local_evidence area="E06000003"]      — spotlight a borough on load (GSS code)
[rcvda_local_evidence ref="v0.1.0"]          — pin live data to a specific git ref
[rcvda_local_evidence title="none"]          — render without the masthead heading

== Sources ==
Deprivation: MHCLG English Indices of Deprivation 2025. Business density and start-ups: ONS Business
Demography 2025. Population: ONS mid-2025 estimates. VCSE density: RCVDA State of the Sector.
Boundaries: ONS LSOA (December 2021) BSC, borough outlines dissolved from them. All under OGL v3.0.

== Changelog ==
See CHANGELOG.md in the repository.
