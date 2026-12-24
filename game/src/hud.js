// HUD: title ribbon, quest panel, route minimap, big map and banners.
import { PALETTE, ISLANDS, LANDMARKS, WORLD } from './config.js';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
}
function mapPoint(x, y, box) {
  return [box.x + (x / WORLD.width) * box.w, box.y + (y / WORLD.height) * box.h];
}
export function drawMapInto(ctx, state, box, labels) {
  ctx.fillStyle = '#14637f';
  ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 12); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 12); ctx.clip();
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
  }
  if (state.objective) {
    const [px, py] = mapPoint(state.player.x, state.player.y, box);
    const [ox, oy] = mapPoint(state.objective.x, state.objective.y, box);
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = labels ? 6 : 4; ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.moveTo(px, py);
    ctx.quadraticCurveTo((px + ox) / 2, Math.min(py, oy) - box.h * 0.08, ox, oy);
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.arc(ox, oy, labels ? 13 : 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#17323f'; ctx.font = `bold ${labels ? 17 : 12}px system-ui`;
    ctx.textAlign = 'center'; ctx.fillText('★', ox, oy + (labels ? 6 : 4));
  }
  for (const lm of LANDMARKS) {
    const [x, y] = mapPoint(lm.x, lm.y, box);
    const found = state.discovered.has(lm.id);
    ctx.fillStyle = found ? '#ffffff' : 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.arc(x, y, labels ? 6 : 4, 0, Math.PI * 2); ctx.fill();
    if (labels) {
      ctx.font = 'bold 19px system-ui'; ctx.fillStyle = '#ffffff';
      const text = `${lm.icon} ${lm.name}`;
      if (x > box.x + box.w - 230) { ctx.textAlign = 'right'; ctx.fillText(text, x - 12, y + 6); }
      else { ctx.textAlign = 'left'; ctx.fillText(text, x + 12, y + 6); }
    }
  }
  const [px, py] = mapPoint(state.player.x, state.player.y, box);
  ctx.fillStyle = '#ff6b5e'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(px, py, labels ? 12 : 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = `bold ${labels ? 16 : 11}px system-ui`;
  ctx.textAlign = 'center'; ctx.fillText('YOU', px, py - (labels ? 18 : 14));
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 12); ctx.stroke();
}
export function drawHud(ctx, state) {
  panel(ctx, 18, 16, 470, 86);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb703'; ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText('TIDEWARD ISLES', 36, 58);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('OPEN WORLD COURIER · THREE ISLES', 38, 86);
  if (state.questText) {
    panel(ctx, 18, 114, 640, 92);
    ctx.fillStyle = '#ffb703'; ctx.font = 'bold 20px system-ui';
    ctx.fillText(`TASK ${Math.min(state.questIndex + 1, 6)}/6 · ${state.distanceText}`, 36, 144);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 23px system-ui';
    ctx.fillText(state.questText, 36, 178);
  }
  panel(ctx, 18, 622, 690, 82);
  ctx.font = 'bold 24px system-ui'; ctx.fillStyle = '#ffffff';
  const vehicle = state.vehicle === 'scooter' ? '🛵 SCOOTER' : state.vehicle === 'boat' ? '⛵ BOAT' : '🚶 ON FOOT';
  ctx.fillText(`${vehicle}   ♥ ${state.health}   ¢ ${state.coins}   ◆ ${state.discovered.size}/8 FOUND`, 36, 656);
  ctx.font = '19px system-ui'; ctx.fillStyle = '#cfe8ef';
  ctx.fillText('WASD move · Shift sprint · E ride / sail · M map · Click set route', 36, 686);
  const box = { x: 948, y: 16, w: 314, h: 232 };
  panel(ctx, box.x - 10, box.y - 10, box.w + 20, box.h + 52);
  drawMapInto(ctx, state, box, false);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('MAP · ROUTE TO ★', box.x + box.w / 2, box.y + box.h + 32);
  if (state.banner) {
    const w = Math.min(920, 60 + state.banner.length * 17);
    panel(ctx, (1280 - w) / 2, 532, w, 70, 18);
    ctx.fillStyle = '#ffb703'; ctx.font = 'bold 32px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(state.banner, 640, 578);
  }
  if (state.showMap) {
    ctx.fillStyle = 'rgba(10,30,42,0.82)'; ctx.fillRect(0, 0, 1280, 720);
    panel(ctx, 90, 42, 1100, 636, 20);
    ctx.fillStyle = '#ffb703'; ctx.font = 'bold 38px system-ui'; ctx.textAlign = 'left';
    ctx.fillText('MAP OF THE TIDEWARD ISLES', 126, 98);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 21px system-ui';
    ctx.fillText('Follow the gold route · bridges join the isles · sail the blue sea', 128, 130);
    drawMapInto(ctx, state, { x: 126, y: 148, w: 1028, h: 486 }, true);
  }
  if (state.won) {
    ctx.fillStyle = 'rgba(10,30,42,0.55)'; ctx.fillRect(0, 0, 1280, 720);
    panel(ctx, 290, 190, 700, 330, 22);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffb703'; ctx.font = 'bold 56px system-ui';
    ctx.fillText('★ ALL DELIVERIES DONE ★', 640, 272);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 30px system-ui';
    ctx.fillText(`Coins ¢ ${state.coins} · Landmarks ${state.discovered.size}/8`, 640, 336);
    ctx.font = '25px system-ui';
    ctx.fillText('The festival sun kite flies over Coral Village!', 640, 386);
    ctx.fillText('Press R to ride the isles again', 640, 446);
  }
  if (state.paused && !state.won) {
    panel(ctx, 490, 300, 300, 92, 18);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 36px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED · P', 640, 358);
  }
}
