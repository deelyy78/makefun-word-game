// shots.js — deterministic screenshot states for MELTWORD.
// One clear job: stage the exact screens the screenshots show, with no
// timers running and no randomness, so a screenshot is reproducible.
// ?shot=start  -> how-to-play screen (the cover)
// ?shot=play   -> a round in progress, words saved, a letter burning
// ?shot=end    -> the final result screen
import { RACKS } from "./words.js";
import { SCREENS, rankTitle } from "./state.js";

// Fixed mid-round state: round 1 (STARLING). The backstory is consistent
// with the live rules: STRING rescued S (S is frozen ❄), T has melted,
// A burns next with 7s on the clock, and RAIL is being typed.
export function stageShot(state, shot) {
  state.frozen = true;
  if (shot === "play") {
    state.screen = SCREENS.PLAY;
    state.roundIndex = 0;
    state.rack = RACKS[0].source.split("").map((letter) => ({ letter, alive: true, hot: false, frozen: false }));
    state.rack[0].frozen = true; // S was rescued by STRING
    state.rack[1].alive = false; // T melted
    state.rack[2].hot = true; // A burns next
    state.current = "RAIL";
    state.found = [
      { word: "STRING", points: 26, rescued: true },
      { word: "STAIN", points: 14, rescued: false },
      { word: "RING", points: 11, rescued: false },
    ];
    state.foundSet = new Set(state.found.map((f) => f.word));
    state.allFound = [...state.found];
    state.score = 51;
    state.roundScore = 51;
    state.bestWord = "STRING";
    state.bestPoints = 26;
    state.meltIn = 7;
    state.timeLeft = 64;
    state.hintsLeft = 2;
    state.message = `🔥 RESCUED! "STRING" +26 — you saved the burning S just in time!`;
    state.messageKind = "good";
  } else if (shot === "end") {
    state.screen = SCREENS.GAME_END;
    state.roundIndex = 2;
    state.rack = [];
    state.found = [
      { word: "PIONEER", points: 31, rescued: true },
      { word: "PERSON", points: 19, rescued: false },
      { word: "SIREN", points: 12, rescued: false },
    ];
    state.allFound = [
      { word: "STRING", points: 26, rescued: true },
      { word: "STAIN", points: 14, rescued: false },
      { word: "RING", points: 11, rescued: false },
      { word: "GARDEN", points: 22, rescued: true },
      { word: "DANGER", points: 24, rescued: false },
      { word: "RANGE", points: 15, rescued: false },
      { word: "PIONEER", points: 31, rescued: true },
      { word: "PERSON", points: 19, rescued: false },
      { word: "SIREN", points: 12, rescued: false },
    ];
    state.foundSet = new Set(state.allFound.map((f) => f.word));
    state.score = 174;
    state.roundScore = 62;
    state.bestWord = "PIONEER";
    state.bestPoints = 31;
    state.meltIn = 0;
    state.timeLeft = 0;
    state.hintsLeft = 0;
    state.message = "The racks have melted — here is what you saved.";
    state.messageKind = "info";
  } else {
    // start: the how-to-play screen, untouched.
    state.screen = SCREENS.HOWTO;
    state.roundIndex = 0;
    state.score = 0;
  }
  return state;
}

export { rankTitle };
