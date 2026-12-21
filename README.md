# The Cartographer's Vault

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/line-gram/cartographers-vault/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/line-gram/cartographers-vault/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

An original point-and-click escape room in a single frame, built for
make.fun's best escape room game bounty.

You wake in the vault of E. Vane, cartographer of impossible skies. The door
has **three locks** — a keypad, a star-dial and an iron keyhole — and the
room, politely, holds every answer:

- a clue hidden in plain sight: the painting *Four Skies*, hung where
  everyone can see it and counted by almost no one;
- three gilded book spines on the top shelf, whose symbols set the dial;
- a chain of small kindnesses: rug → brass key → drawer → note and
  screwdriver → vent → the heavy iron key.

## Play

Serve `game/` with any static server, or run `node serve.ts` and open
http://localhost:8080. No build step, no network requests, no assets —
every pixel is canvas code and every sound is synthesized WebAudio.

- **Mouse**: click the room to search it; click inventory items to hold or
  read them; hover names what you are looking at.
- **Keyboard**: `H` hint (once the room has stalled), `Esc` close a
  close-up, digits / `Enter` / `Backspace` on the keypad, `R` to replay
  after escaping.
- The desk lamp is clickable. Starlight helps counting.

Screenshot presets for the dossier live at `?shot=cover|keypad|dial|escape`;
each one puts the real game into a real mid-play state.

## Layout

- `game/src/config.js` — layout, puzzle answers, item catalogue
- `game/src/state.js` — game state and progress helpers
- `game/src/art.js` — the room, drawn in canvas vector shapes
- `game/src/panels.js` — close-ups: keypad, star-dial, painting, shelf, note
- `game/src/puzzles.js` — the chain of locks and clues
- `game/src/hud.js` — title bar, inventory tray, narrator line, escape card
- `game/src/input.js` — mouse/keyboard routing
- `game/src/audio.js` — synthesized clicks, turns and chimes
- `game/src/shots.js` — screenshot presets
- `main.ts` — hand-in program: copies `game/` + `screenshots/` out and
  writes `dossier.json` via `vendor/makefun-game.ts`

MIT licensed. Original idea, art, sounds and names.
