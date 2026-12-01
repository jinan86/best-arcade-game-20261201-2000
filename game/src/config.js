// NOVA HARVEST — tuning constants. One place holds every number the
// rest of the game reads, so balancing a wave never means hunting
// through the update code.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const FLOOR_Y = 648; // the harvest line: the ship's rail
export const SHIP_Y = 596;

export const START_LIVES = 3;
export const SHARDS_PER_WAVE = 25;
export const GOLD_BONUS = 50;

export const SHIP = {
  halfWidth: 46,
  halfHeight: 16,
  accel: 3400,
  maxSpeed: 640,
  friction: 6.5,
};

export const SHARD = {
  baseFall: 150,
  fallPerWave: 16,
  radius: 13,
  score: 10,
  comboStep: 5, // every 5 chained catches the per-shard score grows
  comboBonus: 2,
};

export const MINE = {
  baseFall: 130,
  fallPerWave: 14,
  radius: 17,
};

export const SPAWN = {
  baseGap: 0.62, // seconds between spawns at wave 1
  gapPerWave: 0.045,
  minGap: 0.2,
  mineChance: 0.16, // share of spawns that are mines
  mineChancePerWave: 0.012,
  maxMineChance: 0.34,
  goldChance: 0.05,
  powerChance: 0.045,
};

export const POWER = {
  magnetSeconds: 6,
  burstMines: 3, // mines a golden shard shakes loose
};

export const PALETTE = {
  spaceTop: '#070818',
  spaceBottom: '#0d1030',
  nebulaA: '#1c2a6b',
  nebulaB: '#5b2a86',
  nebulaC: '#0e4d5c',
  rail: '#2a2f66',
  railGlow: '#4d5cff',
  shipHull: '#e8ecff',
  shipTrim: '#ffb347',
  shipGlass: '#7fe7ff',
  shard: '#ffe066',
  shardCore: '#fff6c9',
  gold: '#ffb700',
  goldCore: '#fff3b0',
  mineBody: '#23233a',
  mineSpike: '#8a8fa8',
  mineCore: '#ff3b5c',
  shield: '#59d8ff',
  magnet: '#ff7ad9',
  text: '#f2f4ff',
  dimText: '#9aa3d1',
  danger: '#ff3b5c',
};
