# mobile webGL

Mobile-first `liquidGL` fork for WebGL glass refraction on iPhone Safari, animated canvas backgrounds, and viewport-aware recapture.

![mobile webGL preview](./assets/liquidGlass-promo-IMG.jpg)

Preview image sourced from the original `liquidGL` project by NaughtyDuk. See [NOTICE.md](./NOTICE.md) for attribution.

## What you are looking at

`mobile webGL` keeps the original `liquidGL` idea and rendering model, then extends it for a harder browser target: narrow iPhones, animated `canvas` sources, and mobile viewport changes that can break snapshot-based glass effects.

The goal of this fork is simple: take a visually strong WebGL glass library and make it safer to use in real browser conditions where mobile Safari, `visualViewport`, and live canvas rendering all matter.

## Why this fork matters

- It adds first-class `canvas` live-source support instead of relying on private renderer hacks.
- It exposes a public `liveSources` API for animated backgrounds and WebGL-driven UI layers.
- It tracks `visualViewport` changes and recaptures only when viewport metrics actually changed.
- It applies safer snapshot sizing on iPhone-like devices to reduce unstable uploads.
- It keeps the work verifiable with regression tests around the new runtime paths.

## Engineering highlights

- `liveSources` option on `window.liquidGL({...})`
- `window.liquidGL.registerLiveSources(elements)` helper
- `visualViewport`-aware sync and debounced recapture
- mobile-focused snapshot scaling guardrails
- structured debug event store on `window.__liquidGLDebug__`
- focused Vitest coverage for mobile-specific rendering behavior

Detailed implementation notes live in [IMPROVEMENTS.md](./IMPROVEMENTS.md).

## Quick start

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

## Fork-specific API

In addition to the original global API, this fork exposes:

- `liveSources` option in `window.liquidGL({...})`
- `window.liquidGL.registerLiveSources(elements)`

## What is covered by tests

- initialization and snapshot lifecycle
- `canvas` live-source registration
- first successful live-source draw
- `visualViewport`-triggered recapture
- mobile fractional snapshot upload sizing
- cropped sub-rectangle uploads

## Repository contents

- `src/liquidGL.js`: current forked runtime source
- `test/liquidgl-fork.test.ts`: regression tests for the fork behavior
- `index.d.ts`: minimal public type surface
- `IMPROVEMENTS.md`: engineering breakdown of the fork changes
- `NOTICE.md`: upstream attribution and provenance
- `LICENSE`: MIT license

## Attribution

This project is a fork of the original `liquidGL` library by NaughtyDuk.

See [NOTICE.md](./NOTICE.md) and [LICENSE](./LICENSE) for upstream attribution and licensing.
