import { GameState } from './state.js';
import { World } from './world.js';
import { Renderer } from './render.js';
import { InputHandler } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed')) || 1;

const state = new GameState(seedParam);
const world = new World(state);
const renderer = new Renderer(canvas);
const input = new InputHandler();

if (shotName) {
  stageShot(shotName, state, world);
  renderer.render(state);
} else {
  let lastTime = performance.now();
  const fixedStep = 1 / 60;

  function loop(currentTime) {
    const dt = Math.min(0.1, (currentTime - lastTime) / 1000);
    lastTime = currentTime;

    world.update(fixedStep, input);
    renderer.render(state);
    input.clearTriggers();

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}
