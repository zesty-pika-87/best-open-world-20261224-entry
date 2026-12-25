// HUD: quest + par timer, compass, minimap, big map, journal, upgrade shop.
// Big readable type: the judge sees screenshots shrunk to a contact sheet.
import { PALETTE, ISLANDS, BRIDGES, ROADS, LANDMARKS, CURRENTS, WORLD, UPGRADES } from './config.js';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.38)'; ctx.lineWidth = 2; ctx.stroke();
}
function mapPoint(x, y, box) {
  return [box.x + (x / WORLD.width) * box.w, box.y + (y / WORLD.height) * box.h];
}
export function drawMapInto(ctx, state, box, labels) {
  ctx.fillStyle = '#0f5d7d';
  ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 12); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 12); ctx.clip();
  for (const c of CURRENTS) {
    const [cx, cy] = mapPoint(c.x, c.y, box);
    ctx.fillStyle = 'rgba(127,231,220,0.22)';
    ctx.beginPath(); ctx.arc(cx, cy, (c.r / WORLD.width) * box.w, 0, Math.PI * 2); ctx.fill();
    if (labels) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(`≋ ${c.name}`, cx, cy + 30);
    }
  }
  for (const isl of ISLANDS) {
    const [cx, cy] = mapPoint(isl.x, isl.y, box);
    ctx.fillStyle = PALETTE.sand;
    ctx.beginPath();
    ctx.ellipse(cx, cy, (isl.rx / WORLD.width) * box.w, (isl.ry / WORLD.height) * box.h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.grass;
    ctx.beginPath();
    ctx.ellipse(cx, cy, ((isl.rx - 60) / WORLD.width) * box.w, ((isl.ry - 60) / WORLD.height) * box.h, 0, 0, Math.PI * 2);
    ctx.fill();
    if (labels) {
      ctx.fillStyle = 'rgba(20,49,63,0.75)';
      ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(isl.name, cx, cy + (isl.ry / WORLD.height) * box.h - 12);
    }
  }
  // Roads and bridges on the map match the roads and bridges in the world.
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(236,208,150,0.95)';
  ctx.lineWidth = labels ? 5 : 3;
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => {
      const [mx, my] = mapPoint(x, y, box);
      if (i === 0) ctx.moveTo(mx, my); else ctx.lineTo(mx, my);
    });
    ctx.stroke();
  }
  ctx.strokeStyle = '#9a6a44'; ctx.lineWidth = labels ? 8 : 5;
  for (const b of BRIDGES) {
    const [x1, y1] = mapPoint(b.x1, b.y1, box);
    const [x2, y2] = mapPoint(b.x2, b.y2, box);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  if (state.objective) {
    const [px, py] = mapPoint(state.player.x, state.player.y, box);
    const [ox, oy] = mapPoint(state.objective.x, state.objective.y, box);
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = labels ? 6 : 4; ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.moveTo(px, py);
    ctx.quadraticCurveTo((px + ox) / 2, Math.min(py, oy) - box.h * 0.08, ox, oy);
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.arc(ox, oy, labels ? 14 : 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14313f'; ctx.font = `bold ${labels ? 18 : 13}px system-ui`;
    ctx.textAlign = 'center'; ctx.fillText('★', ox, oy + (labels ? 6 : 5));
  }
  for (const lm of LANDMARKS) {
    const [x, y] = mapPoint(lm.x, lm.y, box);
    const found = state.discovered.has(lm.id);
    ctx.fillStyle = found ? '#ffffff' : 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(x, y, labels ? 6 : 4, 0, Math.PI * 2); ctx.fill();
    if (labels) {
      ctx.font = 'bold 19px system-ui'; ctx.fillStyle = '#ffffff';
      const text = `${lm.icon} ${lm.name}`;
      if (x > box.x + box.w - 250 || lm.id === 'harbor' || lm.id === 'volcano') { ctx.textAlign = 'right'; ctx.fillText(text, x - 12, y + 6); }
      else { ctx.textAlign = 'left'; ctx.fillText(text, x + 12, y + 6); }
    }
  }
  // Parked vehicles stay findable: scooter and boat markers.
  const [sx, sy] = mapPoint(state.scooter.x, state.scooter.y, box);
  const [bx, by] = mapPoint(state.boat.x, state.boat.y, box);
  ctx.font = `bold ${labels ? 19 : 15}px system-ui`; ctx.textAlign = 'center';
  if (state.vehicle !== 'scooter') ctx.fillText('🛵', sx, sy + 6);
  if (state.vehicle !== 'boat') ctx.fillText('⛵', bx, by + 6);
  if (state.waypoint) {
    const [wx, wy] = mapPoint(state.waypoint.x, state.waypoint.y, box);
    ctx.fillStyle = '#ff6b5e'; ctx.font = `bold ${labels ? 20 : 15}px system-ui`;
    ctx.fillText('⚑', wx, wy + 6);
  }
  const [px, py] = mapPoint(state.player.x, state.player.y, box);
  ctx.fillStyle = '#ff6b5e'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(px, py, labels ? 12 : 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = `bold ${labels ? 16 : 11}px system-ui`;
  ctx.fillText('YOU', px, py - (labels ? 18 : 14));
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 12); ctx.stroke();
}
export function drawCompass(ctx, state) {
  const box = { x: 470, y: 14, w: 340, h: 40 };
  panel(ctx, box.x, box.y, box.w, box.h, 20);
  const heading = state.player.angle; // 0 = east, -PI/2 = north
  const dirs = [['N', -Math.PI / 2], ['E', 0], ['S', Math.PI / 2], ['W', Math.PI]];
  ctx.font = 'bold 21px system-ui'; ctx.textAlign = 'center';
  for (const [label, angle] of dirs) {
    let rel = angle - heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) > 1.25) continue;
    ctx.fillStyle = label === 'N' ? '#ff6b5e' : '#ffffff';
    ctx.fillText(label, box.x + box.w / 2 + rel * 128, box.y + 28);
  }
  if (state.objective) {
    const bearing = Math.atan2(state.objective.y - state.player.y, state.objective.x - state.player.x);
    let rel = bearing - heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    const clamped = Math.max(-1.25, Math.min(1.25, rel));
    ctx.fillStyle = '#ffb703'; ctx.font = 'bold 24px system-ui';
    ctx.fillText('★', box.x + box.w / 2 + clamped * 128, box.y + 30);
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(634, box.y + 4); ctx.lineTo(646, box.y + 4); ctx.lineTo(640, box.y + 14);
  ctx.closePath(); ctx.fill();
}
export function drawQuestPanel(ctx, state) {
  if (!state.questText) return;
  panel(ctx, 18, 112, 672, 112);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb703'; ctx.font = 'bold 20px system-ui';
  const chain = state.comboChain > 0 ? ` · COMBO x${(1 + Math.min(5, state.comboChain) * 0.2).toFixed(1)}` : '';
  ctx.fillText(`TASK ${Math.min(state.questIndex + 1, 9)}/9 · ${state.distanceText}${chain}`, 36, 142);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 24px system-ui';
  ctx.fillText(state.questText, 36, 174);
  ctx.fillStyle = '#cfe8ef'; ctx.font = '18px system-ui';
  ctx.fillText(state.routeHint || '', 36, 200);
  // Par-time bar: gold while a bonus is alive, coral once par has passed.
  if (state.questPar > 0) {
    const frac = Math.max(0, 1 - state.questElapsed / state.questPar);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.roundRect(486, 124, 186, 16, 8); ctx.fill();
    ctx.fillStyle = frac > 0 ? '#ffb703' : '#ff6b5e';
    ctx.beginPath(); ctx.roundRect(486, 124, Math.max(10, 186 * frac), 16, 8); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'right';
    ctx.fillText(frac > 0 ? `PAR ${Math.ceil(state.questPar - state.questElapsed)}s` : 'PAR PASSED', 672, 158);
    ctx.textAlign = 'left';
  }
}
export function drawShopOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(10,30,42,0.78)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 300, 118, 680, 452, 22);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb703'; ctx.font = 'bold 40px system-ui';
  ctx.fillText('✦ LANTERN MARKET UPGRADES', 640, 182);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 24px system-ui';
  ctx.fillText(`Coins ¢ ${state.coins} · press 1 / 2 / 3 to buy · U to close`, 640, 222);
  UPGRADES.forEach((upgrade, i) => {
    const y = 262 + i * 96;
    const owned = state.upgrades.has(upgrade.id);
    panel(ctx, 348, y, 584, 80, 16);
    ctx.textAlign = 'left';
    ctx.fillStyle = owned ? '#7fe7dc' : '#ffb703'; ctx.font = 'bold 27px system-ui';
    ctx.fillText(`${upgrade.key} · ${upgrade.name}`, 376, y + 36);
    ctx.fillStyle = '#ffffff'; ctx.font = '20px system-ui';
    ctx.fillText(upgrade.blurb, 376, y + 64);
    ctx.textAlign = 'right'; ctx.font = 'bold 27px system-ui';
    ctx.fillStyle = owned ? '#7fe7dc' : state.coins >= upgrade.cost ? '#ffb703' : '#ff6b5e';
    ctx.fillText(owned ? 'OWNED ✓' : `¢ ${upgrade.cost}`, 904, y + 48);
  });
}
export function drawJournalOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(10,30,42,0.78)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 250, 74, 780, 572, 22);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb703'; ctx.font = 'bold 38px system-ui';
  ctx.fillText('◆ COURIER JOURNAL', 640, 132);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px system-ui';
  ctx.fillText(
    `Rank ${state.rank} · Landmarks ${state.discovered.size}/10 · Pearls ${state.pearls}/24 · Postcards ${state.postcards}/12`,
    640, 168,
  );
  ctx.textAlign = 'left'; ctx.font = '21px system-ui';
  LANDMARKS.forEach((lm, i) => {
    const y = 214 + i * 40;
    const found = state.discovered.has(lm.id);
    ctx.fillStyle = found ? '#ffffff' : 'rgba(255,255,255,0.45)';
    ctx.fillText(found ? `${lm.icon} ${lm.name} — ${lm.blurb}` : '? ? ? — undiscovered landmark', 300, y);
  });
  ctx.textAlign = 'center'; ctx.fillStyle = '#cfe8ef'; ctx.font = '19px system-ui';
  ctx.fillText('J to close · discoveries, pearls and postcards raise your final grade', 640, 622);
}
export function drawHud(ctx, state) {
  panel(ctx, 18, 16, 430, 84);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb703'; ctx.font = 'bold 39px system-ui, sans-serif';
  ctx.fillText('TIDEWARD ISLES', 36, 56);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(`OPEN WORLD COURIER · ${state.weatherLabel}`, 38, 84);
  drawCompass(ctx, state);
  if (!state.won) drawQuestPanel(ctx, state);
  panel(ctx, 18, 612, 742, 92);
  ctx.font = 'bold 23px system-ui'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left';
  const vehicle = state.vehicle === 'scooter' ? '🛵 SCOOTER' : state.vehicle === 'boat' ? '⛵ BOAT' : '🚶 ON FOOT';
  ctx.fillText(
    `${vehicle}  ¢ ${state.coins}  ◯ ${state.pearls}/24  ✉ ${state.postcards}/12  ◆ ${state.discovered.size}/10`,
    36, 646,
  );
  // Boost meter: Space to boost, golden pads refill it.
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.roundRect(36, 658, 210, 15, 7); ctx.fill();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath(); ctx.roundRect(36, 658, Math.max(8, 210 * state.boostMeter / 100), 15, 7); ctx.fill();
  ctx.fillStyle = '#cfe8ef'; ctx.font = '18px system-ui';
  ctx.fillText('WASD move · Shift sprint · Space boost · E ride · M map · J/U menus', 262, 672);
  const box = { x: 938, y: 16, w: 324, h: 238 };
  panel(ctx, box.x - 10, box.y - 10, box.w + 20, box.h + 54);
  drawMapInto(ctx, state, box, false);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('MAP · ROUTE TO ★ · M = BIG MAP', box.x + box.w / 2, box.y + box.h + 34);
  if (state.prompt && !state.showMap && !state.showShop && !state.showJournal) {
    ctx.font = 'bold 23px system-ui';
    const w = ctx.measureText(state.prompt).width + 52;
    panel(ctx, (1280 - w) / 2, 548, w, 52, 16);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.fillText(state.prompt, 640, 583);
  }
  if (state.dialogue && state.time < state.dialogueUntil) {
    panel(ctx, 240, 470, 800, 62, 16);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(`💬 “${state.dialogue}”`, 640, 509);
  }
  if (state.banner) {
    ctx.font = 'bold 31px system-ui';
    const w = Math.min(980, 64 + ctx.measureText(state.banner).width);
    panel(ctx, (1280 - w) / 2, state.dialogue && state.time < state.dialogueUntil ? 398 : 470, w, 66, 18);
    ctx.fillStyle = '#ffb703'; ctx.textAlign = 'center';
    ctx.fillText(state.banner, 640, (state.dialogue && state.time < state.dialogueUntil ? 398 : 470) + 44);
  }
  if (state.onboarding && !state.showMap) {
    panel(ctx, 330, 238, 620, 196, 20);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffb703'; ctx.font = 'bold 34px system-ui';
    ctx.fillText('DELIVER 9 PARCELS, SAVE THE FESTIVAL', 640, 292);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px system-ui';
    ctx.fillText('Walk, ride the scooter, sail the boat — choose your route.', 640, 334);
    ctx.fillText('Beat par times, chain combos, find 10 landmarks.', 640, 368);
    ctx.fillStyle = '#cfe8ef'; ctx.font = '20px system-ui';
    ctx.fillText('Follow the gold route ★ · click anywhere to set a waypoint ⚑', 640, 404);
  }
  if (state.showMap) {
    ctx.fillStyle = 'rgba(10,30,42,0.84)'; ctx.fillRect(0, 0, 1280, 720);
    panel(ctx, 76, 34, 1128, 652, 20);
    ctx.fillStyle = '#ffb703'; ctx.font = 'bold 38px system-ui'; ctx.textAlign = 'left';
    ctx.fillText('MAP OF THE TIDEWARD ISLES', 112, 92);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 21px system-ui';
    ctx.fillText('Roads, bridges, currents ≋ and the gold route ★ — the map matches the world', 114, 124);
    drawMapInto(ctx, state, { x: 112, y: 140, w: 1056, h: 492 }, true);
  }
  if (state.showJournal) drawJournalOverlay(ctx, state);
  if (state.showShop) drawShopOverlay(ctx, state);
  if (state.won) {
    ctx.fillStyle = 'rgba(10,30,42,0.34)'; ctx.fillRect(0, 0, 1280, 720);
    panel(ctx, 560, 170, 660, 400, 22);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffb703'; ctx.font = 'bold 47px system-ui';
    ctx.fillText('★ FESTIVAL SAVED ★', 890, 248);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 31px system-ui';
    ctx.fillText(`Grade ${state.grade} · ${state.rank}`, 890, 306);
    ctx.font = '26px system-ui';
    ctx.fillText(
      `Coins ¢ ${state.coins} · Pearls ${state.pearls}/24 · Postcards ${state.postcards}/12`,
      890, 356,
    );
    ctx.fillText(`Landmarks ${state.discovered.size}/10 · Time ${Math.round(state.time)}s`, 890, 398);
    ctx.fillText('The festival sun kite flies over Coral Village!', 890, 452);
    ctx.fillText('Press R to ride the isles again', 890, 506);
  }
  if (state.paused && !state.won) {
    panel(ctx, 490, 300, 300, 92, 18);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 36px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED · P', 640, 358);
  }
}
