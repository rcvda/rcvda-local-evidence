# Changelog — RCVDA Local Evidence

All notable changes to this plugin, most recent first. Format: `## YYYY-MM-DD — vX.Y.Z — description`.

## 2027-01-02 — v0.3.1 — Boroughs panel no longer covers the charts on phones
On phones the boroughs panel now scrolls away with the page instead of staying fixed over the charts. Tablets and computers are unchanged. Same fix as rcvda-suspensions-exclusions v0.3.6.

## 2026-12-27 — v0.3.0 — Sub-borough VCFSE density

- The map now toggles between Deprivation (IMD decile) and VCFSE density. VCFSE density shades each LSOA by its decile of active organisations per 10,000 people (LSOA mid-2022 population), from the State of the Sector `by_lsoa` feed. Counts are by registered address (noted on the map), so they cluster in town centres.
- Postcode lookup now also reports the neighbourhood's VCFSE density and organisation count, with a copy sentence.
- Build (`build_local_evidence.py`) now writes per-LSOA population, VCFSE active count and density into the LSOA lookup.

## 2026-12-23 — v0.2.5 — VCSE → VCFSE in display labels

- The four display labels now read "VCFSE density" (house sector term), matching the estate branding rule. Internal data keys (`vcse_density`, `vcse_feed_date`) and the State of the Sector repo URL are unchanged. "VCFSE" also auto-links to the glossary (it is the entry's primary term).

## 2026-12-23 — v0.2.4 — Fire glossary re-scan after render

- After each render the dashboard dispatches `rcvda-glossary:rescan` (scoped to its own container) so rcvda-core's glossary auto-linker links the terms in the client-rendered content (LSOA, IMD, VCSE, GSS). Needs rcvda-core >= 0.118.0.

## 2026-12-23 — v0.2.3 — Middlesbrough outline drawn on top

- Borough outlines are now drawn in an explicit z-order: neighbours first, Middlesbrough above them (its amber border was being painted over by Stockton and Redcar & Cleveland along the shared edges), and the selected borough highest of all.

## 2026-12-23 — v0.2.2 — More space under the KPI description before the divider

- Added a floor of space beneath each KPI tile's descriptive line so the divider rule no longer sits tight under a two-line figure (e.g. deprivation); the divider stays bottom-aligned across the four tiles.

## 2026-12-23 — v0.2.1 — Full-width lede and map, aligned tile benchmark line

- The intro paragraph and the choropleth now use the full available width.
- The KPI benchmark line (North East · England) is pinned to the bottom of each tile so the four line up regardless of how much the figure above wraps.

## 2026-12-23 — v0.2.0 — North East benchmark, tile benchmarks, comparison fix, full-width

- Added the North East statistical region (E12000001) as a comparator alongside England; each KPI tile now shows the area's figure with North East and England benchmarks underneath.
- Comparison bars now run the selected area against Tees Valley, the North East region and England, and no longer duplicate Tees Valley against itself; a deprivation comparison panel was added.
- Layout: the dashboard uses the full width available (centred, max 1240px) and the choropleth now scales to its container.
- Data rebuilt to carry the North East and England figures for deprivation, business density and start-ups.

## 2026-12-23 — v0.1.0 — Initial release

- The Local Evidence Dashboard via `[rcvda_local_evidence]`: area picker (five boroughs, Tees Valley, or a postcode), KPI tiles with numerator/denominator, an LSOA-level deprivation choropleth (IMD 2025 decile, borough outlines dissolved from the LSOAs), comparison bars vs Tees Valley and England, and a ready-to-paste sourced sentence per measure.
- Measures: deprivation (MHCLG IoD2025), business density and start-ups per head (ONS Business Demography 2025), VCSE density (RCVDA State of the Sector). Denominator: ONS mid-2025 population.
- Data read live from `rcvda/tees-valley-local-evidence` over jsDelivr with a bundled fallback; borough colours from rcvda-core tokens; theme-aware tooltips; GSS-keyed choropleth.
