// Tideward Isles entry: fixed-step loop, quests, vehicles, discovery.
import { WORLD, QUESTS, LANDMARKS, SPEEDS, landmarkById } from './config.js';
import { buildWorld, isLand, resolveCollisions } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { drawWorld } from './render.js';
import { drawHud } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const audio = createAudio();
let world, state, input;

function freshState() {
  return {
    player: { x: 1060, y: 1180, angle: -0.4, vx: 0, vy: 0 },
    scooter: { x: 1120, y: 1210, angle: -0.4 },
    boat: { x: 1990, y: 1330, angle: 0.4 },
    camera: { x: 420, y: 820 },
    vehicle: 'foot', questIndex: 0, coins: 0, health: 100,
    discovered: new Set(['market']), objective: null, questText: '',
    distanceText: '', banner: '', bannerUntil: 0, showMap: false,
    paused: false, won: false, walkPhase: 0, dusk: 0, time: 0,
    particles: [], waypoint: null, delivered: 0,
  };
}
function setObjective() {
  if (state.questIndex >= QUESTS.length) {
    state.objective = null; state.questText = 'All six deliveries complete!';
    return;
  }
  const quest = QUESTS[state.questIndex];
  const target = landmarkById(quest.to);
  state.objective = { x: target.x, y: target.y, name: target.name };
  state.questText = `Deliver ${quest.parcel} to ${target.name}`;
}
function burst(x, y, color, count = 26) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    state.particles.push({
      x, y, vx: Math.cos(a) * (90 + (i % 5) * 34), vy: Math.sin(a) * (90 + (i % 5) * 34) - 60,
      r: 4 + (i % 4), color, life: 1,
    });
  }
}
function showBanner(text, seconds = 2.6) {
  state.banner = text; state.bannerUntil = state.time + seconds;
}
function completeQuest() {
  const quest = QUESTS[state.questIndex];
  state.coins += quest.reward; state.delivered += 1;
  burst(state.player.x, state.player.y - 40, '#ffb703', 36);
  audio.deliver();
  state.questIndex += 1;
  if (state.questIndex >= QUESTS.length) {
    state.won = true; showBanner('★ FESTIVAL SAVED ★', 5); audio.win();
  } else {
    showBanner(`DELIVERED! +¢${quest.reward} · NEXT TASK →`);
  }
  setObjective();
}
function toggleVehicle() {
  const p = state.player;
  if (state.vehicle !== 'foot') {
    if (state.vehicle === 'scooter') { state.scooter.x = p.x; state.scooter.y = p.y; state.scooter.angle = p.angle; }
    if (state.vehicle === 'boat') { state.boat.x = p.x; state.boat.y = p.y; state.boat.angle = p.angle; }
    state.vehicle = 'foot'; p.x += 46; audio.board(); showBanner('ON FOOT', 1.2);
    return;
  }
  if (Math.hypot(p.x - state.scooter.x, p.y - state.scooter.y) < 95 && isLand(p.x, p.y)) {
    state.vehicle = 'scooter'; p.x = state.scooter.x; p.y = state.scooter.y; p.angle = state.scooter.angle;
    audio.board(); showBanner('🛵 SCOOTER — CROSS THE ISLES FAST!', 2);
  } else if (Math.hypot(p.x - state.boat.x, p.y - state.boat.y) < 130) {
    state.vehicle = 'boat'; p.x = state.boat.x; p.y = state.boat.y; p.angle = state.boat.angle;
    audio.board(); showBanner('⛵ BOAT — SAIL THE OPEN SEA!', 2);
  }
}
function update(dt) {
  state.time += dt;
  if (state.banner && state.time > state.bannerUntil) state.banner = '';
  if (input.justPressed('m')) state.showMap = !state.showMap;
  if (input.justPressed('p')) state.paused = !state.paused;
  if (input.justPressed('e')) toggleVehicle();
  if (input.justPressed('r') && state.won) restart();
  if (state.paused || state.won) { input.clearPressed(); return; }
  const axis = input.axis();
  const p = state.player;
  const onLandNow = isLand(p.x, p.y);
  let speed = SPEEDS.walk;
  if (state.vehicle === 'scooter') speed = onLandNow ? SPEEDS.scooter : 170;
  else if (state.vehicle === 'boat') speed = onLandNow ? 90 : SPEEDS.boat;
  else if (!onLandNow) speed = SPEEDS.swim;
  else if (input.sprint()) speed = SPEEDS.sprint;
  const accel = state.vehicle === 'foot' ? 9 : 3.4;
  p.vx += (axis.x * speed - p.vx) * Math.min(1, accel * dt);
  p.vy += (axis.y * speed - p.vy) * Math.min(1, accel * dt);
  p.x = Math.max(50, Math.min(WORLD.width - 50, p.x + p.vx * dt));
  p.y = Math.max(50, Math.min(WORLD.height - 50, p.y + p.vy * dt));
  if (axis.moving) {
    p.angle = Math.atan2(axis.y, axis.x);
    state.walkPhase += dt * (input.sprint() ? 15 : 10);
    if (state.vehicle === 'scooter' && Math.random() < 0.5) {
      state.particles.push({ x: p.x - Math.cos(p.angle) * 48, y: p.y - Math.sin(p.angle) * 48 + 12,
        vx: -p.vx * 0.2, vy: -30, r: 5, color: '#e8dcc0', life: 0.7 });
    }
  }
  resolveCollisions(p, world.colliders, state.vehicle === 'foot' ? 22 : 34);
  const camX = Math.max(0, Math.min(WORLD.width - WORLD.viewWidth, p.x - WORLD.viewWidth / 2));
  const camY = Math.max(0, Math.min(WORLD.height - WORLD.viewHeight, p.y - WORLD.viewHeight / 2));
  state.camera.x += (camX - state.camera.x) * Math.min(1, 5 * dt);
  state.camera.y += (camY - state.camera.y) * Math.min(1, 5 * dt);
  state.dusk = Math.max(0, Math.sin(state.time / 75)) * 0.85;
  for (const v of world.villagers) {
    v.phase += dt * 8;
    v.x += Math.cos(v.angle) * v.speed * dt;
    v.y += Math.sin(v.angle) * v.speed * dt;
    if (Math.hypot(v.x - v.homeX, v.y - v.homeY) > 300 || !isLand(v.x, v.y)) v.angle += Math.PI + (Math.random() - 0.5);
    if (Math.random() < dt * 0.12) v.angle += (Math.random() - 0.5) * 2;
  }
  for (const coin of world.coins) {
    if (!coin.taken && Math.hypot(p.x - coin.x, p.y - coin.y) < 44) {
      coin.taken = true; state.coins += 5; audio.coin();
      burst(coin.x, coin.y, '#ffb703', 10);
    }
  }
  for (const lm of LANDMARKS) {
    if (!state.discovered.has(lm.id) && Math.hypot(p.x - lm.x, p.y - lm.y) < 210) {
      state.discovered.add(lm.id); state.coins += 15; audio.discover();
      showBanner(`◆ DISCOVERED ${lm.name.toUpperCase()} +¢15`);
      burst(lm.x, lm.y - 60, '#7fe7dc', 24);
    }
  }
  if (state.objective) {
    const d = Math.hypot(p.x - state.objective.x, p.y - state.objective.y);
    state.distanceText = `${Math.round(d)}m TO ★`;
    if (d < 120) completeQuest();
  }
  for (const part of state.particles) {
    part.x += part.vx * dt; part.y += part.vy * dt; part.vy += 260 * dt; part.life -= dt * 0.9;
  }
  state.particles = state.particles.filter((part) => part.life > 0);
  input.clearPressed();
}
function draw() {
  drawWorld(ctx, state, world, state.time);
  drawHud(ctx, state);
}
function restart() {
  world = buildWorld(); state = freshState(); setObjective();
  showBanner('DELIVER THE PARCEL — FOLLOW THE GOLD ROUTE ★', 3.4);
}
function stageShot(n) {
  restart();
  if (n === 1) {
    state.vehicle = 'scooter';
    state.player.x = 1740; state.player.y = 1052; state.player.angle = -0.08;
    state.coins = 85; state.discovered = new Set(['market', 'village', 'lighthouse']);
    state.camera.x = 1100; state.camera.y = 692;
    showBanner('🛵 CROSS THE BRIDGE TO THE EAST ISLE →', 99);
  } else if (n === 2) {
    state.player.x = 1120; state.player.y = 1180; state.coins = 130;
    state.questIndex = 1; setObjective();
    state.discovered = new Set(['market', 'lighthouse', 'village']);
    state.camera.x = 480; state.camera.y = 760;
    showBanner('DELIVERED! +¢40 · LANTERN MARKET', 99);
    burst(1120, 1100, '#ffb703', 30);
  } else if (n === 3) {
    state.vehicle = 'boat';
    state.player.x = 2050; state.player.y = 1500; state.player.angle = 0.7;
    state.questIndex = 3; setObjective(); state.coins = 240;
    state.discovered = new Set(['market', 'lighthouse', 'orchard', 'observatory', 'village']);
    state.camera.x = 1410; state.camera.y = 1140;
    state.showMap = true;
  } else if (n === 4) {
    state.player.x = 2760; state.player.y = 1960; state.coins = 420;
    state.questIndex = 6; state.delivered = 6; setObjective();
    state.discovered = new Set(LANDMARKS.map((l) => l.id));
    state.camera.x = 2120; state.camera.y = 1600;
    state.dusk = 0.9; state.won = true;
    burst(2760, 1880, '#ff6b5e', 40); burst(2820, 1820, '#ffb703', 40);
  }
  state.time = 12;
  for (let i = 0; i < 3; i++) update(0.016);
  state.bannerUntil = state.time + 99;
  draw();
}
restart();
input = createInput(canvas, (sx, sy) => {
  audio.unlock();
  const wx = sx + state.camera.x, wy = sy + state.camera.y;
  state.waypoint = { x: wx, y: wy };
  showBanner(`ROUTE SET → ${Math.round(Math.hypot(wx - state.player.x, wy - state.player.y))}m`, 1.6);
});
addEventListener('pointerdown', () => audio.unlock(), { once: true });
addEventListener('keydown', () => audio.unlock(), { once: true });
const shot = Number(new URLSearchParams(location.search).get('shot') || 0);
if (shot >= 1 && shot <= 4) stageShot(shot);
let last = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(0.1, (now - last) / 1000); last = now;
  const step = 1 / 60;
  while (acc >= step) { if (!shot) update(step); acc -= step; }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__tideward = {
  get state() { return state; },
  get world() { return world; },
  input: () => input,
  step(seconds) { for (let t = 0; t < seconds; t += 1 / 60) update(1 / 60); draw(); },
  teleport(x, y) { state.player.x = x; state.player.y = y; state.player.vx = 0; state.player.vy = 0; },
  stageShot,
};
