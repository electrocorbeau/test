# DJ Set Architect (Next.js)

A full-stack web app that turns a plain text tracklist into a realistic, progression-aware DJ set.

## What it does

1. Parse `Artist - Title` lines from textarea or uploaded `.txt`.
2. Enrich each track with realistic metadata (BPM, Camelot key, energy, mood, genre).
3. Classify tracks into set phases: warm-up, build-up, peak time, cooldown.
4. Generate an ordered set with transition notes using DJ constraints:
   - smooth BPM changes (tries to keep jumps ≤ 5 BPM)
   - harmonic compatibility via Camelot wheel rules
   - vibe consistency (dark / club / chill)
5. Export results as TXT, JSON, or M3U playlist format.

---

## Tech stack

- **Frontend**: Next.js 14 App Router + React + TailwindCSS
- **Backend**: Next.js API Route (`POST /api/generate`)
- **Algorithm**: TypeScript-only DJ planning logic in `lib/dj.ts`
- **Optional extension**: You can plug Spotify / audio analysis APIs later (env support ready)

---

## Project structure

```txt
app/
  api/generate/route.ts      # main set-generation API
  globals.css                # DJ-themed dark UI styles
  layout.tsx
  page.tsx                   # UI: input, analysis table, timeline, exports
lib/
  dj.ts                      # parser, enrichment, set ordering, transitions
  types.ts                   # shared track + set typings
public/
  uploads/                   # reserved for optional file/audio workflows
```

---

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:3000

### Optional env variables

Create `.env.local` from `.env.example`:

```bash
cp .env.example .env.local
```

Current version runs without external APIs; these keys are placeholders for future live metadata integrations.

---

## Example input

```txt
Anyma - Pictures Of You
Mau P - Drugs From Amsterdam
ARTBAT - Horizon
Dom Dolla - Saving Up
Vintage Culture - Weak
```

## Example output (shortened)

- Ordered playlist with BPM/key/energy and transition guidance.
- Explanations for why the order works.
- Suggestions of missing track types to improve progression.

Example transition note:

> transition douce (+/-3 BPM) • mix harmonique compatible • idéal pour relancer le dancefloor

---

## Notes on realism

The app avoids random sorting by combining:

- energy curve planning (low → rising → peak → cooldown)
- BPM smoothing and local swap optimization
- harmonic transition checks via Camelot compatibility
- vibe-aware scoring

This makes the result feel like a practical DJ flow instead of a shuffled list.
