# Bona Ventura — Blind Date

The registration landing page + profile pipeline for the **Blind Date** matchmaking
dinner at **Bona Ventura Skybar**, Tanjung Pinang. Guests scan a QR code, fill a
short form, get their photo turned into a masked cartoon avatar, and receive a
one-page profile card on WhatsApp.

**Built with:** Next.js 16 · React 19 · TypeScript · Tailwind v4 · pdfkit

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000
```

That's it — with no API keys configured, every external step runs in **mock mode**,
so the full flow (form → avatar → summary → PDF → WhatsApp) works end-to-end for
previewing. Add real keys in `.env.local` to go live, one service at a time.

## How it works

```
QR scan  →  Landing (/)  →  Register (/register)  →  POST /api/register
                                                           │
   ┌───────────────────────────────────────────────────────┘
   ▼
 save photo (private) → Flux Kontext avatar → Gemini summary
   → pdfkit one-pager (no name, no phone) → Evolution API → WhatsApp
```

**Privacy:** the public profile (PDF + WhatsApp) shows **only** the masked avatar,
age, gender, and AI summary — never a name, the real photo, or phone number. The
real photo and phone are stored privately for manual staff KYC and verified in
person at the event.

## Configuration

Copy `.env.example` → `.env.local` and fill in what you need:

| Service | Variables | Purpose |
|---|---|---|
| kie.ai (Flux Kontext) | `KIE_API_KEY`, `KIE_IMAGE_MODEL` | photo → masked cartoon avatar |
| kie.ai (Gemini 3 Flash) | `GEMINI_API_KEY` *(defaults to KIE key)* | write the personality summary |
| Evolution API | `EVOLUTION_BASE_URL`, `EVOLUTION_API_KEY`, `EVOLUTION_INSTANCE` | deliver the PDF via WhatsApp |
| This app | `PUBLIC_BASE_URL` | so kie can fetch the temporarily-hosted photo |

## Scripts

```bash
npm run dev        # dev server
npm run build      # production build
npm start          # serve production build
npm run lint       # eslint
npm run typecheck  # type-check only
```

## Deployment with Docker & Portainer

You can deploy **BlindDate** using Docker or Portainer stacks. The container runs internally on port `3000`, so you can bind any random host port (e.g. `38472:3000` or `${HOST_PORT}:3000`).

### 1. Portainer Stack (Recommended)

1. Open **Portainer** → **Stacks** → **Add stack**.
2. Select **Repository** or **Web editor**.
3. Paste the following stack configuration:

```yaml
version: "3.8"

services:
  blinddate:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: blinddate
    ports:
      - "${HOST_PORT:-38472}:3000" # Map a random host port to internal port 3000
    environment:
      - NODE_ENV=production
      - PUBLIC_BASE_URL=https://your-domain.com # Public URL so kie.ai can fetch temp photos
      - KIE_API_KEY=your_kie_key
      - KIE_IMAGE_MODEL=flux-kontext-pro
      - GEMINI_API_KEY=your_gemini_key
      - EVOLUTION_BASE_URL=http://your-evolution-api:8080
      - EVOLUTION_API_KEY=your_evolution_key
      - EVOLUTION_INSTANCE=your_instance_name
      - ADMIN_PASSWORD=your_secure_admin_password
    volumes:
      - private-data:/app/private # Persistent volume for KYC data & profiles
    restart: unless-stopped

volumes:
  private-data:
```

4. Configure your environment variables in the Portainer UI stack environment section.
5. Click **Deploy the stack**.

### 2. Docker CLI

To build and run directly via Docker CLI using a random/custom host port (e.g., `38472`):

```bash
# Build the Docker image
docker build -t blinddate .

# Run with random host port mapping
docker run -d \
  --name blinddate \
  -p 38472:3000 \
  --env-file .env.local \
  -v blinddate-private-data:/app/private \
  --restart unless-stopped \
  blinddate
```

## Project layout

```
src/
  app/
    page.tsx                 # marketing landing page
    register/page.tsx        # multi-step registration form
    api/register/route.ts    # pipeline entrypoint
    globals.css              # brand design tokens (Bona Ventura palette)
    layout.tsx               # Playfair Display + Poppins fonts
  components/
    landing/                 # landing page sections
    register/                # form steps + states
  lib/
    config.ts  types.ts  prompts.ts  storage.ts
    kie.ts     summary.ts   evolution.ts  pdf.ts  pipeline.ts
Blind Date Campaign Deck.pdf # the 16-page strategy deck (source of truth)
```

See `AGENTS.md` for the full architecture, privacy contract, and messaging rules.

