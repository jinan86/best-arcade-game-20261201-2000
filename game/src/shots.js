// NOVA HARVEST — screenshot staging. A query param (?scene=title,
// ?scene=play, ?scene=action or ?scene=over) poses the game in a
// fixed, deterministic state and freezes the update loop, so the
// screenshots the maker takes are renders of this game's own code in
// a state a player can really reach. No scene param: the game plays
// normally and this module does nothing.

import { VIEW_W, SHIP_Y } from './config.js';
import { makeShard, makeMine, makePowerUp } from './entities.js';

function seedRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function stagedFallers(scene) {
  const rand = seedRandom(scene === 'action' ? 90210 : 4242);
  const list = [];
  if (scene === 'play' || scene === 'action') {
    const shards = scene === 'action' ? 14 : 9;
    for (let i = 0; i < shards; i++) {
      const golden = i === 3;
      list.push(makeShard(90 + rand() * (VIEW_W - 180), 90 + rand() * 380, 0, golden ? 'gold' : 'plain'));
      list[i].vy = 0;
      list[i].spin = rand() * Math.PI * 2;
    }
    const mines = scene === 'action' ? 6 : 3;
    for (let i = 0; i < mines; i++) {
      list.push(makeMine(120 + rand() * (VIEW_W - 240), 60 + rand() * 330, 0));
      list[list.length - 1].vy = 0;
      list[list.length - 1].pulse = rand() * 6;
    }
    if (scene === 'action') {
      list.push(makePowerUp(760, 250, 0, 'shield'));
      list.push(makePowerUp(430, 180, 0, 'magnet'));
    } else {
      list.push(makePowerUp(940, 220, 0, 'shield'));
    }
  }
  return list;
}

export function applyScene(world, params) {
  const scene = params.get('scene');
  if (!scene) return false;
  world.staged = true;
  if (scene === 'title') {
    world.phase = 'title';
    world.score = 0;
    world.lives = 3;
    world.wave = 1;
    world.best = 1840;
    return true;
  }
  if (scene === 'play' || scene === 'action') {
    world.phase = 'playing';
    world.score = scene === 'action' ? 7420 : 1240;
    world.lives = scene === 'action' ? 2 : 3;
    world.wave = scene === 'action' ? 7 : 3;
    world.combo = scene === 'action' ? 14 : 6;
    world.bestCombo = world.combo;
    world.shardsCaught = scene === 'action' ? 168 : 54;
    world.waveShards = scene === 'action' ? 18 : 4;
    world.ship.x = scene === 'action' ? 690 : 560;
    world.ship.vx = 120;
    world.ship.tilt = 0.08;
    world.shield = scene === 'action';
    world.magnetUntil = scene === 'action' ? world.elapsed + 4 : 0;
    world.fallers = stagedFallers(scene);
    world.floaters = [
      { x: 640, y: 250, text: scene === 'action' ? '+50' : '+10', color: scene === 'action' ? '#ffb700' : '#ffe066', life: 0.9, maxLife: 0.9 },
    ];
    return true;
  }
  if (scene === 'over') {
    world.phase = 'over';
    world.score = 5830;
    world.lives = 0;
    world.wave = 6;
    world.combo = 0;
    world.bestCombo = 21;
    world.shardsCaught = 141;
    world.waveShards = 16;
    world.best = 5830;
    world.newBest = true;
    world.overReason = 'Void mine breached the hull.';
    world.ship.x = 640;
    world.fallers = stagedFallers('play').slice(0, 5);
    return true;
  }
  return false;
}

export { SHIP_Y };
