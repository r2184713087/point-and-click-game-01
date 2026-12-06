// input.js — mouse and keyboard, and nothing else. It translates a click on the
// canvas into a game coordinate, works out what was clicked (inventory slot or
// hotspot), and hands the walk-and-act to the puzzle module. The hover label and
// the pointer cursor live here too, so the cursor always says what answers back.

import { HOTSPOTS, INVENTORY_Y, VIEW_WIDTH, VIEW_HEIGHT } from './config.js';
import { actOn, cursorVerb, hotspotAt } from './puzzles.js';
import { currentScore } from './state.js';

/** Convert a mouse event on the canvas to the game's 1280x720 coordinates. */
export function toGameCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

function inventorySlotAt(state, x, y) {
  if (y < INVENTORY_Y + 36 || y > INVENTORY_Y + 98) return -1;
  for (let i = 0; i < 3; i += 1) {
    const slotX = 20 + i * 162;
    if (x >= slotX && x <= slotX + 150) return i;
  }
  return -1;
}

/**
 * Wire the canvas up. `hooks` is { onSound(name), onWin() }: the main loop owns
 * sound and the victory moment; input only reports what happened.
 */
export function bindInput(canvas, state, hooks) {
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toGameCoords(canvas, event);
    state.mouseX = x;
    state.mouseY = y;
    if (state.screen !== 'play') {
      state.hover = null;
      canvas.style.cursor = 'default';
      return;
    }
    if (y >= INVENTORY_Y) {
      state.hover = null;
      canvas.style.cursor = inventorySlotAt(state, x, y) >= 0 && state.inventory[inventorySlotAt(state, x, y)] ? 'pointer' : 'default';
      return;
    }
    const spot = hotspotAt(state, x, y);
    state.hover = spot ? spot.id : null;
    canvas.style.cursor = spot ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = toGameCoords(canvas, event);
    if (state.screen === 'title') {
      state.screen = 'play';
      state.startedAt = state.clock;
      hooks.onSound('begin');
      return;
    }
    if (state.screen === 'victory') {
      hooks.onRestart();
      return;
    }
    // Inventory first: pick an item up, or put it back down.
    if (y >= INVENTORY_Y) {
      const slot = inventorySlotAt(state, x, y);
      if (slot >= 0 && state.inventory[slot]) {
        const itemId = state.inventory[slot];
        state.selected = state.selected === itemId ? null : itemId;
        hooks.onSound('select');
      }
      return;
    }
    const spot = hotspotAt(state, x, y);
    if (!spot) return;
    // Wren walks to the hotspot first; the action runs on arrival.
    state.wrenTarget = spot.x + spot.w / 2;
    state.pendingAction = { hotspotId: spot.id };
    hooks.onSound('walk');
  });

  window.addEventListener('keydown', (event) => {
    if (state.screen !== 'play') return;
    if (event.key >= '1' && event.key <= '3') {
      const itemId = state.inventory[Number(event.key) - 1];
      if (itemId) {
        state.selected = state.selected === itemId ? null : itemId;
        hooks.onSound('select');
      }
    }
    if (event.key === 'Escape') state.selected = null;
  });
}

/** Called every frame by the main loop: walk Wren toward her target, and run the
 *  waiting action the moment she arrives. Returns a sound name, or null. */
export function stepWalk(state, dtSeconds) {
  if (state.wrenTarget === null) return null;
  const speed = 340 * dtSeconds;
  const dx = state.wrenTarget - state.wrenX;
  if (Math.abs(dx) <= speed) {
    state.wrenX = state.wrenTarget;
    state.wrenTarget = null;
    const action = state.pendingAction;
    state.pendingAction = null;
    if (action) {
      const spot = HOTSPOTS[state.scene].find((s) => s.id === action.hotspotId);
      if (!spot) return null;
      const sound = actOn(state, spot);
      if (sound === 'win') return 'win';
      return sound;
    }
    return null;
  }
  state.wrenX += Math.sign(dx) * speed;
  return null;
}

export { cursorVerb, currentScore };
