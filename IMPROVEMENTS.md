# Improvements In This Fork

## Summary

This fork focuses on converting an app-specific mobile integration into reusable library behavior.

## Main changes

### 1. Generalized live-source registration

The original app path depended on private video-oriented internals. This fork replaces that with generalized live-source registration.

Added:

- `liveSources` option on `window.liquidGL({...})`
- `window.liquidGL.registerLiveSources(elements)`

### 2. First-class `canvas` live-source support

The fork can now treat `HTMLCanvasElement` as an official live media source, alongside `video`.

Why this matters:

- animated WebGL or 2D canvas backgrounds can be refracted in real time
- the app no longer has to mutate private renderer state

### 3. `visualViewport`-aware mobile behavior

The fork reads `visualViewport` metrics and reacts to:

- toolbar collapse / expand
- mobile viewport shifts
- orientation changes

Why this matters:

- lens alignment no longer drifts as easily on iPhone Safari
- overlay, mirror, and recapture behavior stay in sync with the visible viewport

### 4. Debounced recapture with metric checks

The fork does not blindly recapture on every resize-like event.

Instead it:

- compares viewport state
- compares snapshot metrics
- schedules recapture only when those measurements actually changed

Why this matters:

- lower recapture churn
- fewer unnecessary mobile snapshots

### 5. Safer iPhone snapshot scaling

Snapshot capture now considers:

- WebGL `MAX_TEXTURE_SIZE`
- an additional mobile dimension cap for iPhone-like devices

Why this matters:

- fewer unstable uploads
- safer behavior with fractional mobile scales
- reduced chance of blank or oversized texture paths

### 6. Debug event store

The fork adds structured debug events on `window.__liquidGLDebug__`.

Why this matters:

- easier diagnosis of initialization, recapture, and live-source failures
- easier comparison between desktop and mobile runs

### 7. Regression tests

Included tests cover:

- init and snapshot lifecycle
- `canvas` live-source registration
- first successful live-source draw
- `visualViewport`-driven recapture
- iPhone-like fractional upload sizes
- cropped live-source texture uploads

## Practical outcome

This fork exists because the original library looked good, but our use case needed stronger mobile runtime behavior.

The result is not just "a prettier demo"; it is a more robust browser fork for:

- mobile Safari usage
- animated canvas refraction
- production debugging
- future packaging as a standalone GitHub fork
