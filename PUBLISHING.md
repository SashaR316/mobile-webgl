# Publishing Checklist

## Before pushing to GitHub

1. Keep `LICENSE` and `NOTICE.md` unchanged unless you have a strong legal reason to revise them.
2. Review `README.md` so the short description matches the exact positioning you want.
3. Push the contents of this folder as the repository root.

## Selected repository name

- Display name: `mobile webGL`
- GitHub slug: `mobile-webgl`
- GitHub owner: `SashaR316`

## Suggested first push contents

- `src/liquidGL.js`
- `test/liquidgl-fork.test.ts`
- `README.md`
- `IMPROVEMENTS.md`
- `NOTICE.md`
- `LICENSE`
- `index.d.ts`
- `package.json`
- `.gitignore`

## Suggested GitHub repo description

`Browser-focused liquidGL fork with mobile Safari fixes, canvas live sources, and visualViewport-aware recapture.`

## Suggested GitHub topics

- `webgl`
- `liquidgl`
- `glassmorphism`
- `mobile-safari`
- `ios`
- `html2canvas`
- `canvas`
- `frontend`

## Suggested README positioning sentence

`A practical liquidGL fork for mobile-safe glass refraction, animated canvas backgrounds, and browser debugging.`

## Suggested first commit message

`Prepare mobile-webgl fork for publication`

## Later follow-up work

- package the runtime as ESM if you want npm distribution
- add CI for the Vitest suite
- add a small standalone demo page for the fork itself
- add release notes if the fork begins to diverge meaningfully from upstream
