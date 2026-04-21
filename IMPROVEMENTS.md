# Engineering Improvements In This Fork

## Summary

This fork turns a one-off mobile integration into reusable library behavior.

The core engineering goal was not to redesign `liquidGL`, but to make its rendering model hold up better when:

- the refracted background is a live `canvas`
- the browser is mobile Safari
- the visible viewport changes independently from the layout viewport

## Main changes

### 1. Public live-source registration

The original app path depended on private video-oriented internals. This fork replaces that with a public live-source path:

- `liveSources` option on `window.liquidGL({...})`
- `window.liquidGL.registerLiveSources(elements)`

Why this matters:

- animated backgrounds can be wired through public API instead of renderer mutation
- the integration becomes easier to reason about, document, and test

### 2. First-class `canvas` live-source support

The fork treats `HTMLCanvasElement` as an official live media source alongside `video`.

Why this matters:

- animated WebGL and 2D canvas scenes can be refracted in real time
- the library can support more modern UI stacks where motion is rendered off-DOM

### 3. `visualViewport`-aware mobile behavior

The fork reads `visualViewport` metrics and reacts to:

- toolbar collapse and expand
- mobile viewport shifts
- orientation-driven viewport changes

Why this matters:

- lens alignment stays closer to the visible viewport on iPhone Safari
- snapshot recapture is tied to what the user actually sees, not just layout-level resize events

### 4. Debounced recapture with metric checks

The fork does not blindly recapture on every resize-like event.

Instead it:

- compares viewport state
- compares snapshot metrics
- schedules recapture only when those measurements changed

Why this matters:

- lower recapture churn
- fewer unnecessary mobile snapshots
- less avoidable work during mobile browser chrome movement

### 5. Safer iPhone snapshot scaling

Snapshot capture now considers:

- WebGL `MAX_TEXTURE_SIZE`
- an additional mobile dimension cap for iPhone-like devices

Why this matters:

- fewer unstable uploads
- safer behavior with fractional mobile scales
- reduced chance of blank or oversized texture paths

### 6. Structured debug event store

The fork keeps structured debug events on `window.__liquidGLDebug__`.

Why this matters:

- initialization, recapture, and live-source failures become easier to inspect
- desktop and mobile runs can be compared using the same event trail

### 7. Regression tests for the new runtime paths

Included tests cover:

- init and snapshot lifecycle
- `canvas` live-source registration
- first successful live-source draw
- `visualViewport`-driven recapture
- iPhone-like fractional upload sizes
- cropped live-source texture uploads

## Practical outcome

The result is a more production-ready browser fork for:

- mobile Safari usage
- animated canvas refraction
- debugging real runtime behavior
- future standalone packaging
