// puzzles.js — what happens when Wren reaches a hotspot. The rules, in order:
// a carried item is used first (right tool or a gentle refusal); empty hands take,
// talk, look, or walk through a door. Every action moves the story one honest step
// and never traps the player: a wrong use costs a little score, never the game.

import { HOTSPOTS, useVerb } from './config.js';
import { hasItem, takeItem } from './state.js';
import { lookLine, pickupLine, tobinLine, useLine } from './story.js';

/** The hotspot under a point, or null. Hidden hotspots (the key before its lamp
 *  is lit) cannot be clicked at all. */
export function hotspotAt(state, x, y) {
  for (const spot of HOTSPOTS[state.scene]) {
    if (spot.needs === 'lampLit' && !state.flags.lampLit) continue;
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

/** All clickable hotspots in this scene right now, for the painter's glow. */
export function visibleHotspots(state) {
  return HOTSPOTS[state.scene].filter((spot) => !(spot.needs === 'lampLit' && !state.flags.lampLit));
}

/** The verb the cursor shows over a hotspot with the current hand. */
export function cursorVerb(state, spot) {
  if (!spot) return null;
  if (state.selected) return useVerb(state.selected, spot.id);
  if (spot.kind === 'take') return `Take the ${spot.name}`;
  if (spot.kind === 'talk') return `Talk to ${spot.name}`;
  if (spot.kind === 'look') return `Look at the ${spot.name}`;
  if (spot.kind === 'exit') return `Go through the ${spot.name}`;
  return `Use the ${spot.name}`;
}

/** Wren walks, then this runs on arrival. Returns the sound to play. */
export function actOn(state, spot) {
  state.moves += 1;
  const f = state.flags;
  if (spot.kind === 'exit' && !state.selected) {
    if (spot.id === 'lighthouse-door' && !f.doorUnlocked) {
      show(state, lookLine(state.scene, spot.id, state));
      return 'error';
    }
    state.scene = spot.to;
    state.wrenX = 640;
    state.dialogue = null;
    return 'walk';
  }
  if (spot.kind === 'exit' && state.selected) {
    // A held item meets a door first: the key may open it, anything else is refused.
    const result = useLine(state.selected, spot.id, state);
    state.selected = null;
    if (!result.ok) {
      state.wrongUses += 1;
      show(state, result.line);
      return 'error';
    }
    show(state, result.line);
    applyEffect(state, result.effect);
    return 'success';
  }
  if (spot.kind === 'take') {
    const itemId = spot.id;
    if (hasItem(state, itemId)) return 'none';
    takeItem(state, itemId);
    if (itemId === 'oil-can') f.oilTaken = true;
    if (itemId === 'flint') f.flintTaken = true;
    if (itemId === 'brass-key') f.keyTaken = true;
    show(state, pickupLine(itemId));
    return 'pickup';
  }
  if (spot.kind === 'talk') {
    f.tobinMet = true;
    show(state, tobinLine(state));
    return 'talk';
  }
  if (state.selected) {
    const result = useLine(state.selected, spot.id, state);
    state.selected = null;
    if (!result.ok) {
      state.wrongUses += 1;
      show(state, result.line);
      return 'error';
    }
    show(state, result.line);
    applyEffect(state, result.effect);
    return result.effect === 'light-great-lamp' ? 'win' : 'success';
  }
  if (spot.id === 'logbook') f.logbookRead = true;
  if (spot.id === 'ship-window') f.shipSeen = true;
  show(state, lookLine(state.scene, spot.id, state));
  return 'talk';
}

/** Turn a puzzle effect into a state change. Kept apart from the words on purpose. */
export function applyEffect(state, effect) {
  const f = state.flags;
  if (effect === 'oil-lamp') f.lampOiled = true;
  if (effect === 'light-lamp') f.lampLit = true;
  if (effect === 'unlock-door') {
    f.doorUnlocked = true;
    state.scene = 'lamp-room';
    state.wrenX = 640;
    state.dialogue = null;
  }
  if (effect === 'open-housing') f.housingOpen = true;
  if (effect === 'oil-wick') f.wickOiled = true;
  if (effect === 'light-great-lamp') {
    state.screen = 'victory';
    state.wonAt = state.clock / 1000;
  }
}

/** Put a line in the dialogue box for a few seconds of game time. */
export function show(state, line) {
  state.dialogue = line;
  state.dialogueUntil = state.clock + 9000;
}
