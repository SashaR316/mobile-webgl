# mobile webGL

Browser-focused fork of `liquidGL` with practical fixes for mobile Safari, animated canvas backgrounds, and viewport-driven recapture.

## What this fork is

This repository contains a standalone `liquidGL` fork prepared for publication on GitHub.

The fork keeps the original `liquidGL` idea and attribution, but adds runtime behavior that was missing for a production-like mobile use case:

- first-class `canvas` live-source support
- `liveSources` option on `window.liquidGL(...)`
- `window.liquidGL.registerLiveSources(elements)` helper
- `visualViewport`-aware sync and debounced recapture
- safer iPhone snapshot scaling
- debug lifecycle events for field diagnostics
- regression tests for the mobile-specific paths

## Why this fork exists

The original library is visually strong, but our use case needed a stable way to refract a live animated `canvas` on narrow iPhones without relying on private internals.

This fork converts those app-specific fixes into library-level behavior.

## Key improvements over upstream

- Animated `canvas` elements can now be registered as official live sources.
- Mobile Safari viewport changes are tracked through `visualViewport`.
- Snapshot recapture happens only when viewport or snapshot metrics actually change.
- Snapshot scale is reduced on iPhone-sized devices to avoid unstable texture/canvas dimensions.
- App-level hacks were removed in favor of public fork APIs.

Detailed notes live in [IMPROVEMENTS.md](./IMPROVEMENTS.md).

## Project structure

- `src/liquidGL.js`: current forked runtime source
- `test/liquidgl-fork.test.ts`: regression tests covering the fork behavior
- `index.d.ts`: minimal public type surface for the forked API
- `NOTICE.md`: upstream attribution and fork provenance
- `IMPROVEMENTS.md`: summary of the changes and why they matter
- `PUBLISHING.md`: checklist for publishing this fork to GitHub

## Current API additions

In addition to the original global API, this fork exposes:

- `liveSources` option in `window.liquidGL({...})`
- `window.liquidGL.registerLiveSources(elements)`

### Example

```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
<script src="./src/liquidGL.js"></script>
<script>
  const bgCanvas = document.getElementById("bgCanvas");

  window.liquidGL({
    target: "#glassButton",
    snapshot: "#glassSnapshot",
    resolution: 1.5,
    liveSources: [bgCanvas],
  });
</script>
```

## Test coverage included

The included tests verify:

- initialization and snapshot lifecycle
- `canvas` live-source registration
- first successful live-source draw
- `visualViewport`-triggered recapture
- mobile fractional snapshot upload sizing
- cropped sub-rectangle uploads

## Attribution

This project is a fork of the original `liquidGL` library by NaughtyDuk.

See [NOTICE.md](./NOTICE.md) and [LICENSE](./LICENSE) before publishing or renaming the repository.
