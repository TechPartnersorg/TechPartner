# Third-Party Open-Source & Font Attributions

The **TechPartners** web application uses third-party open-source packages and fonts. All licenses listed below were verified against `package-lock.json` and `node_modules/*/package.json`.

---

## 1. Fonts (`SIL Open Font License 1.1`)

Loaded cleanly via `next/font/google` in `src/app/layout.tsx`:

- **Plus Jakarta Sans** — SIL Open Font License 1.1 (`OFL-1.1`)
- **JetBrains Mono** — Copyright (c) 2020 JetBrains s.r.o., SIL Open Font License 1.1 (`OFL-1.1`)

---

## 2. Direct Runtime Dependencies

| Package | Version | License | Copyright / Notice |
| --- | --- | --- | --- |
| `next` | `16.5.0` | `MIT` | Copyright (c) 2025 Vercel, Inc. |
| `react` | `19.3.1` | `MIT` | Copyright (c) Meta Platforms, Inc. and affiliates. |
| `react-dom` | `19.3.1` | `MIT` | Copyright (c) Meta Platforms, Inc. and affiliates. |
| `motion` | `14.14.0` | `MIT` | Copyright (c) 2024 Motion B.V. |
| `lucide-react` | `1.87.0` | `ISC` | Copyright (c) 2026 Lucide Icons and Contributors |
| `gsap` | `3.15.1` | Standard "No Charge" License | Copyright (c) 2008-2026, GreenSock / Webflow — see [gsap.com/standard-license](https://gsap.com/standard-license). Not MIT/OSI; review commercial redistribution terms before packaging GSAP inside multi-customer resalable starter kits or visual builder tools. |

---

## 3. Notable Transitive Runtime Dependencies

| Package | Version | License | Attribution / Compliance Note |
| --- | --- | --- | --- |
| `sharp` | `0.35.6` | `Apache-2.0` | Used server-side by Next.js Image Optimization. |
| `@img/sharp-libvips-*` | `1.3.5` | `LGPL-3.0-or-later` | Platform native `libvips` binaries used dynamically by `sharp`. If redistributing self-contained containers/binaries containing `libvips`, comply with `LGPL-3.0-or-later` notice and relinking obligations. |
| `caniuse-lite` | `1.0.30001829` | `CC-BY-4.0` | Browser support dataset (Fyrd / Can I Use) used under Creative Commons Attribution 4.0. |
| `source-map-js` | `1.3.0` | `BSD-3-Clause` | PostCSS source map helper. |
| `tslib` | `2.9.1` | `0BSD` | TypeScript runtime helpers. |
| `picocolors` / `semver` | `1.1.1` / `7.8.6` | `ISC` | Terminal & semver utilities. |

---

## 4. Development & Build-Time Tooling (Not Shipped in Client Bundles)

Includes `typescript` (`Apache-2.0`), `tailwindcss` / `@tailwindcss/turbopack` (`MIT`), `eslint` / `eslint-config-next` (`MIT`), `@types/*` (`MIT`), `lightningcss` (`MPL-2.0`), and `axe-core` (`MPL-2.0`).

---

## 5. Standard Permissive License Text Reference (MIT / ISC)

For third-party MIT and ISC components listed above:

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, subject to preserving the respective copyright notices and license conditions in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
