# ValigiaMi

A travel packing list single-page application built with **pure Lit** (Web Components), TypeScript, and Rollup.

## Architecture

- **Runtime dependency**: `lit`, bundled into `dist/main.js` with Rollup.
- **Compilation & Bundling**: Rollup + `@rollup/plugin-typescript` compiles `src/` and bundles dependencies into `dist/`.
- **Serving & Testing**: Standard Node.js built-ins only (`node:http` and `node:test`).

## Features

- **Smart packing suggestions** based on trip duration, expected temperature, rain forecast, clothes style, and travel activities/tags.
- **Categorized interactive checklist** with progress tracking, collapsible categories, packed-item filtering, custom items, and print-friendly layout.
- **Shareable URLs** via Base64-encoded hash state (compatible with legacy ValigiaMi links).
- **Local persistence** for checked items and custom additions.

## Usage

```bash
npm install
npm start        # Build into dist/ and serve at http://localhost:8080/
npm run watch    # Rebuild dist/ on file changes
npm test         # Compile and run tests with node --test
npm run build    # Bundle TypeScript and copy static files into dist/
```
