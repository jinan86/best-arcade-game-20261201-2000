// NOVA HARVEST — every pixel the player sees. Canvas 2D only, no
// images: the nebula, the ship, the shards, the mines and the HUD are
// all drawn from code so the game needs no asset files at all.

import { VIEW_W, VIEW_H, FLOOR_Y, SHIP_Y, SHIP, PALETTE } from './config.js';

const STARS = [];
for (let i = 0; i < 130; i++) {
  STARS.push({
    x: (i * 97.3) % VIEW_W,
    y: (i * 57.7) % 560,
    r: 0.6 + ((i * 13) % 10) / 10,
    tw: (i * 7) % 6,
  });
}

function drawStar(ctx, x, y, r, rot, color, core) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.42;
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fillStyle = core;
  ctx.fill();
  ctx.restore();
}

function drawBackground(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, PALETTE.spaceTop);
  grad.addColorStop(1, PALETTE.spaceBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Three slow nebula blobs, drifting with time.
  const blobs = [
    { x: 260 + Math.sin(t * 0.05) * 24, y: 150, r: 260, c: PALETTE.nebulaA },
    { x: 1020 + Math.cos(t * 0.04) * 30, y: 300, r: 300, c: PALETTE.nebulaB },
    { x: 640, y: 560 + Math.sin(t * 0.06) * 18, r: 340, c: PALETTE.nebulaC },
  ];
  for (const b of blobs) {
    const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    g.addColorStop(0, b.c + '55');
    g.addColorStop(1, b.c + '00');
    ctx.fillStyle = g;
    ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
  }

  for (const s of STARS) {
    const a = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.7 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#dfe6ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawRail(ctx, t) {
  ctx.save();
  const glow = ctx.createLinearGradient(0, FLOOR_Y - 4, 0, FLOOR_Y + 10);
  glow.addColorStop(0, PALETTE.railGlow + '00');
  glow.addColorStop(0.5, PALETTE.railGlow + '44');
  glow.addColorStop(1, PALETTE.railGlow + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, FLOOR_Y - 4, VIEW_W, 14);
  ctx.strokeStyle = PALETTE.rail;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(VIEW_W, FLOOR_Y);
  ctx.stroke();
  // Landing lights marching along the rail.
  for (let x = 24; x < VIEW_W; x += 72) {
    const on = Math.sin(t * 2 + x * 0.05) > 0;
    ctx.fillStyle = on ? '#8f9bff' : '#2a2f66';
    ctx.fillRect(x, FLOOR_Y - 2, 18, 4);
  }
  ctx.restore();
}

function drawShip(ctx, world) {
  const ship = world.ship;
  ctx.save();
  ctx.translate(ship.x, SHIP_Y);
  ctx.rotate(ship.tilt);

  if (world.shield) {
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.shield + 'cc';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 54, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.shield + '44';
    ctx.lineWidth = 8;
    ctx.stroke();
  }

  // Engine glow.
  const flame = 14 + Math.sin(world.elapsed * 30) * 5;
  const fg = ctx.createLinearGradient(0, 10, 0, 10 + flame + 16);
  fg.addColorStop(0, '#ffd166');
  fg.addColorStop(1, '#ff5e3a00');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(-12, 12);
  ctx.lineTo(0, 12 + flame + 14);
  ctx.lineTo(12, 12);
  ctx.closePath();
  ctx.fill();

  // Hull: a wide harvest scoop with a glass dome.
  ctx.beginPath();
  ctx.moveTo(-SHIP.halfWidth, 10);
  ctx.lineTo(-30, -12);
  ctx.lineTo(-12, -16);
  ctx.lineTo(12, -16);
  ctx.lineTo(30, -12);
  ctx.lineTo(SHIP.halfWidth, 10);
  ctx.lineTo(20, 14);
  ctx.lineTo(-20, 14);
  ctx.closePath();
  ctx.fillStyle = PALETTE.shipHull;
  ctx.fill();
  ctx.strokeStyle = PALETTE.shipTrim;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -12, 11, Math.PI, 0);
  ctx.fillStyle = PALETTE.shipGlass;
  ctx.fill();

  // Scoop prongs.
  ctx.strokeStyle = PALETTE.shipTrim;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-SHIP.halfWidth, 10);
  ctx.lineTo(-SHIP.halfWidth - 8, -6);
  ctx.moveTo(SHIP.halfWidth, 10);
  ctx.lineTo(SHIP.halfWidth + 8, -6);
  ctx.stroke();

  // Magnet aura while the magnet runs.
  if (world.elapsed < world.magnetUntil) {
    ctx.beginPath();
    ctx.arc(0, -6, 74 + Math.sin(world.elapsed * 6) * 5, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.magnet + '66';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 12]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawFaller(ctx, f) {
  ctx.save();
  if (f.kind === 'shard') {
    const color = f.golden ? PALETTE.gold : PALETTE.shard;
    const core = f.golden ? PALETTE.goldCore : PALETTE.shardCore;
    ctx.shadowColor = color;
    ctx.shadowBlur = f.golden ? 22 : 12;
    drawStar(ctx, f.x, f.y, f.radius, f.spin, color, core);
  } else if (f.kind === 'mine') {
    const pulse = 0.6 + 0.4 * Math.sin(f.pulse);
    ctx.translate(f.x, f.y);
    ctx.rotate(f.spin * 0.4);
    ctx.shadowColor = PALETTE.mineCore;
    ctx.shadowBlur = 14 * pulse;
    ctx.strokeStyle = PALETTE.mineSpike;
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * f.radius * 0.7, Math.sin(a) * f.radius * 0.7);
      ctx.lineTo(Math.cos(a) * (f.radius + 9), Math.sin(a) * (f.radius + 9));
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, f.radius, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.mineBody;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, f.radius * 0.42 * pulse + 3, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.mineCore;
    ctx.fill();
  } else if (f.kind === 'power') {
    const color = f.type === 'shield' ? PALETTE.shield : PALETTE.magnet;
    ctx.translate(f.x, f.y);
    ctx.shadowColor = color;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(0, 0, f.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#10122e';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(f.type === 'shield' ? 'S' : 'M', 0, 1);
  }
  ctx.restore();
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloaters(ctx, world) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const fl of world.floaters) {
    ctx.globalAlpha = Math.max(0, fl.life / fl.maxLife);
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, fl.x, fl.y);
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, world) {
  ctx.textBaseline = 'middle';

  // Lives, top left: little ships.
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.dimText;
  ctx.fillText('LIVES', 28, 30);
  for (let i = 0; i < world.lives; i++) {
    const x = 30 + i * 34;
    ctx.save();
    ctx.translate(x, 56);
    ctx.beginPath();
    ctx.moveTo(-11, 6);
    ctx.lineTo(0, -9);
    ctx.lineTo(11, 6);
    ctx.closePath();
    ctx.fillStyle = PALETTE.shipHull;
    ctx.fill();
    ctx.strokeStyle = PALETTE.shipTrim;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  if (world.shield) {
    ctx.fillStyle = PALETTE.shield;
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.fillText('SHIELD', 28, 82);
  }

  // Score, top centre — the biggest number on screen.
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.dimText;
  ctx.fillText('SCORE', VIEW_W / 2, 26);
  ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(String(world.score).padStart(6, '0'), VIEW_W / 2, 58);

  // Combo meter under the score.
  if (world.combo >= 2) {
    const w = Math.min(180, 40 + world.combo * 8);
    ctx.fillStyle = '#23264d';
    ctx.fillRect(VIEW_W / 2 - 90, 86, 180, 8);
    ctx.fillStyle = world.combo >= 10 ? '#ff7ad9' : '#ffe066';
    ctx.fillRect(VIEW_W / 2 - 90, 86, w, 8);
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffe066';
    ctx.fillText(`COMBO x${world.combo}`, VIEW_W / 2, 110);
  }

  // Wave, top right.
  ctx.textAlign = 'right';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.dimText;
  ctx.fillText('WAVE', VIEW_W - 28, 30);
  ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(String(world.wave), VIEW_W - 28, 58);
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.dimText;
  ctx.fillText(`${world.waveShards} / 25 SHARDS`, VIEW_W - 28, 90);

  // Magnet timer, bottom left.
  if (world.elapsed < world.magnetUntil) {
    const left = Math.ceil(world.magnetUntil - world.elapsed);
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PALETTE.magnet;
    ctx.fillText(`MAGNET ${left}s`, 28, VIEW_H - 24);
  }
}

function drawTitle(ctx, world, t) {
  ctx.fillStyle = 'rgba(5, 6, 15, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // A few decorative shards drifting above the title.
  drawStar(ctx, 300, 210 + Math.sin(t * 1.2) * 10, 14, t * 0.4, PALETTE.shard, PALETTE.shardCore);
  drawStar(ctx, 980, 180 + Math.cos(t * 0.9) * 12, 18, -t * 0.3, PALETTE.gold, PALETTE.goldCore);
  drawStar(ctx, 880, 420 + Math.sin(t * 1.5) * 8, 10, t * 0.6, PALETTE.shard, PALETTE.shardCore);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.dimText;
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillText('A TINY ARCADE ABOUT CATCHING STARLIGHT', VIEW_W / 2, 168);

  ctx.font = 'bold 96px "Trebuchet MS", sans-serif';
  const grad = ctx.createLinearGradient(0, 220, 0, 330);
  grad.addColorStop(0, '#fff6c9');
  grad.addColorStop(0.5, '#ffe066');
  grad.addColorStop(1, '#ffb700');
  ctx.fillStyle = grad;
  ctx.fillText('NOVA HARVEST', VIEW_W / 2, 272);

  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('Pilot the harvester. Catch falling star shards, dodge the void mines.', VIEW_W / 2, 350);
  ctx.fillText('Golden shards pay 50 — but shake loose a burst of mines. Every 25 shards, the wave rises.', VIEW_W / 2, 382);

  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.dimText;
  ctx.fillText('ARROWS / A D — steer      MOUSE — steer      ENTER / CLICK — start', VIEW_W / 2, 440);
  ctx.fillText('S — shield capsule      M — magnet capsule      R — restart', VIEW_W / 2, 470);

  const blink = 0.6 + 0.4 * Math.sin(t * 4);
  ctx.globalAlpha = blink;
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#7fe7ff';
  ctx.fillText('PRESS ENTER OR CLICK TO LAUNCH', VIEW_W / 2, 540);
  ctx.globalAlpha = 1;

  if (world.best > 0) {
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PALETTE.dimText;
    ctx.fillText(`BEST RUN: ${world.best}`, VIEW_W / 2, 596);
  }
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(5, 6, 15, 0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.danger;
  ctx.font = 'bold 72px "Trebuchet MS", sans-serif';
  ctx.fillText('GAME OVER', VIEW_W / 2, 220);

  ctx.fillStyle = PALETTE.text;
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillText(world.overReason || 'The harvest is over.', VIEW_W / 2, 288);

  ctx.fillStyle = PALETTE.dimText;
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillText('FINAL SCORE', VIEW_W / 2, 348);
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 84px "Trebuchet MS", sans-serif';
  ctx.fillText(String(world.score), VIEW_W / 2, 420);

  ctx.fillStyle = PALETTE.text;
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillText(`WAVE ${world.wave}  •  ${world.shardsCaught} SHARDS  •  BEST COMBO x${world.bestCombo}`, VIEW_W / 2, 496);

  if (world.newBest) {
    ctx.fillStyle = '#ffb700';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.fillText('★ NEW BEST RUN ★', VIEW_W / 2, 540);
  }

  const blink = 0.6 + 0.4 * Math.sin(world.elapsed * 4 + 2);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#7fe7ff';
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillText('PRESS R OR CLICK TO HARVEST AGAIN', VIEW_W / 2, 596);
  ctx.globalAlpha = 1;
}

export function render(ctx, world, t) {
  ctx.save();
  if (world.shake > 0) {
    const mag = world.shake * 14;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  drawBackground(ctx, t);
  drawRail(ctx, t);
  for (const f of world.fallers) drawFaller(ctx, f);
  if (world.phase !== 'title') drawShip(ctx, world);
  drawParticles(ctx, world);
  drawFloaters(ctx, world);
  drawHud(ctx, world);
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255, 59, 92, ${Math.min(0.28, world.flash * 0.4)})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  if (world.phase === 'title') drawTitle(ctx, world, t);
  if (world.phase === 'over') drawGameOver(ctx, world);
  ctx.restore();
}
