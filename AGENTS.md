# AGENTS.md

Guidance for AI coding agents (and humans) working in this repo. `CLAUDE.md`
imports this file, so this is the single source of truth for project context.

## What this is

**BlindDate** is the registration site + profile pipeline for the **"Blind Date"**
matchmaking dinner at **Bona Ventura Skybar** (a hotel F&B venue) in **Tanjung
Pinang, Indonesia**. A guest scans an offline QR code, lands here, fills a short
form, and receives an AI-summarised profile card over WhatsApp. The event itself
is a multi-course Western dinner where each course is a structured social stage.

The 16-page campaign strategy lives in `Blind Date Campaign Deck.pdf` — read it
for canonical facts (menu packages, the 5-course flow, partnership scheme).

## Stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript** · **Tailwind v4**
  (no `tailwind.config` — design tokens live in `src/app/globals.css` `@theme`).
- **pdfkit** for server-side PDF generation (marked `serverExternalPackages` in
  `next.config.ts` so its bundled font files load correctly — do not remove that).
- External services: **kie.ai Flux Kontext** (photo → cartoon avatar),
  **kie.ai Gemini 3 Flash** (personality summary), **Evolution API** (WhatsApp).

> Next.js 16 has breaking changes vs older versions. Bundled docs live in
> `node_modules/next/dist/docs/` — consult them before assuming an API.

## Commands

```bash
npm run dev        # next dev (Turbopack) on :3000
npm run build      # production build
npm start          # serve the production build
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
```

## The pipeline (read before changing backend code)

`POST /api/register` (`src/app/api/register/route.ts`) → `runPipeline()`
(`src/lib/pipeline.ts`) orchestrates:

1. **Store original photo** privately (`private/uploads/`) — KYC only, never served.
2. **Masked avatar** via `kie.ts` → Flux Kontext image edit. The photo is briefly
   published (`public/tmp-uploads/`) so kie can fetch it by URL, then deleted.
3. **Summary** via `summary.ts` → Gemini 3 Flash (OpenAI-style JSON: `{summary, traits}`).
4. **PDF** via `pdf.ts` (pdfkit) — public-safe one-pager.
5. **WhatsApp** via `evolution.ts` → Evolution API send-document.
6. **Record** written to `private/profiles/<id>.json`; public-safe preview returned.

Each step **degrades to a built-in mock** if its env key is missing, so the app
runs end-to-end with zero config. Add keys in `.env.local` to go live per service.

## Privacy contract (non-negotiable)

- The public-facing profile (PDF, web preview, WhatsApp) may contain **only**:
  masked avatar, age, gender, AI summary + traits.
- **Never** the real name, real photo, or phone number on anything public.
- Real photo + phone live under `private/` (gitignored, not served by Next).
- `public/tmp-uploads/` must always be cleaned up after kie fetches the photo.

## Messaging constraints (critical for any copy/UI)

Tanjung Pinang is conservative — parents/family judge "dating" events. Copy must
read wholesome, respectable, safe. Frame as *meeting new people, a memorable
evening, good food & hospitality*. Never use "hookup", "singles mixer", "swipe".
Tagline: *"Engage. Be yourself. Stay curious."* Audience: 21–40, single,
social-active. See the landing page (`src/components/landing/`) for the tone.

## Design — "Warm Connection" (Google Stitch)

The active design system is **"Warm Connection"** (generated in Google Stitch,
`stitch` MCP, connected in local config). Palette: deep **Berry `#8e2d45`**
(primary), vibrant **Coral `#e88d7d`** (secondary/active), warm **Gold `#f4d06f`**
(selected chips/badges), **Cream `#fef8f4`** + **Blush `#fff0ee`** surfaces,
berry-tinted soft shadows. Font: **Plus Jakarta Sans** (display + body). Tokens
live in `src/app/globals.css` `@theme`. Stitch-generated reference HTML is saved
in `design/stitch-landing.html` and `design/stitch-register.html`. When changing
the visual layer, keep the data flow / API contract / bilingual logic intact.
Stitch MCP tools are namespaced `mcp__stitch__*`.

## Key files

- `src/app/page.tsx` + `src/components/landing/*` — marketing landing page (mobile-first).
- `src/app/register/page.tsx` + `src/components/register/RegisterForm.tsx` — multi-step form.
- `src/app/api/register/route.ts` — pipeline entrypoint (field contract documented inline).
- `src/lib/` — `config`, `types`, `prompts`, `storage`, `kie`, `summary`, `evolution`, `pdf`, `pipeline`.
- `src/app/globals.css` — brand design tokens (Bona Ventura: cream / gold / forest-green).

## Configuring services (`.env.local`, gitignored)

See `.env.example`. Shared kie key powers both Flux Kontext and Gemini.
`KIE_IMAGE_MODEL` = `flux-kontext-pro` | `flux-kontext-max`. `GEMINI_MODEL` is
the path segment in `.../models/<model>:streamGenerateContent` — adjust if kie
renames the model. Evolution needs `EVOLUTION_BASE_URL` + `_API_KEY` + `_INSTANCE`.
