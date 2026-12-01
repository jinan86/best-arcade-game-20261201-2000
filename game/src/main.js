// NOVA HARVEST — the game loop and the wiring between the modules.
// main.js owns the frame clock, the phase changes (title -> playing
// -> over -> playing again) and the one canvas the whole game draws on.

import { VIEW_W, VIEW_H } from './config.js';
import { createWorld, resetRun, updateWorld } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { render } from './render.js';
import { applyScene } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const world = createWorld();
const input = createInput(canvas);
const audio = createAudio();
const params = new URLSearchParams(window.location.search);

const staged = applyScene(world, params);

let lastNow = performance.now();
let clock = 0;

function startRun() {
  audio.unlock();
  audio.start();
  resetRun(world);
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  clock += dt;

  if (!staged) {
    audio.unlock();
    const clicked = input.consumeClick();
    const confirmed = input.consumeConfirm();

    if (world.phase === 'title' && (clicked || confirmed)) {
      startRun();
    } else if (world.phase === 'over' && (clicked || confirmed)) {
      startRun();
    } else if (world.phase === 'playing') {
      updateWorld(world, input.state, audio, dt);
    }
    // Title and game-over screens keep their own slow clock for blinking.
    world.elapsed += world.phase === 'playing' ? 0 : dt;
  }

  render(ctx, world, clock);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
