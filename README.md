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
- Configurable scorekeeping: set point targets, deciding-set target, sets to win, winning margin, optional point cap, presets, point undo, and reset confirmation. The existing 21-point default is preserved.
- Rules are snapshotted per match; changes during a match are saved for the next match and never rewrite existing scores.
- Serving, setting, spiking and blocking tutorials with completion tracking and GSAP-animated, step-by-step movement diagrams; pause, replay, manual navigation and reduced-motion support.
- Mobile-first serve-receive classroom for the **4–2** and **5–1** systems: a top-down SVG court, a system switch, six rotations (swipe the court or tap), and four steps (ready, serve, pass, set) with play/pause and a step scrubber placed right under the court.
- 4–2: two setters opposite each other (S1 sets rotations 1–3, S2 sets 4–6). The front-row setter is highlighted and runs to the target; the back-row setter passes with the rest of the back row; the libero replaces the back-row middle. Rotations 4–6 mirror 1–3, and the lesson says so.
- 5–1: the existing three-passer teaching variant (both outsides and the libero pass; the setter hides and releases on the serve).
- Overlap mode: pick a player to see who they must stay left/right of and in front of/behind before the serve, drawn on the court and written out in plain words. Coordinates and timing are illustrative teaching choices, not universal formations.
- GSAP screen reveals, score feedback and player movement; reduced-motion support.
- Mobile bottom navigation, accessible modal controls, and responsive desktop layouts.

## Data and scope

The app starts with clearly marked sample fixtures, players and season results. Editable data is stored in localStorage on the current browser/device. The season's eight sample match results and win rate are illustrative; roster statistics and training completion respond to edits. Scoring is a local scorekeeping interface, not a shared live broadcast. There is no cross-device sync, team authentication or backend database. The starting lineup is shared across fixtures.

## Structure

- `app/page.tsx`: screens and interactions
- `app/globals.css`: responsive design and shared theme
- `app/court.tsx`: SVG receive court, GSAP player routes, ball flight, overlap guides and swipe-to-rotate
- `app/formation.tsx`: 4–2 / 5–1 switch, rotation strip, step scrubber, coaching card and player inspector
- `app/lib/formation.ts`: both systems' service order, receive layouts, active/resting setter, passers, attack transitions and overlap rules
- `tests/formation.test.ts`: rotational order, pairings, overlap legality in both systems, 4–2 setter handoff and mirroring, passers and stage transitions
- `app/drill-visualization.tsx`: animated training diagrams and step playback
- `app/match-rules.tsx`: house-rule editor
- `app/lib/match.ts`: scoring rules, validation and pure state transitions
- `tests/match.test.ts`: scoring edge cases

Built with the Sites Vinext React starter, Radix/Shadcn primitives and Lucide icons. Fonts: DM Sans and Manrope via Google Fonts, with system fallbacks.
