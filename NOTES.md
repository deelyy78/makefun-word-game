# MELTWORD — build + test notes (3 Dec 2026)

Entry for `u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`
("Build a Word Game People Want to Play"). Built by subagent
76deca94-0075-41ae-969f-e09540097cf9. NOT submitted, NOT bundled,
no kit CLI run, no keypair / signature created.

## Game

**MELTWORD** — each round is one big word as a rack (STARLING, GARDENER,
PIONEERS). The leftmost meltable letter burns and melts away on a clock
(14s / 12s / 10s per round). Using the burning letter in a word rescues
it (+5, frozen ❄ forever). Shuffle moves the flame — the player chooses
what melts next. Score = letter values + length bonus (5:+5, 6:+8, 7:+12,
8:+20). 3 rounds, then final score + rank title. 3,878-word list;
rack coverage: STARLING 122 words, GARDENER 77, PIONEERS 154.

## Repo

`~/workspace/makefun/entries/word-game/repo/` — git init + local commit
only, no remote, no push.

- `game/index.html` — 395 bytes
- `game/styles.css` — 7,787 bytes
- `game/src/words.js` — 43,219 bytes (word list + racks)
- `game/src/letters.js` — 4,204 bytes (values, rack, checks, scoring)
- `game/src/state.js` — 5,899 bytes (state machine)
- `game/src/render.js` — 9,164 bytes (DOM rendering)
- `game/src/input.js` — 3,091 bytes (keyboard + tile input)
- `game/src/shots.js` — 3,042 bytes (deterministic screenshot states)
- `game/src/main.js` — 1,916 bytes (bootstrap + clocks)
- `main.ts` — dossier hand-in (pattern from kit starter/main.ts)
- `vendor/makefun-game.ts` — kit library, copied byte-identical
  (sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129)
- `serve.ts` — kit static server (dev only)
- `shots.json` — 1-howto (?shot=start), 2-play (?shot=play), 3-end (?shot=end)

## Screenshots (real headless-Chrome renders, 2026-12-03 ~02:24 WIB)

- `screenshots/1-howto.png` — 1280x800, 167,746 bytes (cover: how-to-play)
- `screenshots/2-play.png` — 1280x800, 136,637 bytes (mid-round, staged:
  STRING +26 rescued, STAIN +14, RING +11, RAIL being typed, A burning 7s)
- `screenshots/3-end.png` — 1280x960, 121,965 bytes (game over, 174 pts,
  LETTER RESCUER, best word PIONEER +31, 9 words)

All ≤ 256 KiB, long side ≤ 1280, short side ≥ 480.

## Chrome play test (headless /opt/meta-chromium/chrome 157, CDP)

Local server `node serve.ts --port 8901` + Chrome launched with the
WebGL domain policy file + `--allow-file-access-from-files`
(the sandbox Chrome blocks http://127.0.0.1 fetches with
ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS, so the game was loaded
via file:// for the test; the game itself makes no network requests).

- How-to screen loads; Start → play; rack shuffled (e.g. ISLRNGTA),
  burning letter shown.
- Real keyboard typing: `STARLING` submitted → +34 (letters 9 + length
  bonus 20 + rescue 5), message "🔥 RESCUED!".
- `SLART` (rack-valid non-word) → `"SLART" is not in the word list — try another.`
- `AT` → "Too short — words need at least 3 letters."
- Duplicate word → `"AGIN" is already saved — find a new one!`
- Shuffle changes rack order; Hint reveals a word (−5 pts, hints 2→1).
- Live melt tick: burning L melted (alive 8→7), flame moved to I,
  message `"L" melted away!`.
- Round clock end → round-end screen → next round → all 3 rounds →
  game-end screen (final score, rank title, best word, all words) →
  Play Again restarts at round 1.
- Console errors: none. Failed requests: none. All requests were
  file:// URLs inside game/ only.

## Gate checks

- `grep -rn -E "https?://|//[a-zA-Z0-9]" game/` → ZERO matches.
- `grep -rn -E "fetch\(|XMLHttpRequest|WebSocket|sendBeacon" game/` → ZERO.
- `node main.ts` with `MAKEFUN_OUTPUT_DIR=/tmp/out1` and `/tmp/out2`:
  both exit 0; `dossier.json` byte-identical.
- dossier.json sha256:
  `5095fc0797210a5ad5602c202105c5664a565090acdf48cb5d905871983ebcb6`
  (660,110 bytes, < 1.5 MiB cap).

## Still needed from parent / side chat (NOT done here)

- Create the GitHub repo under deelyy78 (after competition open
  2026-12-02T19:40:12Z — satisfied), push this commit, submit via the
  side chat before round-1 cutoff 2026-12-04 10:46 WIB (and before the
  2026-12-06 20:00 UTC deadline). No `.makefun/owner.json` needed if the
  repo owner is the linked GitHub login deelyy78; otherwise add it.
- Transcripts: this subagent's session file must be bundled by the
  top-level agent (a Muse subagent cannot attach its own usage rows).
