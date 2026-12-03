// input.js — keyboard and tile input for MELTWORD.
// One clear job: turn key presses and tile clicks into state changes.
import { aliveLetters } from "./letters.js";
import { SCREENS, nextRoundOrEnd, startRound, submitWord, shuffleRack, useHint } from "./state.js";
import { render } from "./render.js";

export function attachInput(state, timers) {
  // The bridge render.js calls: window.__meltword.
  window.__meltword = {
    start() {
      startRound(state, 0);
      timers.start();
      render(state);
    },
    submit() {
      if (state.screen !== SCREENS.PLAY) return;
      submitWord(state);
      render(state);
    },
    shuffle() {
      if (state.screen !== SCREENS.PLAY) return;
      shuffleRack(state);
      render(state);
    },
    hint() {
      if (state.screen !== SCREENS.PLAY) return;
      useHint(state);
      render(state);
    },
    next() {
      nextRoundOrEnd(state);
      if (state.screen === SCREENS.PLAY) timers.start();
      render(state);
    },
    again() {
      const fresh = state;
      fresh.score = 0;
      fresh.allFound = [];
      fresh.bestWord = null;
      fresh.bestPoints = 0;
      startRound(fresh, 0);
      timers.start();
      render(fresh);
    },
    pickTile(index) {
      if (state.screen !== SCREENS.PLAY) return;
      const tile = state.rack[index];
      if (!tile || !tile.alive) return;
      const letter = tile.letter;
      // A tile can only be used as many times as it appears on the rack.
      const inRack = aliveLetters(state.rack).filter((l) => l === letter).length;
      const used = [...state.current].filter((l) => l === letter).length;
      if (used >= inRack) {
        state.message = `No more "${letter}" left on the rack.`;
        state.messageKind = "warn";
        render(state);
        return;
      }
      state.current += letter;
      render(state);
    },
  };

  document.addEventListener("keydown", (event) => {
    if (state.screen === SCREENS.HOWTO && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      window.__meltword.start();
      return;
    }
    if (state.screen === SCREENS.ROUND_END && event.key === "Enter") {
      event.preventDefault();
      window.__meltword.next();
      return;
    }
    if (state.screen === SCREENS.GAME_END && event.key === "Enter") {
      event.preventDefault();
      window.__meltword.again();
      return;
    }
    if (state.screen !== SCREENS.PLAY) return;
    if (event.key === "Enter") {
      event.preventDefault();
      submitWord(state);
      render(state);
    } else if (event.key === "Backspace") {
      event.preventDefault();
      state.current = state.current.slice(0, -1);
      render(state);
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      const letter = event.key.toUpperCase();
      const inRack = aliveLetters(state.rack).filter((l) => l === letter).length;
      const used = [...state.current].filter((l) => l === letter).length;
      if (used < inRack && state.current.length < 8) {
        state.current += letter;
        render(state);
      }
    }
  });
}
