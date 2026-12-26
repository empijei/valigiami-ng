# ValigiaMi

A travel packing list single-page application built with **pure Lit** (Web Components) and native browser ES modules — no frameworks, no bundlers.

## Architecture

- **Runtime dependency**: `lit` only, loaded directly in the browser via a standard `<script type="importmap">`.
- **Compilation**: TypeScript (`tsc`) compiles `src/` directly to ES modules in `dist/`.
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
npm test         # Compile and run tests with node --test
npm run build    # Compile TypeScript and copy static files into dist/
```
