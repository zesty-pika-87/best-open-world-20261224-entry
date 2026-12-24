// Canvas rendering: sea, islands, roads, landmarks, people and vehicles.
import { PALETTE, ISLANDS, BRIDGES, ROADS, LANDMARKS } from './config.js';

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
export function drawTerrain(ctx, cam, time) {
  ctx.fillStyle = PALETTE.seaDeep; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = PALETTE.sea; ctx.fillRect(0, 0, 1280, 720);
  ctx.strokeStyle = 'rgba(191,238,242,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const wx = ((i * 373 + Math.sin(time * 0.7 + i) * 22) % 3400) - cam.x;
    const wy = ((i * 541) % 2500) - cam.y;
    if (wx < -90 || wy < -30 || wx > 1370 || wy > 750) continue;
    ctx.beginPath(); ctx.arc(wx, wy, 34, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  for (const isl of ISLANDS) {
    ellipse(ctx, isl.x - cam.x, isl.y - cam.y + 14, isl.rx + 26, isl.ry + 26, PALETTE.foam);
    ellipse(ctx, isl.x - cam.x, isl.y - cam.y, isl.rx + 12, isl.ry + 12, PALETTE.sand);
    ellipse(ctx, isl.x - cam.x, isl.y - cam.y, isl.rx - 46, isl.ry - 46, PALETTE.grass);
    ellipse(ctx, isl.x - cam.x - isl.rx * 0.18, isl.y - cam.y - isl.ry * 0.2, isl.rx * 0.55, isl.ry * 0.5, PALETTE.grassDark);
  }
  for (const b of BRIDGES) {
    ctx.fillStyle = '#9a6a44';
    ctx.fillRect(b.x1 - cam.x, b.y1 - cam.y, b.x2 - b.x1, b.y2 - b.y1);
    ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 4;
    ctx.strokeRect(b.x1 - cam.x, b.y1 - cam.y, b.x2 - b.x1, b.y2 - b.y1);
    ctx.fillStyle = '#c98f57';
    for (let x = b.x1; x < b.x2; x += 26) ctx.fillRect(x - cam.x, b.y1 - cam.y + 4, 12, b.y2 - b.y1 - 8);
  }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const pass of [[44, '#d9b878'], [34, PALETTE.road]]) {
    ctx.strokeStyle = pass[1]; ctx.lineWidth = pass[0];
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x - cam.x, y - cam.y) : ctx.lineTo(x - cam.x, y - cam.y));
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(255,250,230,0.75)'; ctx.lineWidth = 4; ctx.setLineDash([22, 26]);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x - cam.x, y - cam.y) : ctx.lineTo(x - cam.x, y - cam.y));
    ctx.stroke();
  }
  ctx.setLineDash([]);
}
function drawHouse(ctx, h, cam) {
  const x = h.x - cam.x, y = h.y - cam.y;
  if (x < -140 || y < -140 || x > 1420 || y > 860) return;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(x, y + h.h * 0.55, h.w * 0.55, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.wall; ctx.fillRect(x - h.w / 2, y - h.h / 2, h.w, h.h);
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(x - h.w / 2 - 10, y - h.h / 2); ctx.lineTo(x, y - h.h / 2 - 40);
  ctx.lineTo(x + h.w / 2 + 10, y - h.h / 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a4a2b'; ctx.fillRect(x - 10, y + 2, 20, h.h / 2 - 2);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x - h.w / 2 + 10, y - 8, 16, 16); ctx.fillRect(x + h.w / 2 - 26, y - 8, 16, 16);
}
function drawPalm(ctx, p, cam, time) {
  const x = p.x - cam.x, y = p.y - cam.y;
  if (x < -70 || y < -90 || x > 1350 || y > 790) return;
  const sway = Math.sin(time * 1.4 + p.x * 0.01) * 4;
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 7 * p.s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + p.lean * 30, y - 34 * p.s, x + p.lean * 52 + sway, y - 58 * p.s); ctx.stroke();
  const tx = x + p.lean * 52 + sway, ty = y - 58 * p.s;
  ctx.strokeStyle = PALETTE.forest; ctx.lineWidth = 6 * p.s;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    ctx.beginPath(); ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * 34 * p.s, ty + Math.sin(a) * 16 * p.s - 12,
      tx + Math.cos(a) * 52 * p.s, ty + Math.sin(a) * 26 * p.s + 8);
    ctx.stroke();
  }
}
export function drawLandmark(ctx, lm, cam, time) {
  const x = lm.x - cam.x, y = lm.y - cam.y;
  if (x < -320 || y < -360 || x > 1600 || y > 1040) return;
  if (lm.id === 'lighthouse') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#e4574d' : '#ffffff';
      ctx.fillRect(x - 30 + i * 3, y - i * 42, 60 - i * 6, 44);
    }
    ctx.fillStyle = '#17323f'; ctx.fillRect(x - 22, y - 238, 44, 34);
    ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(x, y - 221, 13, 0, Math.PI * 2); ctx.fill();
    const beam = Math.sin(time * 0.9) * 0.5;
    ctx.fillStyle = 'rgba(255,224,102,0.20)';
    ctx.beginPath(); ctx.moveTo(x, y - 221);
    ctx.lineTo(x + Math.cos(beam) * 430, y - 221 + Math.sin(beam) * 430 - 60);
    ctx.lineTo(x + Math.cos(beam) * 430, y - 221 + Math.sin(beam) * 430 + 60);
    ctx.closePath(); ctx.fill();
  } else if (lm.id === 'volcano') {
    ctx.fillStyle = '#6d5a52';
    ctx.beginPath(); ctx.moveTo(x - 210, y + 90); ctx.lineTo(x - 40, y - 190);
    ctx.lineTo(x + 55, y - 190); ctx.lineTo(x + 220, y + 90); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a7368';
    ctx.beginPath(); ctx.moveTo(x - 40, y - 190); ctx.lineTo(x + 55, y - 190);
    ctx.lineTo(x + 120, y + 90); ctx.lineTo(x - 20, y + 90); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff7b3f'; ctx.beginPath(); ctx.ellipse(x + 8, y - 190, 48, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 20, y - 182);
    ctx.quadraticCurveTo(x + 70, y - 60, x + 45, y + 70); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(x + Math.sin(time + i * 2) * 18, y - 235 - i * 34, 22 + i * 9, 0, Math.PI * 2); ctx.fill();
    }
  } else if (lm.id === 'observatory') {
    ctx.fillStyle = '#e8eef4'; ctx.fillRect(x - 78, y - 40, 156, 92);
    ctx.fillStyle = '#31556e'; ctx.beginPath(); ctx.arc(x, y - 40, 82, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#d9e6ef'; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 18, y - 92); ctx.lineTo(x + 108, y - 168); ctx.stroke();
    ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.arc(x + 112, y - 172, 13, 0, Math.PI * 2); ctx.fill();
  } else if (lm.id === 'shrine') {
    ctx.fillStyle = '#8d99ae';
    for (let i = 0; i < 4; i++) ctx.fillRect(x - 90 + i * 16, y + 34 - i * 22, 180 - i * 32, 22);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(x - 58, y - 128, 18, 96); ctx.fillRect(x + 40, y - 128, 18, 96);
    ctx.fillRect(x - 86, y - 150, 172, 20); ctx.fillRect(x - 66, y - 112, 132, 14);
    ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(x, y - 84, 17, 0, Math.PI * 2); ctx.fill();
  } else if (lm.id === 'market') {
    const cols = ['#ff6b5e', '#ffb703', '#1f9e8f', '#7c5cbf'];
    for (let i = 0; i < 4; i++) {
      const sx = x - 150 + i * 96, sy = y - 66 + (i % 2) * 118;
      ctx.fillStyle = '#fff3d6'; ctx.fillRect(sx - 38, sy, 76, 46);
      ctx.fillStyle = cols[i];
      ctx.beginPath(); ctx.moveTo(sx - 48, sy); ctx.lineTo(sx, sy - 42); ctx.lineTo(sx + 48, sy);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffb703';
      for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(sx - 24 + j * 16, sy + 24, 7, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.strokeStyle = 'rgba(23,50,63,0.6)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 190, y - 128); ctx.quadraticCurveTo(x, y - 82, x + 190, y - 128); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = cols[i % 4];
      ctx.beginPath(); ctx.arc(x - 168 + i * 42, y - 112 + Math.sin(i) * 8, 10, 0, Math.PI * 2); ctx.fill();
    }
  } else if (lm.id === 'harbor') {
    ctx.fillStyle = '#9a6a44'; ctx.fillRect(x - 30, y + 30, 260, 34);
    ctx.fillStyle = '#6e4a2c';
    for (let i = 0; i < 6; i++) ctx.fillRect(x - 16 + i * 46, y + 58, 12, 42);
    drawBoatShape(ctx, x + 150, y + 118, 0.3, '#1f9e8f');
    drawBoatShape(ctx, x - 120, y + 150, -0.4, '#e4574d');
  } else if (lm.id === 'orchard') {
    ctx.fillStyle = '#7a4a2b'; ctx.fillRect(x - 8, y - 60, 16, 70);
    ctx.fillStyle = '#2e7d46'; ctx.beginPath(); ctx.arc(x, y - 96, 58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb703';
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.arc(x + Math.cos(i * 2.4) * 40, y - 96 + Math.sin(i * 2.4) * 36, 8, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.font = 'bold 21px system-ui, sans-serif'; ctx.textAlign = 'center';
  const label = `${lm.icon} ${lm.name}`;
  const w = ctx.measureText(label).width + 26;
  ctx.fillStyle = 'rgba(18,42,54,0.82)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y + 58, w, 34, 9); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillText(label, x, y + 82);
}
export function drawBoatShape(ctx, x, y, angle, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.ellipse(-8, 16, 62, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(-58, -14); ctx.lineTo(62, -14); ctx.lineTo(38, 20); ctx.lineTo(-36, 20);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d6'; ctx.fillRect(-26, -38, 44, 26);
  ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(26, -14); ctx.lineTo(26, -86); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(30, -84); ctx.lineTo(30, -20); ctx.lineTo(74, -20); ctx.closePath(); ctx.fill();
  ctx.restore();
}
export function drawScooter(ctx, x, y, angle, rider) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(0, 16, 52, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17323f';
  ctx.beginPath(); ctx.arc(-36, 10, 15, 0, Math.PI * 2); ctx.arc(38, 10, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9e6ef';
  ctx.beginPath(); ctx.arc(-36, 10, 6, 0, Math.PI * 2); ctx.arc(38, 10, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e4574d';
  ctx.beginPath(); ctx.roundRect(-44, -14, 88, 26, 13); ctx.fill();
  ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.roundRect(-16, -24, 42, 15, 7); ctx.fill();
  ctx.strokeStyle = '#17323f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(34, -8); ctx.lineTo(46, -34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(34, -34); ctx.lineTo(58, -34); ctx.stroke();
  ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(50, -22, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(-62, -34, 26, 26);
  ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 3; ctx.strokeRect(-62, -34, 26, 26);
  if (rider) drawPerson(ctx, 0, -34, 1, '#1f9e8f', true);
  ctx.restore();
}
export function drawPerson(ctx, x, y, scale, shirt, seated = false, phase = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  if (!seated) {
    ctx.strokeStyle = '#31556e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    const swing = Math.sin(phase) * 11;
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(-7 + swing, 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(7 - swing, 30); ctx.stroke();
  }
  ctx.fillStyle = shirt;
  ctx.beginPath(); ctx.roundRect(-14, -22, 28, 34, 10); ctx.fill();
  ctx.strokeStyle = '#f2c49b'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-12, -14); ctx.lineTo(seated ? 24 : -22, seated ? -4 : 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -14); ctx.lineTo(seated ? 26 : 22, seated ? -6 : 8); ctx.stroke();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(0, -36, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath(); ctx.ellipse(0, -46, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -50, 12, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#17323f';
  ctx.beginPath(); ctx.arc(-5, -36, 2.4, 0, Math.PI * 2); ctx.arc(5, -36, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
export function drawWorld(ctx, state, world, time) {
  const cam = state.camera;
  drawTerrain(ctx, cam, time);
  for (const f of world.flowers) {
    const x = f.x - cam.x, y = f.y - cam.y;
    if (x < -20 || y < -20 || x > 1300 || y > 740) continue;
    ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
  }
  for (const r of world.rocks) {
    const x = r.x - cam.x, y = r.y - cam.y;
    if (x < -60 || y < -60 || x > 1340 || y > 780) continue;
    ctx.fillStyle = '#8d99ae'; ctx.beginPath(); ctx.arc(x, y, r.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#aeb9c6'; ctx.beginPath(); ctx.arc(x - r.r * 0.3, y - r.r * 0.3, r.r * 0.55, 0, Math.PI * 2); ctx.fill();
  }
  const sorted = [
    ...world.houses.map((h) => ({ y: h.y, draw: () => drawHouse(ctx, h, cam) })),
    ...world.palms.map((p) => ({ y: p.y, draw: () => drawPalm(ctx, p, cam, time) })),
    ...LANDMARKS.map((lm) => ({ y: lm.y + 40, draw: () => drawLandmark(ctx, lm, cam, time) })),
  ].sort((a, b) => a.y - b.y);
  for (const item of sorted) item.draw();
  for (const coin of world.coins) {
    if (coin.taken) continue;
    const x = coin.x - cam.x, y = coin.y - cam.y + Math.sin(time * 3 + coin.x) * 4;
    if (x < -30 || y < -30 || x > 1310 || y > 750) continue;
    ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c77f0a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('¢', x, y + 5);
  }
  for (const v of world.villagers) {
    const x = v.x - cam.x, y = v.y - cam.y;
    if (x < -60 || y < -80 || x > 1340 || y > 800) continue;
    drawPerson(ctx, x, y, 0.78, v.shirt, false, v.phase);
  }
  if (state.vehicle !== 'scooter') {
    drawScooter(ctx, state.scooter.x - cam.x, state.scooter.y - cam.y, state.scooter.angle, false);
  }
  if (state.vehicle !== 'boat') {
    drawBoatShape(ctx, state.boat.x - cam.x, state.boat.y - cam.y, state.boat.angle, '#1f9e8f');
  }
  const px = state.player.x - cam.x, py = state.player.y - cam.y;
  if (state.objective) {
    const ox = state.objective.x - cam.x, oy = state.objective.y - cam.y;
    const pulse = 54 + Math.sin(time * 4) * 10;
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(ox, oy, pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.moveTo(ox - 18, oy - 128); ctx.lineTo(ox + 18, oy - 128); ctx.lineTo(ox, oy - 92);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,183,3,0.85)'; ctx.lineWidth = 5; ctx.setLineDash([14, 14]);
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ox, oy); ctx.stroke(); ctx.setLineDash([]);
  }
  if (state.vehicle === 'scooter') drawScooter(ctx, px, py, state.player.angle, true);
  else if (state.vehicle === 'boat') {
    drawBoatShape(ctx, px, py, state.player.angle, '#1f9e8f');
    drawPerson(ctx, px, py - 26, 1, '#1f9e8f', true);
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(px, py + 30, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
    drawPerson(ctx, px, py, 1.18, '#1f9e8f', false, state.walkPhase);
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(px + 14, py - 30, 24, 24);
    ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 3; ctx.strokeRect(px + 14, py - 30, 24, 24);
  }
  for (const p of state.particles) {
    ctx.fillStyle = p.color; ctx.globalAlpha = Math.max(0, p.life);
    ctx.beginPath(); ctx.arc(p.x - cam.x, p.y - cam.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const dusk = state.dusk;
  if (dusk > 0.02) {
    ctx.fillStyle = `rgba(255,120,60,${dusk * 0.20})`; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = `rgba(30,30,90,${dusk * 0.16})`; ctx.fillRect(0, 0, 1280, 720);
  }
}
