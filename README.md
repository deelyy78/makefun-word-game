# MELTWORD — save the letters before they melt

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/deelyy78/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/deelyy78/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game for the make.fun bounty
**"Build a Word Game People Want to Play"** (`u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`).

## The twist: burning letters

Every round hands you one big word as a rack of tiles — **STARLING**,
**GARDENER**, **PIONEERS**. The leftmost meltable letter is **on fire** and
**melts away in seconds**. Build words from the rack before its letters
drip away:

- **Rescue the burning letter** — use it in a word and it freezes forever
  (❄), worth **+5 bonus points**.
- **Shuffle** moves the flame: you choose which letter burns next.
- **Score** = letter values (rare letters pay more) + a bonus for long
  words (5 letters +5, 6 +8, 7 +12, 8 +20).
- A round ends when fewer than 3 letters survive or the clock runs out.
  3 rounds, faster melting each time. Most points earns the title
  **LEXICON KEEPER**.

## How to play

Open `game/index.html` in desktop Chrome — no install, no network, no
account. Type letters on your keyboard or click the tiles, **Enter**
submits, **Backspace** deletes. **Hint** reveals a word (−5 pts, 2 per
round). The how-to-play screen in the game explains the twist, the
rules and the controls.

Screenshot states (deterministic, timers off):
`?shot=start` how-to-play · `?shot=play` mid-round · `?shot=end` final result.

## Files

- `game/index.html` — the page shell
- `game/styles.css` — the ember look (system fonts only)
- `game/src/words.js` — the 3,878-word list and the three round racks
- `game/src/letters.js` — letter values, rack building, word checks, scoring
- `game/src/state.js` — the state machine (rounds, melt, rescue, hints)
- `game/src/render.js` — DOM rendering of every screen
- `game/src/input.js` — keyboard and tile input
- `game/src/shots.js` — deterministic screenshot states
- `game/src/main.js` — bootstrap and clocks
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with `buildDossier` from
  `vendor/makefun-game.ts` (the dossier house's library, unchanged)
- `serve.ts` — tiny local static server for testing (`node serve.ts`)

## Test evidence

- Rack coverage (from the word list): STARLING 122 words, GARDENER 77,
  PIONEERS 154.
- `node main.ts` run twice with different `MAKEFUN_OUTPUT_DIR` values
  writes byte-identical `dossier.json` (see `NOTES.md` for the sha256).
- Headless-Chrome play test: no console errors; typing words, submitting,
  rescuing, shuffling and finishing all three rounds work (see `NOTES.md`).

## License

MIT — see `LICENSE`.
