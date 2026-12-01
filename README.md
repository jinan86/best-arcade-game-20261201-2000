# NOVA HARVEST

[![make.fun bounty](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![make.fun rank](https://make.fun/badge/best-arcade-game-20261201-2000/jinan86/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![make.fun reward](https://make.fun/badge/best-arcade-game-20261201-2000/jinan86/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original 2D arcade game built for the [make.fun "Make the best arcade game" bounty](https://make.fun/bounty/best-arcade-game-20261201-2000) — $100 in USDC on Solana, top 50 entries share the prize.

## The game

Pilot the harvester along the rail at the bottom of the screen. Star shards rain from the sky — catch them to score and build a combo. Void mines fall too: one hit costs a life, unless your shield takes it instead.

- **Catch shards** — +10 each, growing with your combo chain (a dropped shard breaks the chain)
- **Golden shards** — +50, but they shake loose a burst of void mines
- **Waves** — every 25 shards the wave rises: faster, denser, meaner
- **Power-ups** — shield capsule (absorbs one mine hit), magnet capsule (pulls shards to you for 6 seconds)
- **3 lives** — game over shows your final score, wave, shards caught and best combo; restart instantly with R or a click

## Controls

| Input | Action |
| --- | --- |
| ← → / A D | Steer the harvester |
| Mouse | Steer directly |
| Enter / Click | Start |
| R / Click | Restart after game over |

Sound is synthesised live with WebAudio oscillators — no audio files, no network requests. Every sprite is drawn in code on a canvas; the game is plain static files under `game/` and runs offline in any desktop browser.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored `vendor/makefun-game.ts` library.

## Layout

- `game/index.html` — the page
- `game/src/config.js` — all tuning numbers in one place
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — WebAudio sound effects
- `game/src/entities.js` — shards, mines, power-ups, particles
- `game/src/world.js` — game state, spawning, collisions, scoring, waves
- `game/src/render.js` — every pixel: nebula, ship, HUD, title, game over
- `game/src/shots.js` — screenshot staging via `?scene=title|play|action|over`
- `game/src/main.js` — the frame loop
- `screenshots/` — 4 real renders of the game's own code
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
