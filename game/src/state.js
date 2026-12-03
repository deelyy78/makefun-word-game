// state.js — the game state machine for MELTWORD.
// One clear job: hold the state and move it between screens and rounds.
// Rendering lives in render.js, input in input.js, rules in letters.js.
import { RACKS } from "./words.js";
import { aliveTiles, buildRack, burningLetter, findableWords, freezeBurning, rejectReason, scoreWord } from "./letters.js";

export const SCREENS = { HOWTO: "howto", PLAY: "play", ROUND_END: "round-end", GAME_END: "game-end" };

export function rankTitle(totalScore, wordsFound) {
  if (totalScore >= 300) return "LEXICON KEEPER";
  if (totalScore >= 200) return "WORDSMITH";
  if (totalScore >= 120) return "LETTER RESCUER";
  if (wordsFound >= 8) return "WORD HUNTER";
  return "APPRENTICE MELTER";
}

export function newGame() {
  return {
    screen: SCREENS.HOWTO,
    roundIndex: 0,
    rack: [],
    current: "",
    found: [],
    foundSet: new Set(),
    allFound: [],
    score: 0,
    roundScore: 0,
    bestWord: null,
    bestPoints: 0,
    meltIn: 0,
    timeLeft: 0,
    hintsLeft: 2,
    hint: null,
    message: "",
    messageKind: "",
    missed: [],
    frozen: false, // true while a screenshot state is staged (timers off)
  };
}

// Start a round: fresh rack from the round's source word, melt clock and
// round clock armed. The rack is shuffled so the burning letter differs
// every play.
export function startRound(state, roundIndex, shuffle = true) {
  const rackDef = RACKS[roundIndex];
  state.roundIndex = roundIndex;
  state.rack = buildRack(rackDef.source, shuffle);
  state.current = "";
  state.found = [];
  state.foundSet = new Set();
  state.roundScore = 0;
  state.meltIn = rackDef.meltSeconds;
  state.timeLeft = rackDef.roundSeconds;
  state.hintsLeft = 2;
  state.hint = null;
  state.message = `Round ${roundIndex + 1}: save words from ${rackDef.source} before it melts!`;
  state.messageKind = "info";
  state.screen = SCREENS.PLAY;
  markHot(state);
}

export function markHot(state) {
  for (const tile of state.rack) tile.hot = false;
  const meltable = aliveTiles(state.rack).filter((tile) => !tile.frozen);
  if (meltable.length > 0) meltable[0].hot = true;
}

// One melt tick: the burning (leftmost meltable) letter melts away. The
// melt clock resets; the round ends when fewer than 3 letters survive.
// If every surviving letter is frozen, nothing melts this tick.
export function meltTick(state) {
  const meltable = aliveTiles(state.rack).filter((tile) => !tile.frozen);
  state.meltIn = RACKS[state.roundIndex].meltSeconds;
  if (meltable.length === 0) {
    state.message = "Every letter is frozen — nothing left to melt!";
    state.messageKind = "info";
    return;
  }
  const victim = meltable[0];
  victim.alive = false;
  victim.hot = false;
  state.message = `"${victim.letter}" melted away! Shuffle to choose what burns next.`;
  state.messageKind = "warn";
  markHot(state);
  if (aliveTiles(state.rack).length < 3) endRound(state, "The rack melted down to dust.");
}

export function submitWord(state) {
  const word = state.current.trim().toUpperCase();
  if (word.length === 0) return;
  const reason = rejectReason(word, state.rack, state.foundSet);
  if (reason) {
    state.message = reason;
    state.messageKind = "bad";
    state.current = "";
    return;
  }
  const burning = burningLetter(state.rack);
  const { points, rescued } = scoreWord(word, burning);
  if (rescued) freezeBurning(state.rack);
  state.found.push({ word, points, rescued });
  state.allFound.push({ word, points, rescued });
  state.foundSet.add(word);
  state.score += points;
  state.roundScore += points;
  if (points > state.bestPoints) {
    state.bestPoints = points;
    state.bestWord = word;
  }
  state.message = rescued
    ? `🔥 RESCUED! "${word}" +${points} — you saved the burning ${burning} just in time!`
    : `Nice! "${word}" +${points} points.`;
  state.messageKind = "good";
  state.current = "";
  state.hint = null;
}

export function shuffleRack(state) {
  // Shuffle the alive tile objects among the alive positions, so a frozen
  // (rescued) letter keeps its frozen flag wherever it lands, and melted
  // slots stay where they are. The flame lands on the new leftmost
  // meltable tile: the player picks what burns next.
  const aliveIdx = state.rack.map((tile, i) => (tile.alive ? i : -1)).filter((i) => i >= 0);
  const tiles = aliveIdx.map((i) => state.rack[i]);
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  aliveIdx.forEach((pos, k) => { state.rack[pos] = tiles[k]; });
  markHot(state);
  state.message = "Shuffled — the flame moved to a new letter.";
  state.messageKind = "info";
}

export function useHint(state) {
  if (state.hintsLeft <= 0) {
    state.message = "No hints left this round.";
    state.messageKind = "warn";
    return;
  }
  const options = findableWords(state.rack, state.foundSet);
  if (options.length === 0) {
    state.message = "No words left to hint at — the rack is spent.";
    state.messageKind = "warn";
    return;
  }
  const pick = options[Math.floor(Math.random() * Math.min(options.length, 12))];
  state.hintsLeft--;
  state.score = Math.max(0, state.score - 5);
  state.roundScore = Math.max(0, state.roundScore - 5);
  state.hint = `💡 Hint: try "${pick}" (${pick.length} letters) — cost 5 points.`;
  state.message = state.hint;
  state.messageKind = "info";
}

export function endRound(state, why) {
  state.missed = findableWords(state.rack, state.foundSet).slice(0, 8);
  state.message = why;
  state.screen = SCREENS.ROUND_END;
}

export function nextRoundOrEnd(state) {
  if (state.roundIndex + 1 < RACKS.length) {
    startRound(state, state.roundIndex + 1);
  } else {
    state.screen = SCREENS.GAME_END;
  }
}

export function totalFindable(state) {
  return findableWords(state.rack, new Set()).length;
}
