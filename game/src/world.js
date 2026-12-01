// NOVA HARVEST — the game state and its rules. world.js owns the
// ship, the falling things, the score, the combo, the waves and the
// lives; render.js only draws what this file keeps.

import {
  VIEW_W, VIEW_H, FLOOR_Y, SHIP_Y, START_LIVES, SHARDS_PER_WAVE,
  GOLD_BONUS, SHIP, SHARD, MINE, SPAWN, POWER,
} from './config.js';
import { makeShard, makeMine, makePowerUp, burst, spawnX, fallSpeedFor } from './entities.js';

export function createWorld() {
  return {
    phase: 'title', // 'title' | 'playing' | 'over'
    score: 0,
    best: 0,
    lives: START_LIVES,
    wave: 1,
    combo: 0,
    bestCombo: 0,
    shardsCaught: 0,
    waveShards: 0,
    shield: false,
    magnetUntil: 0,
    elapsed: 0,
    spawnTimer: 0.8,
    ship: { x: VIEW_W / 2, vx: 0, tilt: 0 },
    fallers: [],
    particles: [],
    floaters: [], // floating "+10" score popups
    flash: 0, // red vignette timer after a mine hit
    shake: 0, // screen shake timer
    overReason: '',
    newBest: false,
  };
}

export function resetRun(world) {
  world.score = 0;
  world.lives = START_LIVES;
  world.wave = 1;
  world.combo = 0;
  world.bestCombo = 0;
  world.shardsCaught = 0;
  world.waveShards = 0;
  world.shield = false;
  world.magnetUntil = 0;
  world.elapsed = 0;
  world.spawnTimer = 0.7;
  world.ship.x = VIEW_W / 2;
  world.ship.vx = 0;
  world.ship.tilt = 0;
  world.fallers.length = 0;
  world.particles.length = 0;
  world.floaters.length = 0;
  world.flash = 0;
  world.shake = 0;
  world.overReason = '';
  world.newBest = false;
  world.phase = 'playing';
}

function shardValue(world) {
  const step = Math.floor(world.combo / SHARD.comboStep);
  return SHARD.score + step * SHARD.comboBonus;
}

function addFloater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
}

function spawnOne(world) {
  const wave = world.wave;
  const mineChance = Math.min(SPAWN.maxMineChance, SPAWN.mineChance + (wave - 1) * SPAWN.mineChancePerWave);
  const roll = Math.random();
  const x = spawnX(48);
  if (roll < mineChance) {
    world.fallers.push(makeMine(x, -30, fallSpeedFor(wave, MINE.baseFall, MINE.fallPerWave)));
  } else if (roll < mineChance + SPAWN.goldChance) {
    world.fallers.push(makeShard(x, -30, fallSpeedFor(wave, SHARD.baseFall, SHARD.fallPerWave), 'gold'));
  } else if (roll < mineChance + SPAWN.goldChance + SPAWN.powerChance) {
    const type = Math.random() < 0.5 ? 'shield' : 'magnet';
    world.fallers.push(makePowerUp(x, -30, fallSpeedFor(wave, SHARD.baseFall, SHARD.fallPerWave), type));
  } else {
    world.fallers.push(makeShard(x, -30, fallSpeedFor(wave, SHARD.baseFall, SHARD.fallPerWave), 'plain'));
  }
}

function nextGap(world) {
  return Math.max(SPAWN.minGap, SPAWN.baseGap - (world.wave - 1) * SPAWN.gapPerWave);
}

function loseLife(world, audio, reason) {
  if (world.shield) {
    world.shield = false;
    audio.shieldBreak();
    burst(world.particles, world.ship.x, SHIP_Y, '#59d8ff', 22, 260);
    addFloater(world, world.ship.x, SHIP_Y - 40, 'SHIELD DOWN', '#59d8ff');
    return;
  }
  world.lives -= 1;
  world.combo = 0;
  world.flash = 0.55;
  world.shake = 0.4;
  audio.hitMine();
  burst(world.particles, world.ship.x, SHIP_Y, '#ff3b5c', 30, 320);
  if (world.lives <= 0) {
    world.phase = 'over';
    world.overReason = reason;
    if (world.score > world.best) {
      world.best = world.score;
      world.newBest = true;
    }
    audio.gameOver();
  }
}

function catchShard(world, audio, shard) {
  const value = shard.golden ? GOLD_BONUS : shardValue(world);
  world.score += value;
  world.combo += 1;
  world.bestCombo = Math.max(world.bestCombo, world.combo);
  world.shardsCaught += 1;
  world.waveShards += 1;
  const color = shard.golden ? '#ffb700' : '#ffe066';
  burst(world.particles, shard.x, shard.y, color, shard.golden ? 26 : 12, 220);
  addFloater(world, shard.x, shard.y - 14, `+${value}`, color);
  if (shard.golden) {
    audio.goldShard();
    addFloater(world, shard.x, shard.y - 40, 'GOLD RUSH!', '#ffb700');
    // A golden shard shakes the void loose: a burst of mines.
    for (let i = 0; i < POWER.burstMines; i++) {
      const x = spawnX(60);
      world.fallers.push(makeMine(x, -30 - i * 46, fallSpeedFor(world.wave, MINE.baseFall, MINE.fallPerWave)));
    }
  } else {
    audio.catchShard(world.combo);
  }
  if (world.waveShards >= SHARDS_PER_WAVE) {
    world.waveShards = 0;
    world.wave += 1;
    audio.waveUp();
    addFloater(world, VIEW_W / 2, 210, `WAVE ${world.wave}`, '#7fe7ff');
    burst(world.particles, VIEW_W / 2, 200, '#7fe7ff', 30, 300);
  }
}

function catchPower(world, audio, power) {
  if (power.type === 'shield') {
    world.shield = true;
    addFloater(world, power.x, power.y - 14, 'SHIELD UP', '#59d8ff');
  } else {
    world.magnetUntil = world.elapsed + POWER.magnetSeconds;
    addFloater(world, power.x, power.y - 14, 'MAGNET 6s', '#ff7ad9');
  }
  audio.powerUp();
  burst(world.particles, power.x, power.y, power.type === 'shield' ? '#59d8ff' : '#ff7ad9', 18, 240);
}

export function updateWorld(world, input, audio, dt) {
  if (world.phase !== 'playing') return;
  world.elapsed += dt;

  // --- ship steering: keys accelerate, mouse steers directly ---
  const ship = world.ship;
  if (input.mouseX !== null && !input.left && !input.right) {
    const target = input.mouseX;
    const diff = target - ship.x;
    ship.vx = Math.max(-SHIP.maxSpeed, Math.min(SHIP.maxSpeed, diff * 10));
    ship.x += ship.vx * dt;
  } else {
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    ship.vx += dir * SHIP.accel * dt;
    ship.vx -= ship.vx * SHIP.friction * dt;
    ship.vx = Math.max(-SHIP.maxSpeed, Math.min(SHIP.maxSpeed, ship.vx));
    ship.x += ship.vx * dt;
  }
  ship.x = Math.max(SHIP.halfWidth, Math.min(VIEW_W - SHIP.halfWidth, ship.x));
  ship.tilt = Math.max(-0.22, Math.min(0.22, ship.vx / SHIP.maxSpeed * 0.22));

  // --- spawning ---
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    spawnOne(world);
    world.spawnTimer = nextGap(world) * (0.75 + Math.random() * 0.5);
  }

  // --- falling, magnet pull, collisions ---
  const magnetOn = world.elapsed < world.magnetUntil;
  const catchTop = SHIP_Y - 26;
  const catchBottom = SHIP_Y + 30;
  for (const f of world.fallers) {
    f.y += f.vy * dt;
    f.x += Math.sin(f.wobble) * f.drift * dt;
    f.wobble += f.wobbleSpeed * dt;
    f.spin += f.spinSpeed * dt;
    if (f.kind === 'mine') f.pulse += dt * 5;
    if (magnetOn && f.kind === 'shard') {
      const dx = ship.x - f.x;
      f.x += dx * 3.2 * dt;
      f.y += 60 * dt;
    }
    if (f.y > FLOOR_Y + 40) {
      f.missed = true;
      if (f.kind === 'shard') world.combo = 0; // a dropped shard breaks the chain
      continue;
    }
    const withinX = Math.abs(f.x - ship.x) < SHIP.halfWidth + f.radius * 0.6;
    const withinY = f.y > catchTop && f.y < catchBottom;
    if (!withinX || !withinY) continue;
    f.caught = true;
    if (f.kind === 'shard') catchShard(world, audio, f);
    else if (f.kind === 'power') catchPower(world, audio, f);
    else if (f.kind === 'mine') loseLife(world, audio, 'Void mine breached the hull.');
    if (world.phase !== 'playing') break;
  }
  world.fallers = world.fallers.filter((f) => !f.caught && !f.missed);

  // --- particles and popups ---
  for (const p of world.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 320 * dt;
    p.life -= dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
  for (const fl of world.floaters) {
    fl.y -= 46 * dt;
    fl.life -= dt;
  }
  world.floaters = world.floaters.filter((fl) => fl.life > 0);
  if (world.flash > 0) world.flash -= dt;
  if (world.shake > 0) world.shake -= dt;
}

export function shipHitbox() {
  return { y: SHIP_Y };
}

export { VIEW_H };
