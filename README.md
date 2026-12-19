# Apex Dental & Implant Studio, Stage 2 (P15-S00-H06-N04-M09-F05-O04)

Next.js 14 App Router, strict TypeScript, Tailwind CSS and Framer Motion. Frontend only: no API route, no sitemap.

## Scripts

```bash
npm install
npm run dev        # local preview
npm run typecheck  # tsc --noEmit
npm run lint       # next lint
npm run build      # production build
npm run start      # serve the production build
```

Open the page on a 360px wide phone viewport first.

## Deploy on Vercel

Import this repository at vercel.com/new; Vercel detects Next.js, runs `npm run build` and needs no environment variables. Or run `npx vercel --prod`.

## Structure

- `src/styles/tokens.css`: palette tokens, elevation ladder, view transition and reduced motion rules.
- `src/lib/clinic.ts`, `src/lib/browser.ts`: clinic data, pricing engine, message builders, browser helpers.
- `src/components/studio/StudioProvider.tsx`, `StudioCustomizerPill.tsx`: studio state, boot script target and customizer drawer.
- `src/components/ui/Primitives.tsx`: TactileButton, Segmented, toggles, booking dock, toast host, telemetry loaders.
- `src/components/hero/Hero.tsx`: three hero archetypes (editorial split, swiss ledger, clinical focus) and the triage card.
- `src/components/widgets/DentalTreatmentCalculator.tsx`, `EnamelCrownInspector.tsx`: estimator and layer inspector widgets.
- `src/components/icons/DentalIcons.tsx`: bespoke dental glyphs and schematics.
- `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`: fonts, boot script, provider wrapper and page wiring.

## Pricing assumptions (edit in `src/lib/clinic.ts`)

Starting rates are the Standard tier for one tooth or one arch. The brief gave no multipliers, so these are placeholders:

- `TIER_FACTOR`: implant premium 1.4, root canal + crown premium 1.35
- `ARCH_FACTOR`: aligners both arches 1.8, scaling + whitening both arches 1.5

Estimates round to the nearest 50. Recovery days come from the procedure only.
