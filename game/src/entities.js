// NOVA HARVEST — the things that fall and drift: star shards, void
// mines, power-up capsules and the spark particles they burst into.
// Factories only; world.js decides when each one appears.

import { VIEW_W, MINE, SHARD } from './config.js';

function jitter(seed) {
  // A tiny deterministic wobble so staged scenes look alive.
  return Math.sin(seed * 12.9898) * 43758.5453 % 1;
}

export function makeShard(x, y, fallSpeed, kind) {
  return {
    kind: 'shard',
    golden: kind === 'gold',
    x,
    y,
    vy: fallSpeed,
    radius: kind === 'gold' ? SHARD.radius + 5 : SHARD.radius,
    spin: Math.random() * Math.PI * 2,
    spinSpeed: 1.6 + Math.random() * 1.4,
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: 1.1 + Math.random() * 0.9,
    drift: (Math.random() - 0.5) * 26,
    caught: false,
    missed: false,
  };
}

export function makeMine(x, y, fallSpeed) {
  return {
    kind: 'mine',
    x,
    y,
    vy: fallSpeed,
    radius: MINE.radius,
    spin: Math.random() * Math.PI * 2,
    spinSpeed: 0.8 + Math.random() * 0.8,
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: 0.7 + Math.random() * 0.6,
    drift: (Math.random() - 0.5) * 20,
    pulse: Math.random() * Math.PI * 2,
    caught: false,
    missed: false,
  };
}

export function makePowerUp(x, y, fallSpeed, type) {
  return {
    kind: 'power',
    type, // 'shield' | 'magnet'
    x,
    y,
    vy: fallSpeed * 0.8,
    radius: 15,
    spin: 0,
    spinSpeed: 2.2,
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: 1.4,
    drift: 0,
    caught: false,
    missed: false,
  };
}

export function makeParticle(x, y, color, speed, life) {
  const angle = Math.random() * Math.PI * 2;
  return {
    x,
    y,
    vx: Math.cos(angle) * speed * (0.4 + Math.random() * 0.6),
    vy: Math.sin(angle) * speed * (0.4 + Math.random() * 0.6) - speed * 0.3,
    color,
    life,
    maxLife: life,
    size: 2 + Math.random() * 3,
  };
}

export function burst(particles, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    particles.push(makeParticle(x, y, color, speed, 0.45 + Math.random() * 0.4));
  }
}

export function spawnX(margin) {
  return margin + Math.random() * (VIEW_W - margin * 2);
}

export function fallSpeedFor(wave, base, perWave) {
  return base + (wave - 1) * perWave;
}

export { jitter };
