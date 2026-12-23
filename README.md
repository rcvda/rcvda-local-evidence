# RCVDA Local Evidence

A WordPress plugin that renders RCVDA's **Local Evidence Dashboard** — the local evidence a voluntary or community group needs to quote in a funding bid, for each of the five Tees Valley authorities — via the `[rcvda_local_evidence]` shortcode.

- **Area picker** — five boroughs, Tees Valley, or a postcode (resolved to its LSOA and borough).
- **KPI tiles** — deprivation, business density, start-ups per head and VCSE density, each with its numerator and denominator.
- **Deprivation choropleth** — every neighbourhood (LSOA) shaded by its IMD 2025 decile, so clustering is visible; borough outlines (dissolved from the LSOAs) on top for orientation.
- **Comparison bars** — the picked area against Tees Valley and England.
- **Copy-sentences** — a ready-to-paste sourced sentence per measure.

## Data

Read live from the public repo [`rcvda/tees-valley-local-evidence`](https://github.com/rcvda/tees-valley-local-evidence) over the **jsDelivr CDN**, falling back to the copy bundled in the plugin.

## Install / update

Git-Updater-compatible (Release Asset mode). Tag a version to publish a release zip:

```
git tag v0.1.0 && git push origin v0.1.0
```

Or install by uploading `dist/rcvda-local-evidence.zip` (Plugins → Add New → Upload). The zip's single top-level folder is `rcvda-local-evidence/` (zip-root rule).

## Licence

Code: MIT. Data (in the data repo): CC BY-NC-SA 4.0 © RCVDA; underlying data under OGL v3.0.
