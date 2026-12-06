// shots.js — the four staged scenes behind ?shot=start|play|lamp|end, for the
// screenshots. Each one sets the real game state to a fixed moment — title over
// the cottage, mid-play with two items and Tobin talking, the lamp room with the
// wick oiled and ready, and the victory screen — so a screenshot is a frame of a
// game that was really played to that point, and the same query always gives the
// same frame.

import { currentScore, starsFor, takeItem } from './state.js';
import { show } from './puzzles.js';
import { say } from './story.js';

/**
 * Set `state` to the named scene and return the screen to show. Any other name
 * is the title. The clock is frozen at a fixed value so the pulse and the fire
 * draw the same way every time.
 */
export function stageShot(name, state) {
  state.clock = 4200;
  state.mouseX = 640;
  state.mouseY = 360;
  if (name === 'play') {
    state.screen = 'play';
    state.scene = 'cottage';
    state.clock = 44200;
    state.startedAt = 4200; // 40 seconds in: the timer reads 0:40
    takeItem(state, 'oil-can');
    takeItem(state, 'flint');
    state.flags.oilTaken = true;
    state.flags.flintTaken = true;
    state.wrenX = 470;
    state.hover = 'tobin';
    state.mouseX = 630;
    state.mouseY = 320;
    show(state, say('Old Tobin', "Oil and flint — good. The lamp on the cliff path is rusted shut; oil the hinge, then strike your flint. Something brass glints where its light falls."));
    state.dialogueUntil = state.clock + 9000;
    return state.screen;
  }
  if (name === 'lamp') {
    state.screen = 'play';
    state.scene = 'lamp-room';
    state.clock = 124200;
    state.startedAt = 4200; // 2 minutes in: the timer reads 2:00
    takeItem(state, 'oil-can');
    takeItem(state, 'flint');
    takeItem(state, 'brass-key');
    state.flags.oilTaken = true;
    state.flags.flintTaken = true;
    state.flags.lampLit = true;
    state.flags.keyTaken = true;
    state.flags.doorUnlocked = true;
    state.flags.housingOpen = true;
    state.flags.wickOiled = true;
    state.wrenX = 460;
    state.selected = 'flint';
    state.hover = 'lens-housing';
    state.mouseX = 640;
    state.mouseY = 300;
    show(state, say('Wren', 'The wick is oiled. One spark, and the light lives again.'));
    state.dialogueUntil = state.clock + 9000;
    return state.screen;
  }
  if (name === 'end') {
    state.screen = 'victory';
    state.scene = 'lamp-room';
    state.flags.housingOpen = true;
    state.flags.wickOiled = true;
    state.wonAt = 96;
    state.moves = 14;
    state.wrongUses = 0;
    state.startedAt = 1; // non-zero so the elapsed time counts: 96 s, score 808
    state.clock = 4200;
    state.score = currentScore(state);
    state.stars = starsFor(state.score);
    return state.screen;
  }
  state.screen = 'title';
  state.scene = 'cottage';
  state.wrenX = 640;
  return state.screen;
}
