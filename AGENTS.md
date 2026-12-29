# AGENTS.md — Project Analysis

## Overview

**1mku.dev / mkush.dev** — Personal portfolio & link-in-bio site for **Mike Kushchov** (Full-Stack Developer).

Built with [Astro](https://astro.build) v7 (static site generator), styled with Tailwind CSS v4 + hand-rolled CSS, deployed as a fully static site via Cloudflare Pages (inferred from CSP config).

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | [Astro](https://astro.build) | 7.0.7 |
| CSS | Tailwind CSS | 4.3.2 |
| Styling | Tailwind + vanilla CSS (reset, typography, layout) | — |
| Icons | Inline SVGs | — |
| 3D / WebGL | [Three.js](https://threejs.org) (homepage particle skyline) | 0.187 |
| Fonts | Google Fonts — Silkscreen (headings), Roboto (body) | — |
| Language | TypeScript (strict) | 6.0.3 |
| Package Manager | pnpm | — |
| Node.js | 24.15.0 | — |
| Linting | ESLint | 10.7.0 |
| Formatting | Prettier | 3.9.5 |

---

## Project Structure

```
.
├── public/                          # Static assets served as-is
│   └── favicon/                     # Favicon assets (png, ico, webmanifest)
├── src/
│   ├── components/                  # Astro UI components
│   │   ├── Card.astro               # Reusable card wrapper with hover effect
│   │   ├── CSP.astro                # Content Security Policy meta tag component
│   │   ├── GTM.astro                # Google Tag Manager inline script (production only)
│   │   ├── Marquees.astro           # Infinite scrolling marquee animation
│   │   ├── PostCard.astro           # Project listing card with link
│   │   ├── Posthog.astro            # PostHog analytics client-side init
│   │   └── Skills.astro             # Tech skill icons (inline SVGs, marquee content)
│   ├── layouts/
│   │   └── BaseLayout.astro         # Root HTML layout (head, meta, fonts, analytics, styles)
│   ├── scripts/
│   │   └── skyline.ts               # Shared Toronto skyline geometry + WebGL2 helpers
│   ├── pages/
│   │   ├── index.astro              # Home page — Three.js particle Toronto skyline hero
│   │   ├── draft/                   # Earlier homepage designs at /draft/1–4 (hidden from sitemap/robots)
│   │   └── projects/
│   │       ├── index.astro          # Portfolio listing (from content collections)
│   │       └── [id].astro           # Dynamic project detail page
│   ├── styles/
│   │   ├── global.css               # Tailwind CSS v4 import (@import "tailwindcss")
│   │   ├── reset.css                # Minimal CSS reset (box-sizing, margins, list-style)
│   │   └── styles.css               # Typography scale (responsive font-size)
│   ├── content.config.ts            # Astro content collections config
├── projects/                        # Markdown content (content collection source)
│   ├── etl-group.md                 # Example project: ETL Group (tags: corporate)
│   └── smart-chem.md                # Example project: SmartChem (tags: e-commerce)
├── astro.config.mjs                 # Astro configuration
├── tsconfig.json                    # TypeScript config (strict, path aliases @/ → ./src/)
├── package.json                     # Dependencies & scripts
├── pnpm-workspace.yaml              # pnpm workspace config
├── eslint.config.mjs                # ESLint flat config (TS, Astro, prettier integration)
├── .prettierrc                      # Prettier config (4-space tabs, single quotes, 80 width)
├── .prettierignore                  # Prettier ignore (only formats src/ and select config files)
├── cloudflare.config.ts             # Worker config, holds the PUBLIC_* values
├── improvements.md                  # Prioritized improvement plan
├── .opencode/                       # opencode agent config
```

---

## Architecture & Key Decisions

### Static Site with Content Collections
- Uses Astro's [content collections](https://docs.astro.build/en/guides/content-collections/) to load Markdown files from `projects/` as a `projects` collection.
- Schema validates `title`, `tags`, and optional `image` fields via Zod.
- Projects are statically rendered at build time — `[id].astro` generates one page per project via `getStaticPaths()`.

### Styling Approach
- **Tailwind CSS v4** via `@tailwindcss/vite` plugin (no PostCSS config needed for v4).
- **Vanilla CSS** for global typography (`styles.css` with responsive font-size scale from 12px→20px).
- **CSS Reset** (`reset.css`) — minimal box-sizing & margin reset.
- **Component-level styles** in Astro `<style>` blocks (scoped by default).
- Dark theme (black background, white text) with CSS custom properties for the color palette (`--background`, `--accents-1` through `--accents-8`, `--text-primary`).

### Analytics (3 services)
1. **Google Tag Manager** — `GTM.astro` reads `env.PUBLIC_GTM_ID` from `cloudflare:workers`. The snippet is omitted in dev and when the ID is empty.
2. **PostHog** — `Posthog.astro` (client-side init, runs only in production via `import.meta.env.PROD`).
3. **Partytown** — Astro integration (`@astrojs/partytown`) for offloading GTM to a web worker.

### Security
- **Content Security Policy** — `CSP.astro` generates a strict CSP meta tag covering: `default-src`, `script-src`, `style-src`, `img-src`, `font-src`, `connect-src`, `worker-src`.
- Allowlisted origins: Cloudflare Insights, Google Tag Manager, Google Analytics, PostHog, Google Fonts.

### Performance
- Static site — zero server runtime.
- Partytown offloads analytics scripts to web workers.
- Icons are inline SVGs (no icon font or CSS to load).
- Fonts loaded from Google Fonts with `preconnect` hints.
- Tailwind v4 tree-shakes unused CSS at build time.

---

## Key Scripts (from package.json)

| Script | Command |
|--------|---------|
| `dev` / `start` | `astro dev` |
| `build` | `cf workers types && astro check && astro build` |
| `preview` | `astro preview` |
| `format` | `prettier --write . --plugin=prettier-plugin-astro` |
| `lint` | `eslint .` |
| `ts-check` | `tsc` |

---

## Environment Variables

Declared in `cloudflare.config.ts` as `bindings.secret()` and read at build time with `import { env } from 'cloudflare:workers'`. All are public (they appear in the served HTML), so never put secrets there.

| Variable | Description |
|----------|-------------|
| `PUBLIC_GTM_ID` | Google Tag Manager container ID |
| `PUBLIC_POSTHOG_KEY` | PostHog project API key |
| `PUBLIC_POSTHOG_HOST` | PostHog API host |
| `PUBLIC_POSTHOG_DEFAULTS` | PostHog config defaults date |

---

## Components Guide

### Layouts
- **`BaseLayout.astro`** — Root HTML shell. Sets dark theme CSS vars, loads fonts (Silkscreen + Roboto), injects analytics (PostHog + GTM + Partytown), applies CSP, renders `<slot />`.

### Pages
- **`index.astro`** — Full-screen hero over a Three.js particle skyline of Toronto (canvas behind the text, geometry from `src/scripts/skyline.ts`): "Mykhailo Kushchov" display heading, role/location labels, LinkedIn + GitHub nav links, "open to opportunities" pill. Respects `prefers-reduced-motion` and `?static`.
- **`draft/1`–`draft/4`** — Previous homepage (`/draft/1`: intro + social icons + skill marquee) and earlier skyline experiments (WebGL2 / Three.js). Not linked from the site.
- **`projects/index.astro`** — Grid listing of all project cards from content collection.
- **`projects/[id].astro`** — Individual project detail page rendering the Markdown content via `{Content}` from `render()`.

### UI Components
- **`Card.astro`** — Bordered card with subtle hover effect (background tint).
- **`PostCard.astro`** — Project link card (title + arrow).
- **`Marquees.astro`** — Infinite scrolling horizontal animation (CSS keyframes, 20s loop, gradient fade mask on edges). Triples the slot content for seamless loop.
- **`Skills.astro`** — 12 tech skill icons as inline SVGs (TypeScript, JavaScript, Tailwind CSS, Figma, React, Next.js, Node.js, Astro, Vite, Kotlin, Laravel, Flutter).

### Analytics & Security Components
- **`GTM.astro`** — Google Tag Manager inline script (production only).
- **`Posthog.astro`** — PostHog JS SDK init (production only).
- **`CSP.astro`** — Generates Content-Security-Policy meta tag.

---

## Content Management

Content is managed via **Markdown files** in `projects/` with frontmatter:

```yaml
---
title: Project Name
tags: ['corporate', 'web']
image: /path/to/image.png  # optional
---
```

Each file generates its own page at `/projects/<filename-without-ext>/`.

---

## Tooling & Editor Setup

- **VSCode** recommended with `astro-build.astro-vscode` extension.
- Default formatter set to Prettier.
- ESLint configured for TypeScript + Prettier integration.
- Prettier: 4-space tabs, single quotes, 80-char print width.
- `.node-version` pins Node.js to 24.15.0.

---

## Potential Improvements / Notes for Agents

1. **Content is placeholder** — Both project Markdown files contain boilerplate "Hi there!" text. Needs real portfolio content.
2. **No RSS** — `@astrojs/sitemap` is set up; `/draft/` and `/projects/` are excluded via the `filter` in `astro.config.mjs` and disallowed in `public/robots.txt` (keep both in sync).
3. **No image optimization** — No `@astrojs/image` integration; project images in Markdown won't be optimized.
4. **No Open Graph / social share tags** — BaseLayout could benefit from OG meta for social sharing.
5. **`Card.astro` component has unused CSS** — defines `.card` class styles but PostCard.astro duplicates similar styles (could refactor into shared).
6. **Marquee triple-render** — `Marquees.astro` renders `<slot />` 3× for seamless loop; if content is heavy this multiplies DOM size.