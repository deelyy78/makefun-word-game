// main.js — bootstrap for MELTWORD.
// One clear job: build the state, start the clocks, stage screenshots.
import { RACKS } from "./words.js";
import { aliveTiles, burningLetter } from "./letters.js";
import { SCREENS, endRound, meltTick, newGame } from "./state.js";
import { render } from "./render.js";
import { attachInput } from "./input.js";
import { stageShot } from "./shots.js";

const state = newGame();
const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");

// The clocks: one tick a second. Melt ticks melt the burning letter;
// the round clock ends the round at zero. Frozen (screenshot) states
// never start the clocks, so a screenshot never changes mid-capture.
const timers = {
  id: null,
  start() {
    this.stop();
    this.id = window.setInterval(() => {
      if (state.screen !== SCREENS.PLAY || state.frozen) return;
      state.timeLeft -= 1;
      state.meltIn -= 1;
      if (state.meltIn <= 0 && state.screen === SCREENS.PLAY) meltTick(state);
      if (state.timeLeft <= 0 && state.screen === SCREENS.PLAY) {
        endRound(state, "Time! The round clock ran out.");
      }
      render(state);
    }, 1000);
  },
  stop() {
    if (this.id !== null) window.clearInterval(this.id);
    this.id = null;
  },
};

// Exposed for automated tests: the live state and its helpers.
window.__meltwordState = state;
window.__meltwordTimers = timers;

attachInput(state, timers);
if (shot) stageShot(state, shot);
render(state);

// Keep the burning letter's countdown visible even between renders.
window.setInterval(() => {
  if (state.screen === SCREENS.PLAY && !state.frozen) {
    const el = document.getElementById("melt-in");
    if (el) el.textContent = `${state.meltIn}s`;
    const timer = document.getElementById("timer");
    if (timer) timer.textContent = `${state.timeLeft}s`;
  }
}, 250);

export { RACKS, aliveTiles, burningLetter };
