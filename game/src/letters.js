// letters.js — letter values, rack building and word checks for MELTWORD.
// One clear job: everything about letters and what a word is worth.
import { WORDS } from "./words.js";

// Scrabble-style values: rare letters are worth more, so a long word that
// spends a K or a J beats three easy ones.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

export function letterValue(letter) {
  return LETTER_VALUES[letter] ?? 1;
}

// Length bonus: long words pay extra, so reaching for the 7-letter word
// is worth more than spamming three-letter ones.
export function lengthBonus(length) {
  if (length >= 8) return 20;
  if (length === 7) return 12;
  if (length === 6) return 8;
  if (length === 5) return 5;
  return 0;
}

// Score of a word: letter values + length bonus + rescue bonus when the
// word spends the burning (next-to-melt) letter.
export function scoreWord(word, burningLetter) {
  const upper = word.toUpperCase();
  let points = 0;
  for (const ch of upper) points += letterValue(ch);
  points += lengthBonus(upper.length);
  const rescued = burningLetter !== null && upper.includes(burningLetter);
  if (rescued) points += 5;
  return { points, rescued };
}

// A rack is an array of tile objects: { letter, alive, hot, frozen }.
// `hot` marks the leftmost meltable tile: the next one to melt.
// `frozen` marks a rescued letter: used while it burned, it can never melt.
export function buildRack(source, shuffle) {
  const letters = source.split("");
  const order = shuffle ? shuffledOrder(letters.length) : letters.map((_, i) => i);
  return order.map((i) => ({ letter: letters[i], alive: true, hot: false, frozen: false }));
}

function shuffledOrder(n) {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function aliveTiles(rack) {
  return rack.filter((tile) => tile.alive);
}

export function aliveLetters(rack) {
  return aliveTiles(rack).map((tile) => tile.letter);
}

// The burning letter is the leftmost alive, unfrozen tile. Shuffle the
// rack and a different letter burns: the player chooses what melts next.
export function burningLetter(rack) {
  const meltable = aliveTiles(rack).filter((tile) => !tile.frozen);
  return meltable.length > 0 ? meltable[0].letter : null;
}

// Rescue the burning letter: freeze it so it can never melt.
export function freezeBurning(rack) {
  const meltable = aliveTiles(rack).filter((tile) => !tile.frozen);
  if (meltable.length > 0) meltable[0].frozen = true;
}

// Can this word be spelled from the letters still alive on the rack?
export function fitsRack(word, rack) {
  const counts = {};
  for (const tile of aliveTiles(rack)) counts[tile.letter] = (counts[tile.letter] ?? 0) + 1;
  for (const ch of word.toUpperCase()) {
    if (!counts[ch]) return false;
    counts[ch]--;
  }
  return true;
}

// Why a word is rejected: the game tells the player exactly what went
// wrong, never just "no".
export function rejectReason(word, rack, foundWords) {
  const upper = word.toUpperCase();
  if (upper.length < 3) return "Too short — words need at least 3 letters.";
  if (!/^[A-Z]+$/.test(upper)) return "Letters only — no numbers or symbols.";
  if (foundWords.has(upper)) return `"${upper}" is already saved — find a new one!`;
  if (!fitsRack(upper, rack)) return `"${upper}" needs a letter that already melted.`;
  if (!WORDS.has(word.toLowerCase())) return `"${upper}" is not in the word list — try another.`;
  return null;
}

// Every word the current rack can still make (for hints and for the
// end-of-round "words you missed" list). Sorted longest first.
export function findableWords(rack, foundWords) {
  const out = [];
  for (const word of WORDS) {
    const upper = word.toUpperCase();
    if (upper.length < 3 || foundWords.has(upper)) continue;
    if (fitsRack(upper, rack)) out.push(upper);
  }
  out.sort((a, b) => b.length - a.length || a.localeCompare(b));
  return out;
}
