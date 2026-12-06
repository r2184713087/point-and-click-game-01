// config.js — every constant and piece of data that shapes The Last Lighthouse:
// the canvas size, the three scenes, their hotspots and the three inventory items.
// Nothing here runs the game; it only describes it, so the other modules can stay small
// and single-purpose. All coordinates are in the game's own 1280x720 space.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const SCENE_HEIGHT = 600;
export const INVENTORY_Y = 604;
export const INVENTORY_HEIGHT = 112;
export const WALK_SPEED = 340; // pixels per second, Wren's unhurried walk
export const SCORE_START = 1000;
export const SCORE_PER_SECOND = 2;
export const SCORE_WRONG_USE = 15;
export const STARS_THREE = 800;
export const STARS_TWO = 600;

export const SCENES = ['cottage', 'path', 'lamp-room'];

export const SCENE_TITLES = {
  'cottage': "The Keeper's Cottage",
  'path': 'The Cliff Path',
  'lamp-room': 'The Lamp Room',
};

// A hotspot is a rectangle the player can click, with a name the cursor shows,
// a draw hint for the painter, and whether it is a way out of the scene.
export const HOTSPOTS = {
  'cottage': [
    { id: 'oil-can', name: 'Oil Can', x: 150, y: 400, w: 150, h: 130, kind: 'take' },
    { id: 'flint', name: 'Flint Striker', x: 920, y: 410, w: 130, h: 110, kind: 'take' },
    { id: 'tobin', name: 'Old Tobin', x: 540, y: 230, w: 180, h: 330, kind: 'talk' },
    { id: 'door', name: 'Door to the Cliff Path', x: 1100, y: 250, w: 130, h: 320, kind: 'exit', to: 'path' },
  ],
  'path': [
    { id: 'rusted-lamp', name: 'Rusted Lamp', x: 300, y: 190, w: 140, h: 380, kind: 'use' },
    { id: 'brass-key', name: 'Brass Key', x: 430, y: 500, w: 90, h: 60, kind: 'take', needs: 'lampLit' },
    { id: 'tidepool', name: 'Tide Pool', x: 690, y: 500, w: 220, h: 100, kind: 'look' },
    { id: 'lighthouse-door', name: 'Lighthouse Door', x: 1010, y: 190, w: 150, h: 390, kind: 'exit', to: 'lamp-room' },
    { id: 'back', name: 'Back to the Cottage', x: 24, y: 36, w: 170, h: 64, kind: 'exit', to: 'cottage' },
  ],
  'lamp-room': [
    { id: 'lens-housing', name: 'The Great Lens', x: 470, y: 130, w: 340, h: 360, kind: 'use' },
    { id: 'logbook', name: "Keeper's Logbook", x: 120, y: 430, w: 170, h: 130, kind: 'look' },
    { id: 'ship-window', name: 'The Ship', x: 900, y: 120, w: 290, h: 250, kind: 'look' },
    { id: 'back', name: 'Back to the Path', x: 24, y: 36, w: 170, h: 64, kind: 'exit', to: 'path' },
  ],
};

// The three inventory items, in the order they join the strip.
export const ITEMS = {
  'oil-can': { name: 'Oil Can', blurb: 'Lamp oil, thick and amber. Smells of the sea.' },
  'flint': { name: 'Flint Striker', blurb: 'A grey flint and a steel striker. One spark is enough.' },
  'brass-key': { name: 'Brass Key', blurb: 'Warm from the lamplight. Cut for a brass lock.' },
};

// What the cursor says when an item is held over a hotspot.
export function useVerb(itemId, hotspotId) {
  if (itemId === 'oil-can' && hotspotId === 'rusted-lamp') return 'Oil the rusted lamp';
  if (itemId === 'flint' && hotspotId === 'rusted-lamp') return 'Strike a spark at the lamp';
  if (itemId === 'brass-key' && hotspotId === 'lighthouse-door') return 'Unlock the lighthouse door';
  if (itemId === 'brass-key' && hotspotId === 'lens-housing') return 'Unlock the lens housing';
  if (itemId === 'oil-can' && hotspotId === 'lens-housing') return 'Oil the great wick';
  if (itemId === 'flint' && hotspotId === 'lens-housing') return 'Light the great lamp';
  return `Use ${ITEMS[itemId].name} here`;
}
