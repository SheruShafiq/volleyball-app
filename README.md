# Rally · Volleyball Team HQ

A mobile-first volleyball app built from [VISION.md](./VISION.md), in plain TypeScript and CSS: no framework and no runtime dependencies. TypeScript checks it and esbuild bundles it; nothing else is installed.

## Run

Requires Node.js 22.13 or newer.

```sh
npm install
npm run dev        # http://localhost:5173, rebuilds and reloads on change
npm run build      # production build in dist/
npm run typecheck
npm test
```

## Features

- Overview with next match, fixture calendar, player totals and training progress.
- Fixture creation and a six-player starting lineup editor.
- Player roster with editable points, aces and blocks.
- Configurable scorekeeping: set point targets, deciding-set target, sets to win, winning margin, optional point cap, presets, point undo, and reset confirmation. The existing 21-point default is preserved.
- Rules are snapshotted per match; changes during a match are saved for the next match and never rewrite existing scores.
- Serving, setting, spiking and blocking tutorials with completion tracking and animated, step-by-step movement diagrams; pause, replay, manual navigation and reduced-motion support.
- Mobile-first serve-receive classroom for the **4–2** and **5–1** systems: a top-down SVG court, a system switch, six rotations (swipe the court or tap), and four steps (ready, serve, pass, set) with play/pause and a step scrubber placed right under the court.
- 4–2: two setters opposite each other (S1 sets rotations 1–3, S2 sets 4–6). The front-row setter is highlighted and runs to the target; the back-row setter passes with the rest of the back row; the libero replaces the back-row middle. Rotations 4–6 mirror 1–3, and the lesson says so.
- 5–1: the existing three-passer teaching variant (both outsides and the libero pass; the setter hides and releases on the serve).
- Overlap mode: pick a player to see who they must stay left/right of and in front of/behind before the serve, drawn on the court and written out in plain words. Coordinates and timing are illustrative teaching choices, not universal formations.
- Screen reveals, score feedback and player movement; reduced-motion support.
- Mobile bottom navigation, accessible modal controls, and responsive desktop layouts.

## Data and scope

The app starts with clearly marked sample fixtures, players and season results. Editable data is stored in localStorage on the current browser/device. The season's eight sample match results and win rate are illustrative; roster statistics and training completion respond to edits. Scoring is a local scorekeeping interface, not a shared live broadcast. There is no cross-device sync, team authentication or backend database. The starting lineup is shared across fixtures.

## Structure

- `src/main.ts`, `src/app.ts`: start-up; header, tab bars and switching between screens
- `src/screens/`: overview, fixtures, team, stats, training and the scorekeeper
- `src/dialogs/`: add a fixture, lineup, player statistics, drill tutorial, match rules, new match
- `src/classroom/`: the serve-receive classroom. `court.ts` draws and animates the SVG court, `classroom.ts` holds the controls and state, `copy.ts` the texts
- `src/training/`: drill diagrams and their step-by-step playback
- `src/ui/`: native `<dialog>` modals, toasts, arrow-key navigation, shared pieces
- `src/lib/formation.ts`: both systems' service order, receive layouts, active/resting setter, passers, attack transitions and overlap rules
- `src/lib/match.ts`: scoring rules, validation and pure state transitions
- `src/state.ts`: app state, saved in localStorage; `src/data.ts`: sample data and drills
- `src/dom.ts`, `src/motion.ts`, `src/icons.ts`: small helpers for DOM elements, Web Animations and inline SVG icons
- `src/analytics.ts`, `src/telemetry.ts`: events, and loading the analytics scripts
- `src/styles/`: plain CSS, bundled in the order listed in `main.css`
- `scripts/build.ts`: the build and the dev server
- `tests/`: rotational order, overlap legality, passers and stage transitions in both systems; scoring edge cases

A screen is a function that gets a `Scope` and returns its elements. It updates those elements in place when state changes (`watch`), and anything it adds to the scope (timers, listeners, animations) is cleaned up when the visitor leaves the screen.

## Deployment

Vercel builds the app as a static site from `vercel.json`: files in `/assets/` have a content hash in their name and are cached for a year, and every response carries the security headers, including a Content Security Policy. A new third-party script, font or API host has to be added there.

Vercel Web Analytics and Speed Insights load in production builds. Google Analytics loads only when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set at build time (in Vercel, or in `.env.local`; see `.env.example`). The name dates from the Next.js version and is kept so existing settings still work.

## Credits

Icons: [Lucide](https://lucide.dev) (ISC; licence in `src/icons.ts`). Fonts: DM Sans and Manrope via Google Fonts, with system fallbacks.
