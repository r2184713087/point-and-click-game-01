// story.js — every word the game speaks: Tobin's lines (he remembers what you did),
// what Wren says when she looks at things, and what happens when an item meets a hotspot.
// Puzzles never invent their own text; they ask here, so the story stays in one place.

import { hasItem } from './state.js';

/** Say a line: the speaker's name and the words, for the dialogue box. */
export function say(speaker, text) {
  return { speaker, text };
}

/** Old Tobin, the keeper, has a different line for each stage of the story. */
export function tobinLine(state) {
  const f = state.flags;
  if (f.lampLit) {
    return say(
      'Old Tobin',
      'Ha! The path lamp burns again — I can see it from here. The brass key was hiding in its light all along. Take it, and mind the stairs, Wren.',
    );
  }
  if (f.oilTaken && f.flintTaken) {
    return say(
      'Old Tobin',
      "Oil and flint — good. The lamp on the cliff path is rusted shut; oil the hinge, then strike your flint. Something brass glints where its light falls. Now go, the tide won't wait.",
    );
  }
  if (f.oilTaken || f.flintTaken) {
    return say(
      'Old Tobin',
      "One tool is no good without the other, Wren. The oil is by the hearth, the flint by the window. The great lamp won't light itself tonight.",
    );
  }
  return say(
    'Old Tobin',
    "You're late, Wren. The great lamp is dark and a ship waits out there. Take the oil by the hearth and the flint by the window — then come and see me.",
  );
}

/** What Wren says when she simply looks at a hotspot with empty hands. */
export function lookLine(scene, hotspotId, state) {
  const f = state.flags;
  const lines = {
    'oil-can': 'Lamp oil, thick and amber. The cottage smells of it.',
    'flint': 'A grey flint and a steel striker. One spark is enough.',
    'tobin': 'Old Tobin, keeper of this light for forty years. His hands shake, but his eyes do not.',
    'door': 'The door to the cliff path. Cold air slips under it.',
    'rusted-lamp': f.lampOiled
      ? 'The hinge runs smooth now, oiled and waiting for a spark.'
      : 'A rusted lamp on a bent post. The hinge is seized solid — it needs oil before any spark.',
    'brass-key': 'A brass key, warm from the lamplight. It was hiding in the dark all along.',
    'tidepool': 'A tide pool, still as glass. A crab waves one claw at me, unimpressed.',
    'lighthouse-door': f.doorUnlocked
      ? 'The lighthouse door stands open. Salt and cold air pour out.'
      : 'Locked. The keyhole is brass, shaped like a tiny key. Tobin said the key hides where the light falls.',
    'lens-housing': f.housingOpen
      ? 'The great lens stands open, its wick pale and thirsty.'
      : 'The great lens, sealed behind a brass housing. It needs a brass key to open.',
    'logbook': f.logbookRead
      ? "Tobin's handwriting: 'The light is not the lamp. The light is the keeping.'"
      : "The keeper's logbook. The last entry reads: 'The light is not the lamp. The light is the keeping.'",
    'ship-window': f.shipSeen
      ? 'The ship is still out there, waiting for our light. Not long now.'
      : 'Through the glass: a ship, riding low beyond the dark water, waiting for a light that is not there.',
    'back': 'Back the way I came.',
  };
  return say('Wren', lines[hotspotId] ?? 'Nothing more to see here.');
}

/** The result of using an item on a hotspot: { ok, line, effect } where effect is a
 *  short code the puzzle module turns into a state change. */
export function useLine(itemId, hotspotId, state) {
  const f = state.flags;
  const W = (text) => say('Wren', text);
  if (hotspotId === 'rusted-lamp' && itemId === 'oil-can') {
    if (f.lampOiled) return { ok: false, line: W('Already oiled — the hinge runs smooth.') };
    return { ok: true, line: say('Wren', 'Oil on the hinge… there. It moves again.'), effect: 'oil-lamp' };
  }
  if (hotspotId === 'rusted-lamp' && itemId === 'flint') {
    if (!f.lampOiled) return { ok: false, line: W('Sparks bounce off the rust. The hinge needs oil first.') };
    if (f.lampLit) return { ok: false, line: W('It already burns, steady and gold.') };
    return { ok: true, line: say('Wren', 'A spark — and the lamp catches! Light spills across the path… something brass glints in the grass.'), effect: 'light-lamp' };
  }
  if (hotspotId === 'lighthouse-door' && itemId === 'brass-key') {
    if (f.doorUnlocked) return { ok: false, line: W('Already unlocked.') };
    return { ok: true, line: say('Wren', 'The key turns like it was made for this door. The lighthouse is open.'), effect: 'unlock-door' };
  }
  if (hotspotId === 'lens-housing' && itemId === 'brass-key') {
    if (f.housingOpen) return { ok: false, line: W('The housing is already open.') };
    return { ok: true, line: say('Wren', 'The brass lock clicks open. The great lens waits, its wick pale and thirsty.'), effect: 'open-housing' };
  }
  if (hotspotId === 'lens-housing' && itemId === 'oil-can') {
    if (!f.housingOpen) return { ok: false, line: W('The housing is sealed shut. The wick is behind brass.') };
    if (f.wickOiled) return { ok: false, line: W('The wick is already oiled and waiting.') };
    return { ok: true, line: say('Wren', 'Oil soaks into the great wick. One spark, and the light lives again.'), effect: 'oil-wick' };
  }
  if (hotspotId === 'lens-housing' && itemId === 'flint') {
    if (!f.housingOpen) return { ok: false, line: W('The housing is sealed shut. The wick is behind brass.') };
    if (!f.wickOiled) return { ok: false, line: W('A spark on a dry wick is just a spark. It needs oil first.') };
    return { ok: true, line: say('Wren', 'A spark — the great lamp catches, and the whole sea turns to gold!'), effect: 'light-great-lamp' };
  }
  // Everything else: a gentle refusal, never a dead end.
  const refusals = {
    'oil-can': 'Oil here would only make a mess.',
    'flint': 'A spark here would only singe something I like.',
    'brass-key': 'The key does not fit this lock.',
  };
  return { ok: false, line: W(refusals[itemId] ?? "That doesn't work here.") };
}

/** The line when Wren picks an item up. */
export function pickupLine(itemId) {
  if (itemId === 'oil-can') return say('Wren', 'Oil can, full and heavy. One down.');
  if (itemId === 'flint') return say('Wren', 'Flint and striker. Where there is a spark, there is a way.');
  if (itemId === 'brass-key') return say('Wren', 'The brass key! Tobin was right — it was hiding in the light.');
  return say('Wren', 'Taken.');
}

/** Victory text, with the numbers filled in by the main loop. */
export function victoryLines(state, score, stars) {
  return [
    'The great lamp turns, and its beam walks across the black water.',
    'Out on the horizon, the waiting ship answers with three flashes of its own.',
    `Time ${Math.floor(state.wonAt / 60)}:${String(Math.floor(state.wonAt % 60)).padStart(2, '0')}  ·  ${state.moves} moves  ·  Score ${score}  ·  ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`,
    'Old Tobin is already asleep in his chair, smiling. The light is kept.',
  ];
}

export { hasItem };
