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
- Beginner-focused Three.js 5–1 serve-receive walkthrough: six distinct receive arrangements, three highlighted passers, libero replacements, setter routes, ball flight, and four stages (ready, receive, pass, set). Play/pause, step controls, role tracking, and reduced-motion diagrams are included.
- Receive patterns preserve the S/OH1/MB2/OPP/OH2/MB1 service order while placing players in practical receiving positions. Both outsides and the libero receive; the libero takes the back-row middle’s slot. This is a three-passer teaching variant, not a universal formation. Rotation 1 keeps the outside on the right for the first attack. After serve contact the setter releases; after the pass the hitters transition. Coordinates and timing are illustrative.
- GSAP screen reveals, score feedback and player movement; reduced-motion support.
- Mobile bottom navigation, accessible modal controls, and responsive desktop layouts.

## Data and scope

The app starts with clearly marked sample fixtures, players and season results. Editable data is stored in localStorage on the current browser/device. The season's eight sample match results and win rate are illustrative; roster statistics and training completion respond to edits. Scoring is a local scorekeeping interface, not a shared live broadcast. There is no cross-device sync, team authentication or backend database. The starting lineup is shared across fixtures.

## Structure

- `app/page.tsx`: screens and interactions
- `app/globals.css`: responsive design and shared theme
- `app/court.tsx`: Three.js receive court, projected role labels, GSAP player routes and ball trajectories
- `app/formation.tsx`: guided serve-receive lesson, stages, playback and role explanations
- `app/lib/formation.ts`: service order, six receive layouts, libero replacement and attack transitions
- `tests/formation.test.ts`: rotational order, pairings, receive overlap constraints, passers and stage transitions
- `app/drill-visualization.tsx`: animated training diagrams and step playback
- `app/match-rules.tsx`: house-rule editor
- `app/lib/match.ts`: scoring rules, validation and pure state transitions
- `tests/match.test.ts`: scoring edge cases

Built with the Sites Vinext React starter, Radix/Shadcn primitives and Lucide icons. Fonts: DM Sans and Manrope via Google Fonts, with system fallbacks.
