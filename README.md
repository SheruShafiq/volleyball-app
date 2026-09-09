# Rally · Volleyball Team HQ

A mobile-first React + TypeScript application built from [VISION.md](./VISION.md).

## Run

Requires Node.js 22.13 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:5173.

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

## Features

- Overview with next match, fixture calendar, player totals and training progress.
- Fixture creation and a six-player starting lineup editor.
- Player roster with editable points, aces and blocks.
- Best-of-five scorekeeping, two-point margins, deciding sets to 15, point undo, and reset confirmation.
- Serving, setting, spiking and blocking tutorials with completion tracking.
- Lazy-loaded Three.js court with animated clockwise rotations and pointer interaction.
- GSAP screen reveals, score feedback and player movement; reduced-motion support.
- Mobile bottom navigation, accessible modal controls, and responsive desktop layouts.

## Data and scope

The app starts with clearly marked sample fixtures, players and season results. Editable data is stored in localStorage on the current browser/device. The season's eight sample match results and win rate are illustrative; roster statistics and training completion respond to edits. Scoring is a local scorekeeping interface, not a shared live broadcast. There is no cross-device sync, team authentication or backend database. The starting lineup is shared across fixtures.

## Structure

- `app/page.tsx`: screens and interactions
- `app/globals.css`: responsive design and shared theme
- `app/court.tsx`: disposable Three.js scene and GSAP rotations
- `app/lib/match.ts`: pure scoring state transitions
- `tests/match.test.ts`: scoring edge cases

Built with the Sites Vinext React starter, Radix/Shadcn primitives and Lucide icons. Fonts: DM Sans and Manrope via Google Fonts, with system fallbacks.
