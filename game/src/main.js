// main.js — the boot and the frame loop. It owns the canvas, the clock, and the
// screen changes; the rules live in puzzles.js, the words in story.js, the pictures
// in render.js. A ?shot= query stages one of the four screenshot scenes instead
// of starting a fresh game, exactly as the starter's shots do.

import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { bindInput, stepWalk } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { freshState } from './state.js';
import { playSound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

const state = freshState();
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, state);

function restart() {
  const keep = state.clock;
  const next = freshState();
  next.clock = keep;
  Object.assign(state, next);
  state.screen = 'play';
  state.startedAt = state.clock;
}

bindInput(canvas, state, {
  onSound: (name) => playSound(name),
  onRestart: () => {
    playSound('begin');
    restart();
  },
});

let last = performance.now();

/** One frame: advance the clock, walk Wren, and repaint everything. */
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.clock += dt * 1000;
  if (state.screen === 'play') {
    const sound = stepWalk(state, dt);
    if (sound) {
      playSound(sound);
      if (sound === 'win') {
        // The victory screen paints on the next frame from state alone.
      }
    }
  }
  render(ctx, state);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
