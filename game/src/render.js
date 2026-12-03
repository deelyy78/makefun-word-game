// render.js — draws MELTWORD's screens into the DOM.
// One clear job: turn state into readable HTML. No game rules here.
import { RACKS } from "./words.js";
import { aliveLetters, aliveTiles, burningLetter, letterValue } from "./letters.js";
import { SCREENS, rankTitle } from "./state.js";

const app = document.getElementById("app");
const statusEl = document.getElementById("status");

export function render(state) {
  if (state.screen === SCREENS.HOWTO) app.innerHTML = howtoHtml(state);
  else if (state.screen === SCREENS.PLAY) app.innerHTML = playHtml(state);
  else if (state.screen === SCREENS.ROUND_END) app.innerHTML = roundEndHtml(state);
  else app.innerHTML = gameEndHtml(state);
  statusEl.textContent = state.message || "";
  wireButtons(state);
}

function headerHtml(state, subtitle) {
  const wordsShown = state.screen === SCREENS.GAME_END ? state.allFound.length : state.found.length;
  return `<header class="topbar">
    <div class="brand">🔥 MELTWORD</div>
    <div class="topstat">ROUND <b>${state.roundIndex + 1} / ${RACKS.length}</b></div>
    <div class="topstat">SCORE <b id="score">${state.score}</b></div>
    <div class="topstat">WORDS <b>${wordsShown}</b></div>
    <div class="subtitle">${subtitle}</div>
  </header>`;
}

function howtoHtml(state) {
  return `${headerHtml(state, "a word game where the letters melt")}
  <main class="card howto">
    <h1>🔥 MELTWORD</h1>
    <p class="tagline">Save the words before the letters melt away.</p>
    <div class="twist">
      <h2>✦ THE TWIST — BURNING LETTERS</h2>
      <p>Every rack is one big word (like <b>STARLING</b>). The leftmost letter is
      <b>on fire</b> and <b>melts in seconds</b>. Use it in a word before it drips away
      — a rescue earns <b>+5 bonus points</b>. Tap <b>Shuffle</b> to move the flame
      and choose which letter burns next.</p>
    </div>
    <ol class="rules">
      <li><b>Build words</b> of 3+ letters from the rack. Every word must be in the word list.</li>
      <li><b>Score</b> = letter values + a bonus for long words (5–8 letters pay extra).</li>
      <li><b>Letters melt</b> one by one, left to right. A round ends when fewer than 3 letters are left, or the clock runs out.</li>
      <li><b>3 rounds</b>, harder each time: the melt gets faster. Most points wins the title <b>LEXICON KEEPER</b>.</li>
    </ol>
    <div class="controls">
      <h2>CONTROLS</h2>
      <p><b>Type letters</b> on your keyboard or <b>click the tiles</b> · <b>Enter</b> submits ·
      <b>Backspace</b> deletes · <b>Shuffle</b> moves the flame · <b>Hint</b> reveals a word (−5 pts, 2 per round)</p>
    </div>
    <button id="btn-start" class="bigbtn">▶ &nbsp;START MELTING — PLAY ROUND 1</button>
    <p class="footnote">100% offline · no account · no timer pressure on this screen — take your time, then play.</p>
  </main>`;
}

function playHtml(state) {
  const rackDef = RACKS[state.roundIndex];
  const burning = burningLetter(state.rack);
  const meltPct = Math.max(0, Math.min(100, (state.meltIn / rackDef.meltSeconds) * 100));
  const tiles = state.rack.map((tile, i) => {
    if (!tile.alive) return `<div class="tile melted" title="melted">·</div>`;
    const cls = tile.hot ? "tile hot" : tile.frozen ? "tile frozen" : "tile";
    const flame = tile.hot ? `<span class="flame">🔥</span>` : tile.frozen ? `<span class="flame">❄️</span>` : "";
    return `<button class="${cls}" data-tile="${i}" aria-label="letter ${tile.letter}${tile.hot ? ", burning" : tile.frozen ? ", rescued and frozen" : ""}">
      ${flame}<span class="letter">${tile.letter}</span>
      <span class="value">${letterValue(tile.letter)}</span>
      ${tile.hot ? `<span class="meltbar"><span style="width:${meltPct}%"></span></span>` : ""}
    </button>`;
  }).join("");
  const found = state.found.length === 0
    ? `<li class="empty">No words saved yet — type your first word!</li>`
    : state.found.map((f) => `<li><b>${f.word}</b> <span class="pts">+${f.points}</span>${f.rescued ? ` <span class="rescued">🔥 rescued</span>` : ""}</li>`).join("");
  const msgCls = state.messageKind === "good" ? "msg good" : state.messageKind === "bad" ? "msg bad" : state.messageKind === "warn" ? "msg warn" : "msg info";
  return `${headerHtml(state, "type a word from the rack — save the burning letter!")}
  <main class="card play">
    <div class="playgrid">
      <section class="left">
        <div class="racklabel">YOUR RACK — from <b>${rackDef.source}</b>
          <span class="burning">🔥 burning next: <b>${burning ?? "—"}</b> melts in <b id="melt-in">${state.meltIn}s</b></span>
        </div>
        <div class="rack" id="rack">${tiles}</div>
        <div class="currentbox">
          <div class="currentlabel">YOUR WORD</div>
          <div class="current" id="current-word">${state.current || "&nbsp;"}</div>
          <div class="currenthint">click tiles or type · Enter to submit</div>
        </div>
        <div class="${msgCls}" id="message">${state.message}</div>
        <div class="actions">
          <button id="btn-submit" class="btn primary">✓ SUBMIT WORD (Enter)</button>
          <button id="btn-shuffle" class="btn">🔀 SHUFFLE — move the flame</button>
          <button id="btn-hint" class="btn">💡 HINT (−5 pts, ${state.hintsLeft} left)</button>
        </div>
      </section>
      <aside class="right">
        <div class="clockbox">
          <div class="clocklabel">⏱ ROUND CLOCK</div>
          <div class="clock" id="timer">${state.timeLeft}s</div>
          <div class="clocksub">round ${state.roundIndex + 1} of ${RACKS.length} · melt every ${rackDef.meltSeconds}s</div>
        </div>
        <div class="foundbox">
          <div class="foundlabel">✓ SAVED WORDS — ROUND ${state.roundIndex + 1} <span class="roundscore">+${state.roundScore} pts</span></div>
          <ul class="found" id="found-list">${found}</ul>
        </div>
        <div class="tipbox">💡 <b>Tip:</b> long words pay extra — a 7-letter word earns +12 on top of its letters. Rescue the 🔥 letter for +5 more.</div>
      </aside>
    </div>
  </main>`;
}

function roundEndHtml(state) {
  const words = state.found.length === 0
    ? `<li class="empty">No words saved this round.</li>`
    : state.found.map((f) => `<li><b>${f.word}</b> <span class="pts">+${f.points}</span>${f.rescued ? ` <span class="rescued">🔥 rescued</span>` : ""}</li>`).join("");
  const missed = state.missed.length === 0
    ? "<li class=\"empty\">You found them all!</li>"
    : state.missed.map((w) => `<li><b>${w}</b></li>`).join("");
  const last = state.roundIndex + 1 >= RACKS.length;
  return `${headerHtml(state, "round over")}
  <main class="card end">
    <h1>🧊 ROUND ${state.roundIndex + 1} OVER</h1>
    <p class="tagline">${state.message}</p>
    <div class="bigscore">ROUND SCORE <b>+${state.roundScore}</b> &nbsp;·&nbsp; TOTAL <b>${state.score}</b></div>
    <div class="twocol">
      <section><h2>✓ YOUR WORDS (${state.found.length})</h2><ul class="found">${words}</ul></section>
      <section><h2>💧 WORDS THAT MELTED AWAY</h2><ul class="found">${missed}</ul></section>
    </div>
    <button id="btn-next" class="bigbtn">${last ? "🏆 &nbsp;SEE MY FINAL RESULT" : "▶ &nbsp;NEXT ROUND"}</button>
  </main>`;
}

function gameEndHtml(state) {
  const allWords = state.allFound.map((f) => `<li><b>${f.word}</b> <span class="pts">+${f.points}</span></li>`).join("");
  const title = rankTitle(state.score, state.allFound.length);
  return `${headerHtml(state, "game over — final result")}
  <main class="card end">
    <h1>🏆 GAME OVER</h1>
    <p class="tagline">You played all ${RACKS.length} rounds. The racks have melted — here is what you saved.</p>
    <div class="ranktitle">✦ ${title} ✦</div>
    <div class="bigscore">FINAL SCORE <b>${state.score}</b></div>
    <div class="endstats">
      <div>WORDS SAVED <b>${state.allFound.length}</b></div>
      <div>BEST WORD <b>${state.bestWord ?? "—"}${state.bestWord ? ` (+${state.bestPoints})` : ""}</b></div>
      <div>ROUNDS PLAYED <b>${RACKS.length}</b></div>
    </div>
    <div class="twocol single">
      <section><h2>✓ ALL YOUR WORDS</h2><ul class="found">${allWords || '<li class="empty">No words saved.</li>'}</ul></section>
    </div>
    <button id="btn-again" class="bigbtn">↻ &nbsp;PLAY AGAIN — NEW SHUFFLE</button>
    <p class="footnote">Tip: rescue the 🔥 letter for +5, chase 7-letter words for +12, and shuffle to pick what melts next.</p>
  </main>`;
}

function wireButtons(state) {
  const on = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", fn);
  };
  on("btn-start", () => window.__meltword.start());
  on("btn-submit", () => window.__meltword.submit());
  on("btn-shuffle", () => window.__meltword.shuffle());
  on("btn-hint", () => window.__meltword.hint());
  on("btn-next", () => window.__meltword.next());
  on("btn-again", () => window.__meltword.again());
  for (const tile of document.querySelectorAll("[data-tile]")) {
    tile.addEventListener("click", () => window.__meltword.pickTile(Number(tile.dataset.tile)));
  }
}
