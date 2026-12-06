// state.js — the whole game state in one plain object, and the only functions that
// change it: starting fresh, scoring, and asking what the player should be doing next.
// Puzzles and rendering read this state but never rewrite it behind its back.

import {
  SCORE_START,
  SCORE_PER_SECOND,
  SCORE_WRONG_USE,
  STARS_THREE,
  STARS_TWO,
} from './config.js';

/** A fresh game: Wren in the cottage, pockets empty, the great lamp dark. */
export function freshState() {
  return {
    screen: 'title', // title | play | victory
    scene: 'cottage',
    wrenX: 640,
    wrenTarget: null, // x the player is walking toward, or null
    pendingAction: null, // { hotspotId } to run once Wren arrives
    inventory: [], // item ids, in pickup order
    selected: null, // item id held in the hand, or null
    hover: null, // hotspot id under the cursor, or null
    mouseX: 640, // last cursor position, in game coordinates
    mouseY: 360,
    dialogue: null, // { speaker, text } shown in the dialogue box
    dialogueUntil: 0, // game clock ms after which the line fades
    flags: {
      oilTaken: false,
      flintTaken: false,
      tobinMet: false,
      lampOiled: false,
      lampLit: false,
      keyTaken: false,
      doorUnlocked: false,
      housingOpen: false,
      wickOiled: false,
      logbookRead: false,
      shipSeen: false,
    },
    startedAt: -1, // game clock ms when play began; -1 means not started yet
    clock: 0, // game clock ms, advanced by the main loop
    moves: 0,
    wrongUses: 0,
    wonAt: 0, // elapsed seconds at the win, or 0
    score: SCORE_START,
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function takeItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

export function elapsedSeconds(state) {
  if (state.startedAt < 0) return 0;
  const end = state.wonAt > 0 ? state.wonAt : state.clock / 1000;
  return Math.max(0, end - state.startedAt / 1000);
}

/** Live score: 1000, minus 2 a second and 15 a wrong use, never below zero. */
export function currentScore(state) {
  return Math.max(
    0,
    SCORE_START - Math.floor(elapsedSeconds(state)) * SCORE_PER_SECOND - state.wrongUses * SCORE_WRONG_USE,
  );
}

export function starsFor(score) {
  if (score >= STARS_THREE) return 3;
  if (score >= STARS_TWO) return 2;
  return 1;
}

/** The one-line objective the top bar shows, so the goal is never a mystery. */
export function currentObjective(state) {
  const f = state.flags;
  if (state.screen === 'victory') return 'The light lives again. The ship is coming home.';
  if (f.wickOiled) return 'Strike the flint — light the great lamp!';
  if (f.housingOpen) return 'Oil the great wick, then light it.';
  if (f.doorUnlocked) return 'Climb to the lamp room and open the great lens.';
  if (f.lampLit) return 'Take the brass key and unlock the lighthouse door.';
  if (f.lampOiled) return 'Light the rusted lamp with your flint.';
  if (f.oilTaken && f.flintTaken) return 'Talk to Old Tobin, then head out to the cliff path.';
  if (f.oilTaken || f.flintTaken) return 'Find the other tool in the cottage: oil and flint.';
  return 'Find oil and flint in the cottage.';
}

/** Which stage the story is in, for dialogue that remembers what happened. */
export function storyStage(state) {
  const f = state.flags;
  if (state.screen === 'victory') return 'won';
  if (f.lampLit) return 'lamp-lit';
  if (f.oilTaken && f.flintTaken) return 'tooled-up';
  return 'start';
}
