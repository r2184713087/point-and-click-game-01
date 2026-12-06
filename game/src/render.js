// render.js — everything the player sees, painted on one canvas in the game's own
// 1280x720 space: the three scenes, Wren and Old Tobin, the hotspot glow, the
// inventory strip, the dialogue box, and the title and victory overlays.
// No images are loaded; every backdrop is drawn from gradients and shapes.

import { INVENTORY_Y, INVENTORY_HEIGHT, SCENE_TITLES, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { ITEMS } from './config.js';
import { currentObjective, currentScore, elapsedSeconds, starsFor } from './state.js';
import { visibleHotspots, cursorVerb } from './puzzles.js';
import { victoryLines } from './story.js';

const GROUND = { cottage: 545, path: 565, 'lamp-room': 545 };

export function render(ctx, state) {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  if (state.scene === 'cottage') paintCottage(ctx, state);
  else if (state.scene === 'path') paintPath(ctx, state);
  else paintLampRoom(ctx, state);
  paintHotspotGlow(ctx, state);
  drawWren(ctx, state);
  if (state.scene === 'cottage') drawTobin(ctx, state);
  paintTopBar(ctx, state);
  paintInventory(ctx, state);
  paintDialogue(ctx, state);
  paintHoverLabel(ctx, state);
  if (state.screen === 'title') paintTitle(ctx, state);
  if (state.screen === 'victory') paintVictory(ctx, state);
}

// ---- backdrops ----

function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, 600);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_WIDTH, 600);
}

function paintCottage(ctx, state) {
  // Warm wooden walls, a stone hearth with a live fire, a dusk window.
  const wall = ctx.createLinearGradient(0, 0, 0, 600);
  wall.addColorStop(0, '#6b4a2f');
  wall.addColorStop(1, '#4a2f1d');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_WIDTH, 600);
  ctx.fillStyle = '#3d2716';
  for (let x = 0; x < VIEW_WIDTH; x += 128) ctx.fillRect(x, 0, 6, 600);
  // Window with the last of the dusk.
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(880, 110, 190, 220);
  const dusk = ctx.createLinearGradient(0, 120, 0, 320);
  dusk.addColorStop(0, '#e8915a');
  dusk.addColorStop(0.6, '#8e4a6b');
  dusk.addColorStop(1, '#2c2a55');
  ctx.fillStyle = dusk;
  ctx.fillRect(892, 122, 166, 196);
  ctx.fillStyle = '#f5d76e';
  ctx.beginPath();
  ctx.arc(1010, 160, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(968, 122, 8, 196);
  ctx.fillRect(892, 214, 166, 8);
  // Hearth with firelight.
  ctx.fillStyle = '#5a5a5a';
  ctx.fillRect(60, 380, 260, 165);
  ctx.fillStyle = '#33241a';
  ctx.fillRect(110, 430, 160, 115);
  const flame = ctx.createRadialGradient(190, 480, 8, 190, 480, 130);
  flame.addColorStop(0, 'rgba(255,190,80,0.95)');
  flame.addColorStop(0.5, 'rgba(230,110,40,0.45)');
  flame.addColorStop(1, 'rgba(230,110,40,0)');
  ctx.fillStyle = flame;
  ctx.fillRect(60, 350, 260, 195);
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath();
  ctx.moveTo(190, 430);
  ctx.quadraticCurveTo(165, 470, 190, 505);
  ctx.quadraticCurveTo(215, 470, 190, 430);
  ctx.fill();
  // Table and rug, floor.
  ctx.fillStyle = '#7a5233';
  ctx.fillRect(0, 545, VIEW_WIDTH, 55);
  ctx.fillStyle = '#8e5f3c';
  ctx.fillRect(0, 545, VIEW_WIDTH, 8);
  ctx.fillStyle = '#7e2f35';
  ctx.beginPath();
  ctx.ellipse(640, 572, 300, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3a22';
  ctx.fillRect(420, 470, 240, 16);
  ctx.fillRect(440, 486, 14, 60);
  ctx.fillRect(626, 486, 14, 60);
  // The oil can by the hearth, the flint on the sill.
  if (!state.flags.oilTaken) drawOilCan(ctx, 225, 400);
  if (!state.flags.flintTaken) drawFlint(ctx, 955, 400);
  // The door to the cliff path.
  ctx.fillStyle = '#2e1d10';
  ctx.fillRect(1100, 250, 130, 320);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(1112, 262, 106, 296);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(1200, 420, 7, 0, Math.PI * 2);
  ctx.fill();
}

function paintPath(ctx, state) {
  // Dusk over the sea: a low sun, dark cliffs, the lighthouse ahead.
  skyGradient(ctx, [[0, '#3a2b5c'], [0.5, '#8e4a6b'], [0.75, '#e8915a'], [1, '#f5c86e']]);
  ctx.fillStyle = '#f5d76e';
  ctx.beginPath();
  ctx.arc(300, 430, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(245,215,110,0.25)';
  ctx.beginPath();
  ctx.arc(300, 430, 90, 0, Math.PI * 2);
  ctx.fill();
  // Sea with a glittering path of sun.
  ctx.fillStyle = '#274b63';
  ctx.fillRect(0, 470, VIEW_WIDTH, 130);
  ctx.fillStyle = '#f5c86e';
  for (let i = 0; i < 8; i += 1) {
    const y = 480 + i * 14;
    ctx.globalAlpha = 0.5 - i * 0.05;
    ctx.fillRect(240 + (i % 2) * 40, y, 130 - i * 8, 4);
  }
  ctx.globalAlpha = 1;
  // Cliffs and the lighthouse tower.
  ctx.fillStyle = '#3a2f45';
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(0, 380);
  ctx.lineTo(180, 330);
  ctx.lineTo(360, 420);
  ctx.lineTo(520, 600);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.fillRect(1030, 190, 110, 380);
  ctx.fillStyle = '#8e2f35';
  ctx.fillRect(1030, 240, 110, 34);
  ctx.fillRect(1030, 330, 110, 34);
  ctx.fillStyle = '#2c2a55';
  ctx.fillRect(1052, 130, 66, 60);
  ctx.fillStyle = '#f5d76e';
  ctx.fillRect(1062, 142, 46, 36);
  ctx.fillStyle = '#3a2f45';
  ctx.beginPath();
  ctx.moveTo(1042, 130);
  ctx.lineTo(1085, 96);
  ctx.lineTo(1128, 130);
  ctx.closePath();
  ctx.fill();
  // Ground, tide pool, rusted lamp.
  ctx.fillStyle = '#4a3a2c';
  ctx.fillRect(0, 560, VIEW_WIDTH, 40);
  ctx.fillStyle = '#5d4a38';
  ctx.fillRect(0, 560, VIEW_WIDTH, 8);
  ctx.fillStyle = '#2c4a5a';
  ctx.beginPath();
  ctx.ellipse(800, 550, 110, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7ec8d8';
  ctx.beginPath();
  ctx.ellipse(800, 548, 88, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  drawLampPost(ctx, 370, 570, state.flags.lampLit);
  if (state.flags.lampLit && !state.flags.keyTaken) {
    const glow = ctx.createRadialGradient(475, 525, 4, 475, 525, 70);
    glow.addColorStop(0, 'rgba(255,220,120,0.9)');
    glow.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(400, 455, 150, 140);
    drawBrassKey(ctx, 452, 520);
  }
  // Signpost back to the cottage.
  ctx.fillStyle = '#5d3a22';
  ctx.fillRect(100, 60, 10, 60);
  ctx.fillRect(60, 56, 90, 26);
  ctx.fillStyle = '#f5e8c8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Cottage', 68, 74);
}

function paintLampRoom(ctx, state) {
  // Night in the lamp room: deep blue, the great lens in brass, a ship in the window.
  skyGradient(ctx, [[0, '#0e1430'], [0.6, '#1c2a55'], [1, '#2c3a6b']]);
  ctx.fillStyle = '#f5e8c8';
  for (const [x, y, r] of [[120, 90, 2], [240, 140, 1.5], [420, 70, 2], [700, 100, 1.5], [1180, 80, 2], [60, 200, 1.5]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // The ship's window.
  ctx.fillStyle = '#0a0e24';
  ctx.fillRect(900, 120, 290, 250);
  const sea = ctx.createLinearGradient(0, 240, 0, 360);
  sea.addColorStop(0, '#1c2a55');
  sea.addColorStop(1, '#0e1430');
  ctx.fillStyle = sea;
  ctx.fillRect(912, 240, 266, 118);
  ctx.fillStyle = '#f5e8c8';
  ctx.beginPath();
  ctx.moveTo(1000, 300);
  ctx.lineTo(1000, 262);
  ctx.lineTo(1052, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(1024, 300, 8, 18);
  ctx.fillStyle = '#f5d76e';
  ctx.fillText('· · ·', 1000, 250);
  // The great lens: brass housing, glass, and — once lit — the beam.
  const cx = 640;
  ctx.fillStyle = '#6b5a2e';
  ctx.fillRect(cx - 170, 130, 340, 360);
  ctx.fillStyle = '#8e7a3c';
  ctx.fillRect(cx - 150, 150, 300, 320);
  ctx.fillStyle = state.flags.housingOpen ? '#bfe8f0' : '#3a4a5a';
  ctx.beginPath();
  ctx.arc(cx, 310, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8c88e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, 310, 110, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 110, 310);
  ctx.lineTo(cx + 110, 310);
  ctx.moveTo(cx, 200);
  ctx.lineTo(cx, 420);
  ctx.stroke();
  if (state.flags.housingOpen && !state.flags.wickOiled) {
    ctx.fillStyle = '#e8d8b0';
    ctx.fillRect(cx - 8, 380, 16, 40);
  }
  if (state.flags.wickOiled && state.screen !== 'victory') {
    ctx.fillStyle = '#c8a84c';
    ctx.fillRect(cx - 8, 380, 16, 40);
  }
  if (state.screen === 'victory') {
    const beam = ctx.createLinearGradient(cx + 110, 310, VIEW_WIDTH, 260);
    beam.addColorStop(0, 'rgba(255,230,140,0.85)');
    beam.addColorStop(1, 'rgba(255,230,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx + 100, 280);
    ctx.lineTo(VIEW_WIDTH, 200);
    ctx.lineTo(VIEW_WIDTH, 340);
    ctx.lineTo(cx + 100, 340);
    ctx.closePath();
    ctx.fill();
    const glow = ctx.createRadialGradient(cx, 310, 10, cx, 310, 200);
    glow.addColorStop(0, 'rgba(255,240,170,0.95)');
    glow.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 200, 110, 400, 400);
  }
  ctx.fillStyle = '#5d3a22';
  ctx.fillRect(cx - 190, 490, 380, 55);
  // The logbook on its desk.
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(100, 500, 200, 60);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(140, 460, 120, 46);
  ctx.strokeStyle = '#8e2f35';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(200, 460);
  ctx.lineTo(200, 506);
  ctx.stroke();
  ctx.fillStyle = '#5d3a22';
  ctx.fillRect(0, 545, VIEW_WIDTH, 55);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(0, 545, VIEW_WIDTH, 8);
}

// ---- characters and items ----

function drawWren(ctx, state) {
  const x = state.wrenX;
  const y = GROUND[state.scene];
  const facing = state.wrenTarget !== null && state.wrenTarget < x ? -1 : 1;
  // Lantern glow first, so it sits behind her.
  const glow = ctx.createRadialGradient(x + facing * 26, y - 52, 4, x + facing * 26, y - 52, 60);
  glow.addColorStop(0, 'rgba(255,205,110,0.55)');
  glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 60, y - 120, 160, 130);
  // Cloak.
  ctx.fillStyle = '#2f5a4a';
  ctx.beginPath();
  ctx.moveTo(x - 26, y);
  ctx.lineTo(x - 16, y - 78);
  ctx.lineTo(x + 16, y - 78);
  ctx.lineTo(x + 26, y);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#2f5a4a';
  ctx.beginPath();
  ctx.arc(x, y - 88, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(x + facing * 5, y - 86, 11, 0, Math.PI * 2);
  ctx.fill();
  // Scarf and lantern.
  ctx.fillStyle = '#c8542e';
  ctx.fillRect(x - 14, y - 76, 28, 8);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x + facing * 18, y - 62, 14, 20);
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath();
  ctx.arc(x + facing * 25, y - 52, 7, 0, Math.PI * 2);
  ctx.fill();
  // Boots.
  ctx.fillStyle = '#2a1c10';
  ctx.fillRect(x - 20, y - 8, 16, 8);
  ctx.fillRect(x + 6, y - 8, 16, 8);
}

function drawTobin(ctx, state) {
  const x = 630;
  const y = 545;
  // Seated keeper: chair, grey beard, flat cap, pipe smoke curling up.
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(x - 46, 440, 92, 105);
  ctx.fillStyle = '#5d3a22';
  ctx.fillRect(x - 46, 440, 92, 14);
  ctx.fillStyle = '#3a4a5a';
  ctx.beginPath();
  ctx.moveTo(x - 30, y);
  ctx.lineTo(x - 22, y - 70);
  ctx.lineTo(x + 22, y - 70);
  ctx.lineTo(x + 30, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.arc(x, y - 82, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 78);
  ctx.quadraticCurveTo(x, y - 52, x + 12, y - 78);
  ctx.quadraticCurveTo(x, y - 66, x - 12, y - 78);
  ctx.fill();
  ctx.fillStyle = '#3a4a5a';
  ctx.fillRect(x - 17, y - 98, 34, 8);
  const t = state.clock / 1000;
  ctx.strokeStyle = 'rgba(220,220,220,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 70);
  ctx.quadraticCurveTo(x + 34, y - 96 - Math.sin(t * 2) * 4, x + 26, y - 120);
  ctx.stroke();
}

function drawOilCan(ctx, x, y) {
  ctx.fillStyle = '#b8a03c';
  ctx.beginPath();
  ctx.ellipse(x, y, 26, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8e7a2e';
  ctx.fillRect(x + 14, y - 26, 26, 10);
  ctx.fillRect(x - 6, y - 44, 12, 14);
}

function drawFlint(ctx, x, y) {
  ctx.fillStyle = '#8e8e96';
  ctx.beginPath();
  ctx.moveTo(x - 18, y + 8);
  ctx.lineTo(x - 4, y - 14);
  ctx.lineTo(x + 16, y - 6);
  ctx.lineTo(x + 8, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76e';
  ctx.beginPath();
  ctx.arc(x + 22, y - 10, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawBrassKey(ctx, x, y) {
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 12, y);
  ctx.lineTo(x + 34, y);
  ctx.moveTo(x + 26, y);
  ctx.lineTo(x + 26, y + 10);
  ctx.moveTo(x + 34, y);
  ctx.lineTo(x + 34, y + 10);
  ctx.stroke();
}

function drawLampPost(ctx, x, groundY, lit) {
  ctx.fillStyle = '#2e2a30';
  ctx.fillRect(x - 6, 240, 12, groundY - 240);
  ctx.fillStyle = '#2e2a30';
  ctx.beginPath();
  ctx.arc(x, 235, 26, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    const glow = ctx.createRadialGradient(x, 235, 6, x, 235, 120);
    glow.addColorStop(0, 'rgba(255,210,110,0.9)');
    glow.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 120, 115, 240, 240);
    ctx.fillStyle = '#ffdf8e';
    ctx.beginPath();
    ctx.arc(x, 235, 18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#5a4a3a';
    ctx.beginPath();
    ctx.arc(x, 235, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2e2a30';
  ctx.beginPath();
  ctx.moveTo(x - 34, 210);
  ctx.lineTo(x + 34, 210);
  ctx.lineTo(x + 20, 196);
  ctx.lineTo(x - 20, 196);
  ctx.closePath();
  ctx.fill();
}

// ---- interface: glow, top bar, inventory, dialogue ----

function paintHotspotGlow(ctx, state) {
  if (state.screen !== 'play') return;
  const pulse = 0.55 + 0.25 * Math.sin(state.clock / 350);
  for (const spot of visibleHotspots(state)) {
    ctx.strokeStyle = `rgba(255,215,110,${spot.id === state.hover ? 0.95 : pulse})`;
    ctx.lineWidth = spot.id === state.hover ? 4 : 2;
    ctx.setLineDash([10, 6]);
    ctx.strokeRect(spot.x, spot.y, spot.w, spot.h);
    ctx.setLineDash([]);
    // A small sparkle above the hotspot so it reads as usable at a glance.
    ctx.fillStyle = `rgba(255,215,110,${0.7 + 0.3 * Math.sin(state.clock / 300 + spot.x)})`;
    ctx.beginPath();
    ctx.arc(spot.x + spot.w / 2, spot.y - 10, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(10,12,28,0.82)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 44);
  ctx.fillStyle = '#f5e8c8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(SCENE_TITLES[state.scene], 16, 29);
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76e';
  ctx.fillText(currentObjective(state), VIEW_WIDTH / 2, 29);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f5e8c8';
  const time = Math.floor(elapsedSeconds(state));
  ctx.fillText(`Time ${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}   Score ${currentScore(state)}`, VIEW_WIDTH - 16, 29);
  ctx.textAlign = 'left';
}

function paintInventory(ctx, state) {
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, INVENTORY_HEIGHT);
  ctx.fillStyle = '#3d2c18';
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, 4);
  ctx.fillStyle = '#c8a86e';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('INVENTORY — click an item, then click where to use it  ·  keys 1–3 select, Esc puts it away', 20, INVENTORY_Y + 24);
  const slotW = 150;
  const slotH = 62;
  const startX = 20;
  const startY = INVENTORY_Y + 36;
  for (let i = 0; i < 3; i += 1) {
    const x = startX + i * (slotW + 12);
    const itemId = state.inventory[i];
    ctx.fillStyle = itemId && state.selected === itemId ? '#6b4a1f' : '#3a2c1c';
    ctx.fillRect(x, startY, slotW, slotH);
    ctx.strokeStyle = itemId && state.selected === itemId ? '#ffd76e' : '#6b5233';
    ctx.lineWidth = itemId && state.selected === itemId ? 3 : 1;
    ctx.strokeRect(x, startY, slotW, slotH);
    if (itemId) {
      if (itemId === 'oil-can') drawOilCan(ctx, x + 30, startY + 32);
      if (itemId === 'flint') drawFlint(ctx, x + 30, startY + 32);
      if (itemId === 'brass-key') drawBrassKey(ctx, x + 18, startY + 32);
      ctx.fillStyle = '#f5e8c8';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(ITEMS[itemId].name, x + 58, startY + 36);
    } else {
      ctx.fillStyle = '#6b5a44';
      ctx.font = '14px Georgia, serif';
      ctx.fillText('— empty —', x + 40, startY + 36);
    }
  }
  ctx.fillStyle = '#c8a86e';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Wren, keeper-apprentice · the last lighthouse · one night to keep the light', 540, INVENTORY_Y + 78);
}

function paintDialogue(ctx, state) {
  if (!state.dialogue || state.clock > state.dialogueUntil) return;
  const boxY = 470;
  ctx.fillStyle = 'rgba(20,14,8,0.88)';
  ctx.fillRect(90, boxY, VIEW_WIDTH - 180, 118);
  ctx.strokeStyle = '#c8a86e';
  ctx.lineWidth = 2;
  ctx.strokeRect(90, boxY, VIEW_WIDTH - 180, 118);
  ctx.fillStyle = '#ffd76e';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(state.dialogue.speaker, 116, boxY + 30);
  ctx.fillStyle = '#f5e8c8';
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, state.dialogue.text, 116, boxY + 58, VIEW_WIDTH - 232, 24);
}

function paintHoverLabel(ctx, state) {
  if (state.screen !== 'play' || !state.hover) return;
  const spot = visibleHotspots(state).find((s) => s.id === state.hover);
  if (!spot) return;
  const verb = cursorVerb(state, spot);
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(verb).width + 24;
  const x = Math.min(Math.max(8, state.mouseX - w / 2), VIEW_WIDTH - w - 8);
  const y = Math.max(52, state.mouseY - 44);
  ctx.fillStyle = 'rgba(10,12,28,0.9)';
  ctx.fillRect(x, y, w, 30);
  ctx.strokeStyle = '#ffd76e';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, 30);
  ctx.fillStyle = '#ffd76e';
  ctx.fillText(verb, x + 12, y + 20);
}

function paintTitle(ctx, state) {
  ctx.fillStyle = 'rgba(8,10,24,0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = 'rgba(16,12,8,0.92)';
  ctx.fillRect(240, 110, 800, 460);
  ctx.strokeStyle = '#c8a86e';
  ctx.lineWidth = 3;
  ctx.strokeRect(240, 110, 800, 460);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76e';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('The Last Lighthouse', 640, 190);
  ctx.fillStyle = '#f5e8c8';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('A point-and-click tale of one night, one lamp, and a ship waiting in the dark.', 640, 228);
  ctx.font = '18px Georgia, serif';
  ctx.textAlign = 'left';
  const rules = [
    'HOW TO PLAY',
    '·  Click a glowing hotspot — Wren walks over and looks, talks, or picks it up.',
    '·  Click an item in your inventory, then click where to use it.',
    '·  Talk to Old Tobin. He remembers what you have done.',
    '·  Light the great lamp before the night runs out. Score falls with time,',
    '   so be quick — but a wrong use costs 15 points, so think first.',
  ];
  let y = 280;
  for (const line of rules) {
    ctx.fillStyle = line === 'HOW TO PLAY' ? '#ffd76e' : '#f5e8c8';
    ctx.font = line === 'HOW TO PLAY' ? 'bold 18px Georgia, serif' : '18px Georgia, serif';
    ctx.fillText(line, 290, y);
    y += 34;
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76e';
  ctx.font = 'bold 22px Georgia, serif';
  const blink = 0.6 + 0.4 * Math.sin(state.clock / 400);
  ctx.globalAlpha = blink;
  ctx.fillText('Click anywhere to begin', 640, 530);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function paintVictory(ctx, state) {
  const score = currentScore(state);
  const stars = starsFor(score);
  ctx.fillStyle = 'rgba(8,10,24,0.6)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = 'rgba(16,12,8,0.94)';
  ctx.fillRect(290, 120, 700, 440);
  ctx.strokeStyle = '#ffd76e';
  ctx.lineWidth = 3;
  ctx.strokeRect(290, 120, 700, 440);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76e';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('The Light Lives Again!', 640, 190);
  ctx.fillStyle = '#f5e8c8';
  ctx.font = '18px Georgia, serif';
  const lines = victoryLines(state, score, stars);
  let y = 240;
  for (const line of lines) {
    ctx.fillText(line, 640, y);
    y += 34;
  }
  ctx.fillStyle = '#ffd76e';
  ctx.font = '44px Georgia, serif';
  ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), 640, y + 30);
  ctx.font = 'bold 20px Georgia, serif';
  const blink = 0.6 + 0.4 * Math.sin(state.clock / 400);
  ctx.globalAlpha = blink;
  ctx.fillText('Click anywhere to play again', 640, y + 80);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let row = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, row);
      line = word;
      row += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, row);
}
