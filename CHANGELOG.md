# Changelog — RCVDA Local Evidence

All notable changes to this plugin, most recent first. Format: `## YYYY-MM-DD — vX.Y.Z — description`.

## 2026-12-23 — v0.1.0 — Initial release

- The Local Evidence Dashboard via `[rcvda_local_evidence]`: area picker (five boroughs, Tees Valley, or a postcode), KPI tiles with numerator/denominator, an LSOA-level deprivation choropleth (IMD 2025 decile, borough outlines dissolved from the LSOAs), comparison bars vs Tees Valley and England, and a ready-to-paste sourced sentence per measure.
- Measures: deprivation (MHCLG IoD2025), business density and start-ups per head (ONS Business Demography 2025), VCSE density (RCVDA State of the Sector). Denominator: ONS mid-2025 population.
- Data read live from `rcvda/tees-valley-local-evidence` over jsDelivr with a bundled fallback; borough colours from rcvda-core tokens; theme-aware tooltips; GSS-keyed choropleth.
