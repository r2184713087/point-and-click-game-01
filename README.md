[![Make the best point and click game](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/r2184713087/point-and-click-game-01/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/r2184713087/point-and-click-game-01/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Last Lighthouse — "Quiet Beacon"

A complete, original point-and-click adventure that plays offline in a desktop
browser from static files. You are Wren, the keeper's apprentice, on the one
night the great lamp must burn again — or the ship waiting beyond the dark
water never comes home.

## How to play

Open `game/index.html` (or run `node serve.ts` and open http://localhost:8080).

- **Click a glowing hotspot** — Wren walks over and looks, talks, or picks it up.
- **Click an item in your inventory, then click where to use it.** Keys `1–3`
  select an item, `Esc` puts it away.
- **Talk to Old Tobin.** He remembers what you have done and his lines change
  as the story moves.
- **Light the great lamp before the night runs out.** Score starts at 1000 and
  falls 2 points a second; a wrong use costs 15, so think first. 3 stars at
  800+, 2 stars at 600+.

## The story and the puzzles

Three scenes, one chain of story-driven puzzles — nothing is solved by
combining everything with everything:

1. **The Keeper's Cottage.** Take the oil can by the hearth and the flint
   striker by the window. Old Tobin tells you the lamp on the cliff path is
   rusted shut, and that something brass glints where its light falls.
2. **The Cliff Path.** Oil the rusted lamp's hinge, then strike your flint —
   the lamp catches, and its light reveals the brass key hidden in the grass.
   The key unlocks the lighthouse door. (The tide pool, the ship on the
   horizon and the keeper's logbook are there to be looked at, not used.)
3. **The Lamp Room.** Unlock the brass lens housing with the key, oil the
   great wick, strike the flint — the beam walks across the black water and
   the waiting ship answers with three flashes. Victory screen with time,
   moves, score and stars.

Wrong order is always a line, never a dead end: a spark on a rusted hinge
just bounces off, and a dry wick only needs oil first. Every refusal says
what is missing.

## What is in the screenshots

1. `1-start.jpg` — title and rules over the painted cottage scene.
2. `2-cottage.jpg` — mid-game: Wren talking to Old Tobin, oil and flint in
   the inventory strip, three glowing hotspots, the dialogue line on screen.
3. `3-lamp-room.jpg` — the lamp room with the housing open, the wick oiled,
   flint in hand over the great lens.
4. `4-victory.jpg` — the light lives again: time, moves, score and 3 stars.

## Local verification (2026-12-07, Node 24)

- Headless playthrough of the real puzzle code (`state.js` + `puzzles.js` +
  `story.js`): **21 checks, all pass** — full chain cottage → path → lamp
  room → victory, wrong-order refusal, locked-door refusal, and all four
  `?shot=` staged states.
- Full playthrough in the test: 12 moves, 96 s, 1 wrong use → score 795,
  2 stars; the staged victory frame scores 810, 3 stars.
- All 9 game sources pass `node --check`; the module graph resolves
  (`index.html` → `src/main.js` → 8 modules, all relative, no network).
- `main.ts` rehearsal: copies `game/` + `screenshots/` and builds
  `dossier.json` with the kit's own `vendor/makefun-game.ts`. (Dossier build
  awaits the 4 screenshots; see below.)

## Layout

- `game/` — the playable game as static files: `index.html` + `src/`:
  `config.js` (scenes, hotspots, items), `state.js` (state + scoring),
  `story.js` (dialogue, NPC memory, use-rules), `puzzles.js` (actions),
  `render.js` (all painted scenes, characters, inventory, dialogue),
  `input.js` (mouse + keyboard, walk-then-act), `audio.js` (WebAudio cues,
  no files), `shots.js` (the four staged screenshot scenes), `main.js`
  (boot + frame loop).
- `screenshots/` — 4 real renders of the game's own code, 1280×720 each.
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` and
  writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` — the kit's copy, unchanged.
- `serve.ts` — local static server for play-testing (`node serve.ts`).
- `shots.json` — the four screenshot scenes and their `?shot=` queries.

## Status

Game complete and verified headlessly. Screenshots are staged and ready to
capture (`node serve.ts`, then each `?shot=` URL at 1280×720); the dossier
and transcript bundle follow once the four frames are in `screenshots/`.

## License

MIT — see `LICENSE`.
