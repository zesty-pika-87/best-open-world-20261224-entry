// Seeded world building: terrain test, houses, palms, coins, villagers.
import { ISLANDS, BRIDGES, LANDMARKS } from './config.js';

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function onBridge(x, y) {
  return BRIDGES.some((b) => x >= b.x1 - 8 && x <= b.x2 + 8 && y >= b.y1 - 8 && y <= b.y2 + 8);
}
export function isLand(x, y) {
  if (onBridge(x, y)) return true;
  return ISLANDS.some((i) => ((x - i.x) / i.rx) ** 2 + ((y - i.y) / i.ry) ** 2 <= 1);
}
export function landDepth(x, y) {
  let best = -9;
  for (const i of ISLANDS) best = Math.max(best, 1 - Math.sqrt(((x - i.x) / i.rx) ** 2 + ((y - i.y) / i.ry) ** 2));
  return best;
}
const ROOFS = ['#d9534f', '#1f9e8f', '#e9a13b', '#7c5cbf', '#e56b9f'];
function scatterHouses(rng, cx, cy, count, spread) {
  const houses = [];
  for (let n = 0; n < count; n++) {
    const x = cx + (rng() - 0.5) * spread * 2;
    const y = cy + (rng() - 0.5) * spread * 1.3;
    if (!isLand(x, y) || landDepth(x, y) < 0.12) continue;
    houses.push({ x, y, w: 58 + rng() * 34, h: 44 + rng() * 24, roof: ROOFS[n % ROOFS.length], seed: rng() });
  }
  return houses;
}
export function buildWorld() {
  const rng = makeRng(20261224);
  const houses = [
    ...scatterHouses(rng, 800, 1420, 16, 260),
    ...scatterHouses(rng, 1180, 1120, 12, 210),
    ...scatterHouses(rng, 2250, 2050, 10, 200),
    ...scatterHouses(rng, 2620, 760, 7, 180),
  ];
  const palms = [], rocks = [], flowers = [], coins = [];
  for (let n = 0; n < 900; n++) {
    const x = 120 + rng() * 3160, y = 120 + rng() * 2260;
    if (!isLand(x, y) || landDepth(x, y) < 0.05) continue;
    if (LANDMARKS.some((l) => Math.hypot(l.x - x, l.y - y) < 130)) continue;
    palms.push({ x, y, s: 0.55 + rng() * 0.45, lean: (rng() - 0.5) * 0.5 });
    if (palms.length >= 240) break;
  }
  for (let n = 0; n < 130; n++) {
    const x = 100 + rng() * 3200, y = 100 + rng() * 2300;
    if (isLand(x, y)) rocks.push({ x, y, r: 12 + rng() * 26 });
    if (isLand(x, y) && landDepth(x, y) > 0.15) flowers.push({ x, y, c: ROOFS[n % ROOFS.length] });
  }
  for (let n = 0; n < 400 && coins.length < 60; n++) {
    const x = 200 + rng() * 3000, y = 200 + rng() * 2100;
    if (isLand(x, y) && landDepth(x, y) > 0.08) coins.push({ x, y, taken: false });
  }
  const villagers = [];
  const homes = [[800, 1420], [1180, 1120], [2250, 2050], [2620, 760], [1450, 1650]];
  for (let n = 0; n < 18; n++) {
    const home = homes[n % homes.length];
    villagers.push({
      x: home[0] + (rng() - 0.5) * 320, y: home[1] + (rng() - 0.5) * 220,
      homeX: home[0], homeY: home[1], angle: rng() * 6.28, speed: 34 + rng() * 30,
      shirt: ROOFS[(n * 2) % ROOFS.length], phase: rng() * 6.28,
    });
  }
  const colliders = [
    ...houses.map((h) => ({ x: h.x, y: h.y, r: h.w * 0.42 })),
    { x: 430, y: 620, r: 46 }, { x: 2680, y: 640, r: 62 },
    { x: 2980, y: 1080, r: 120 }, { x: 2820, y: 1880, r: 54 },
  ];
  return { houses, palms, rocks, flowers, coins, villagers, colliders };
}
export function resolveCollisions(body, colliders, radius) {
  for (const c of colliders) {
    const dx = body.x - c.x, dy = body.y - c.y;
    const d = Math.hypot(dx, dy), min = c.r + radius;
    if (d > 0.01 && d < min) { body.x = c.x + (dx / d) * min; body.y = c.y + (dy / d) * min; }
  }
}
