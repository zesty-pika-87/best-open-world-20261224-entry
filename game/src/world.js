// Seeded world building: terrain tests, settlements, wildlife, collectibles.
// Pure functions only (no DOM), so the playtest can import this file in Node.
import { ISLANDS, BRIDGES, LANDMARKS, CURRENTS } from './config.js';

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function onBridge(x, y) {
  return BRIDGES.some((b) => x >= b.x1 - 10 && x <= b.x2 + 10 && y >= b.y1 - 10 && y <= b.y2 + 10);
}
export function isLand(x, y) {
  if (onBridge(x, y)) return true;
  return ISLANDS.some((i) => ((x - i.x) / i.rx) ** 2 + ((y - i.y) / i.ry) ** 2 <= 1);
}
export function landDepth(x, y) {
  let best = -9;
  for (const i of ISLANDS) {
    best = Math.max(best, 1 - Math.sqrt(((x - i.x) / i.rx) ** 2 + ((y - i.y) / i.ry) ** 2));
  }
  return best;
}
export function nearestLandmark(x, y) {
  let best = null;
  for (const lm of LANDMARKS) {
    const d = Math.hypot(lm.x - x, lm.y - y);
    if (!best || d < best.distance) best = { landmark: lm, distance: d };
  }
  return best;
}
export function currentAt(x, y) {
  for (const c of CURRENTS) {
    const d = Math.hypot(x - c.x, y - c.y);
    if (d < c.r) return { ...c, falloff: 1 - d / c.r };
  }
  return null;
}
const ROOFS = ['#d9534f', '#1f9e8f', '#e9a13b', '#7c5cbf', '#e56b9f'];
const SHIRTS = ['#ff6b5e', '#ffb703', '#1f9e8f', '#7c5cbf', '#4dabf7', '#e56b9f'];
export const VILLAGER_LINES = [
  'The strait current runs south-east today — fast sailing!',
  'Boost pads sing when your scooter hits the racing line.',
  'Pearls glow in the shallows. Postcards hide at viewpoints.',
  'Beat the par time and the market pays a combo bonus.',
  'Press U at the market: turbo, sail and satchel upgrades.',
  'Gull Islet has no bridge. That is the whole point of a boat.',
  'Turtles gather near Turtle Harbor at dusk. Lovely, that.',
  'The sun kite must reach Coral Village before the festival!',
  'The ferry loops Village, Harbor, Ember — press F at a dock bell!',
  'Live events pay rush rates. The red beacon is worth the detour!',
  'That rival kite-courier races every parcel. Beat her for ¢30!',
  'Isles remember kind couriers. Trusted hearts ride the ferry cheap!',
  'Press C to repaint your scooter and boat. Sunset Gold is fastest-looking.',
];
function scatterHouses(rng, cx, cy, count, spread) {
  const houses = [];
  for (let n = 0; n < count; n++) {
    const x = cx + (rng() - 0.5) * spread * 2;
    const y = cy + (rng() - 0.5) * spread * 1.25;
    if (!isLand(x, y) || landDepth(x, y) < 0.14) continue;
    if (LANDMARKS.some((l) => Math.hypot(l.x - x, l.y - y) < 105)) continue;
    houses.push({ x, y, w: 56 + rng() * 36, h: 42 + rng() * 26, roof: ROOFS[n % ROOFS.length] });
  }
  return houses;
}
export function buildWorld(seed = 20261225) {
  const rng = makeRng(seed);
  const houses = [
    ...scatterHouses(rng, 820, 1480, 18, 270),
    ...scatterHouses(rng, 1220, 1140, 14, 220),
    ...scatterHouses(rng, 2320, 2120, 12, 210),
    ...scatterHouses(rng, 2720, 760, 9, 190),
    ...scatterHouses(rng, 1620, 820, 7, 170),
  ];
  const palms = [], pines = [], rocks = [], flowers = [], patches = [];
  for (let n = 0; n < 1600 && palms.length + pines.length < 300; n++) {
    const x = 110 + rng() * 3380, y = 110 + rng() * 2380;
    if (!isLand(x, y) || landDepth(x, y) < 0.05) continue;
    if (LANDMARKS.some((l) => Math.hypot(l.x - x, l.y - y) < 125)) continue;
    (x > 2100 && y < 1450 ? pines : palms).push({ x, y, s: 0.55 + rng() * 0.5, lean: (rng() - 0.5) * 0.5 });
  }
  for (let n = 0; n < 170; n++) {
    const x = 100 + rng() * 3400, y = 100 + rng() * 2400;
    if (isLand(x, y)) rocks.push({ x, y, r: 11 + rng() * 27 });
    if (isLand(x, y) && landDepth(x, y) > 0.16) flowers.push({ x, y, c: ROOFS[n % ROOFS.length] });
  }
  // Biome patches: meadow, wheat field and dark grove read at a distance.
  const patchKinds = ['meadow', 'field', 'grove'];
  for (let n = 0; n < 90 && patches.length < 42; n++) {
    const x = 200 + rng() * 3200, y = 200 + rng() * 2200;
    const rx = 90 + rng() * 150, ry = 55 + rng() * 85;
    if (!isLand(x, y) || landDepth(x, y) < 0.22) continue;
    if (x < 1000 && y < 750) continue; // keep Gull Islet wild, no farm patches
    patches.push({ x, y, rx, ry, kind: patchKinds[n % 3] });
  }
  const coins = [], pearls = [], postcards = [];
  for (let n = 0; n < 600 && coins.length < 80; n++) {
    const x = 180 + rng() * 3240, y = 180 + rng() * 2240;
    if (isLand(x, y) && landDepth(x, y) > 0.07) coins.push({ x, y, taken: false });
  }
  for (let n = 0; n < 700 && pearls.length < 24; n++) {
    const x = 180 + rng() * 3240, y = 180 + rng() * 2240;
    if (!isLand(x, y) && landDepth(x, y) > -0.34) pearls.push({ x, y, taken: false });
  }
  // Postcards sit at named viewpoints: discovery with a reason to detour.
  const viewpoints = [
    [620, 300], [1620, 640], [430, 900], [1500, 1880], [2780, 500],
    [3120, 900], [2380, 1300], [2320, 2280], [2920, 1820], [820, 1320],
    [2050, 900], [2650, 2280],
  ];
  for (const [x, y] of viewpoints) postcards.push({ x, y, taken: false });
  const villagers = [];
  const homes = [[820, 1480], [1220, 1140], [2320, 2120], [2720, 760], [1500, 1720], [1620, 820]];
  for (let n = 0; n < 24; n++) {
    const home = homes[n % homes.length];
    villagers.push({
      x: home[0] + (rng() - 0.5) * 340, y: home[1] + (rng() - 0.5) * 230,
      homeX: home[0], homeY: home[1], angle: rng() * 6.28, speed: 32 + rng() * 32,
      shirt: SHIRTS[n % SHIRTS.length], phase: rng() * 6.28,
      line: VILLAGER_LINES[n % VILLAGER_LINES.length], talkCooldown: 0,
    });
  }
  const birds = [], turtles = [], clouds = [];
  for (let n = 0; n < 14; n++) {
    birds.push({ x: rng() * 3600, y: rng() * 2600, angle: rng() * 6.28, speed: 55 + rng() * 45, phase: rng() * 6.28 });
  }
  for (let n = 0; n < 8; n++) {
    turtles.push({ x: 2050 + rng() * 900, y: 1500 + rng() * 800, angle: rng() * 6.28, speed: 14 + rng() * 12, phase: rng() * 6.28 });
  }
  for (let n = 0; n < 12; n++) {
    clouds.push({ x: rng() * 3800, y: rng() * 2700, s: 0.7 + rng() * 0.9, speed: 9 + rng() * 13 });
  }
  const colliders = [
    ...houses.map((h) => ({ x: h.x, y: h.y, r: h.w * 0.42 })),
    { x: 620, y: 420, r: 44 }, { x: 1620, y: 760, r: 52 }, { x: 2780, y: 620, r: 64 },
    { x: 3120, y: 1080, r: 125 }, { x: 2920, y: 1960, r: 56 },
  ];
  return { houses, palms, pines, rocks, flowers, patches, coins, pearls, postcards, villagers, birds, turtles, clouds, colliders };
}
export function resolveCollisions(body, colliders, radius) {
  for (const c of colliders) {
    const dx = body.x - c.x, dy = body.y - c.y;
    const d = Math.hypot(dx, dy), min = c.r + radius;
    if (d > 0.01 && d < min) { body.x = c.x + (dx / d) * min; body.y = c.y + (dy / d) * min; }
  }
}
export function worldCounts(world) {
  return {
    houses: world.houses.length, palms: world.palms.length, pines: world.pines.length,
    coins: world.coins.length, pearls: world.pearls.length, postcards: world.postcards.length,
    villagers: world.villagers.length, birds: world.birds.length, turtles: world.turtles.length,
    patches: world.patches.length,
  };
}
