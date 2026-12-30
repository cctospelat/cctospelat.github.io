# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```sh
pnpm dev          # Start local dev server at localhost:4321
pnpm build        # Build production site to ./dist/
pnpm preview      # Preview the production build locally
```

## Architecture

This is an **Astro 7** static site for the C.C. Tospelat running club, using plain CSS and TypeScript. Design tokens, the reset and shared classes (`.container`, `.title`, `.button`, `.icon`) live in `src/styles/global.css`; everything else is in each component's scoped `<style>`. Dependencies are managed with **pnpm** (see `packageManager` in `package.json`).

### Routing & i18n

- `src/pages/index.astro` (`es`, no prefix) and `src/pages/[lang]/index.astro` (`ca`, `en`, `fr`) both render `src/components/HomePage.astro`
- `src/i18n/ui.ts` holds `languages` (name + Intl locale), the `Lang` type and all UI strings; `es` is `defaultLang` and the fallback
- `src/i18n/utils.ts`: `getLangFromUrl`, `useTranslations`, `getHomeUrl`, `isLang` (collection filter by `<lang>/` id prefix) and `formatDate`
- `src/layouts/Layout.astro` has an inline script that redirects first visits to `/` to the browser language
- Shared constants (section anchors used by the navs, social links, join form URL) live in `src/data/site.ts`

### Content Collections

Defined in `src/content.config.ts`. Files live in `src/content/<lang>/<folder>/<slug>.md`; entry ids keep the `<lang>/` prefix (an `index.md` gets id `<lang>/<folder>`).

| Collection | Folder | Content |
|---|---|---|
| `club` | `1_club` | `sobre-nosotros` (also feeds the hero), `compromiso`, `nuestra-piel` |
| `colaboradores` | `2_colaboradores` | Sponsor list + thank-you text (`index.md`) |
| `entrenamiento` | `3_entrenamientos` | Intro text (currently not rendered) |
| `fichas` | `3_entrenamientos/fichas` | Exercise cards |
| `rutas` | `4_rutas` | Running routes |
| `noticias` | `5_noticias` | News posts (`title`, `date`, `summary`, `image?`) |

### Races

Races live in `src/data/carreras.json` (`MM-DD` dates repeated every year, shared by all languages; `dates` overrides the date for a given year). `getRaces` (`src/utils/site-content.ts`) formats them for a language, and `src/utils/races.ts#getUpcomingRaces` picks those in the next 8 days (at least 3). `CalendarSection.astro` runs it at build time and again in the browser, so past races disappear without a new deploy.

### Images

- All images in `src/assets` are WebP (SVG for vector logos); only the favicons in `public/` are PNG/ICO.
- Content photos live in `src/assets/fotos/content/...` and are referenced from frontmatter as `/fotos/content/...` (no `src/assets` prefix). `src/utils/images.ts#resolveImage` maps that path to the imported asset (build fails if missing); render them with `src/components/ui/ContentImage.astro` so Astro outputs optimized WebP with `srcset`.
- Fixed images (logos, kit photos) are imported directly and rendered with `astro:assets` `<Image>`.
- `public/` only holds files served verbatim at the root path: favicons. The site is served at `https://cctospelat.com` (GitHub Pages custom domain; `cctospelat.github.io` redirects to it) with no base path.
- Fonts (Sofia Sans for text, Sofia Sans Extra Condensed italic for headings) are self-hosted via Astro's Fonts API (`fonts` in `astro.config.mjs`, `<Font>` in the layout).

### Adding Content

Create the Markdown file in all four language directories (`es/`, `ca/`, `en/`, `fr/`) with the frontmatter required by the schema in `src/content.config.ts`. See README.md for author-facing instructions.

### SEO & AI agents

Generated at build time from the content collections (no manual upkeep):

- `src/pages/llms.txt.ts` → `/llms.txt` (site summary per https://llmstxt.org) and `src/pages/llms-full.txt.ts` → `/llms-full.txt` (all Spanish content as Markdown)
- `src/pages/robots.txt.ts` and `src/pages/sitemap.xml.ts` (with `hreflang` alternates)
- `src/components/StructuredData.astro`: schema.org JSON-LD (`SportsOrganization` + one `SportsEvent` per upcoming race at build time), injected through the layout's `head` slot. Club facts (email, founding year, location) live in `CLUB` in `src/data/site.ts`
- `Layout.astro` emits canonical, `hreflang`, Open Graph and a link to `/llms.txt`

### Deployment

- The public site is deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`
- Netlify only builds the pull request previews (`netlify.toml`); it takes the Node version from `.nvmrc` and pnpm from `packageManager`
