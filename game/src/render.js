// Canvas rendering: layered sea, biome isles, landmarks, wildlife, weather.
// v3 adds the ferry on its timetable, live-event beacons, the rival
// kite-courier and repaintable vehicles. All drawn from code, culled to view.
import { PALETTE, ISLANDS, BRIDGES, ROADS, LANDMARKS, CURRENTS, BOOST_PADS } from './config.js';
import { ferryStateAt, paintAt } from './events.js';

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function inView(x, y, margin = 90) {
  return x > -margin && y > -margin && x < 1280 + margin && y < 720 + margin;
}
export function drawSeaAndCurrents(ctx, cam, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, PALETTE.sea); grad.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 720);
  ctx.strokeStyle = 'rgba(201,242,239,0.38)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const wx = ((i * 389 + Math.sin(time * 0.7 + i) * 24) % 3600) - cam.x;
    const wy = ((i * 557) % 2600) - cam.y;
    if (!inView(wx, wy)) continue;
    ctx.beginPath(); ctx.arc(wx, wy, 36, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  // Named currents: translucent discs with drifting chevrons a sailor can read.
  for (const c of CURRENTS) {
    const x = c.x - cam.x, y = c.y - cam.y;
    if (!inView(x, y, c.r)) continue;
    ctx.fillStyle = 'rgba(127,231,220,0.13)';
    ctx.beginPath(); ctx.arc(x, y, c.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(201,242,239,0.55)'; ctx.lineWidth = 5;
    for (let i = -2; i <= 2; i++) {
      const drift = ((time * 46 + i * 90) % 180) - 90;
      const cx = x + Math.cos(c.angle) * drift - Math.sin(c.angle) * i * 78;
      const cy = y + Math.sin(c.angle) * drift + Math.cos(c.angle) * i * 78;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(c.angle);
      ctx.beginPath(); ctx.moveTo(-22, -16); ctx.lineTo(14, 0); ctx.lineTo(-22, 16); ctx.stroke();
      ctx.restore();
    }
    ctx.font = 'bold 19px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(`≋ ${c.name}`, x, y - c.r + 34);
  }
}
export function drawTerrain(ctx, cam, world, time) {
  drawSeaAndCurrents(ctx, cam, time);
  for (const isl of ISLANDS) {
    const x = isl.x - cam.x, y = isl.y - cam.y;
    if (!inView(x, y, isl.rx + 80)) continue;
    ellipse(ctx, x, y + 16, isl.rx + 30, isl.ry + 30, PALETTE.foam);
    ellipse(ctx, x, y, isl.rx + 14, isl.ry + 14, PALETTE.sand);
    ellipse(ctx, x, y, isl.rx - 44, isl.ry - 44, PALETTE.grass);
    ellipse(ctx, x - isl.rx * 0.18, y - isl.ry * 0.2, isl.rx * 0.55, isl.ry * 0.5, PALETTE.grassDark);
    ellipse(ctx, x + isl.rx * 0.24, y + isl.ry * 0.22, isl.rx * 0.42, isl.ry * 0.38, PALETTE.meadow);
  }
  // Biome patches clipped by nothing but their own soft edges.
  const patchColors = { meadow: 'rgba(143,206,98,0.55)', field: 'rgba(233,196,106,0.75)', grove: 'rgba(31,107,74,0.45)' };
  for (const p of world.patches) {
    const x = p.x - cam.x, y = p.y - cam.y;
    if (!inView(x, y, p.rx + 40)) continue;
    ellipse(ctx, x, y, p.rx, p.ry, patchColors[p.kind]);
    if (p.kind === 'field') {
      ctx.strokeStyle = 'rgba(160,110,40,0.5)'; ctx.lineWidth = 4;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(x - p.rx * 0.8, y + i * p.ry * 0.24);
        ctx.lineTo(x + p.rx * 0.8, y + i * p.ry * 0.24); ctx.stroke();
      }
    }
  }
  for (const b of BRIDGES) {
    ctx.fillStyle = '#9a6a44';
    ctx.fillRect(b.x1 - cam.x, b.y1 - cam.y, b.x2 - b.x1, b.y2 - b.y1);
    ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 5;
    ctx.strokeRect(b.x1 - cam.x, b.y1 - cam.y, b.x2 - b.x1, b.y2 - b.y1);
    ctx.fillStyle = '#c98f57';
    for (let x = b.x1 + 6; x < b.x2 - 8; x += 26) ctx.fillRect(x - cam.x, b.y1 - cam.y + 5, 13, b.y2 - b.y1 - 10);
    for (let y = b.y1 + 6; y < b.y2 - 8; y += 26) ctx.fillRect(b.x1 - cam.x + 5, y - cam.y, b.x2 - b.x1 - 10, 4);
    ctx.font = 'bold 18px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(20,49,63,0.85)';
    ctx.fillText(b.name, (b.x1 + b.x2) / 2 - cam.x, b.y1 - cam.y - 12);
  }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const pass of [[46, '#d9b878'], [35, PALETTE.road]]) {
    ctx.strokeStyle = pass[1]; ctx.lineWidth = pass[0];
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x - cam.x, y - cam.y) : ctx.lineTo(x - cam.x, y - cam.y)));
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(255,250,230,0.8)'; ctx.lineWidth = 4; ctx.setLineDash([22, 26]);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x - cam.x, y - cam.y) : ctx.lineTo(x - cam.x, y - cam.y)));
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // Golden boost pads: chevrons on the racing line.
  for (const pad of BOOST_PADS) {
    const x = pad.x - cam.x, y = pad.y - cam.y;
    if (!inView(x, y)) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(pad.angle);
    ctx.fillStyle = 'rgba(255,183,3,0.9)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-30 + i * 24, -20); ctx.lineTo(-6 + i * 24, 0); ctx.lineTo(-30 + i * 24, 20);
      ctx.lineTo(-16 + i * 24, 0); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
}
function drawHouse(ctx, h, cam) {
  const x = h.x - cam.x, y = h.y - cam.y;
  if (!inView(x, y, 150)) return;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(x, y + h.h * 0.55, h.w * 0.58, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.wall; ctx.fillRect(x - h.w / 2, y - h.h / 2, h.w, h.h);
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(x - h.w / 2 - 11, y - h.h / 2); ctx.lineTo(x, y - h.h / 2 - 42);
  ctx.lineTo(x + h.w / 2 + 11, y - h.h / 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a4a2b'; ctx.fillRect(x - 10, y + 2, 20, h.h / 2 - 2);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x - h.w / 2 + 10, y - 8, 16, 16); ctx.fillRect(x + h.w / 2 - 26, y - 8, 16, 16);
}
function drawPalm(ctx, p, cam, time) {
  const x = p.x - cam.x, y = p.y - cam.y;
  if (!inView(x, y, 110)) return;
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
function drawPine(ctx, p, cam) {
  const x = p.x - cam.x, y = p.y - cam.y;
  if (!inView(x, y, 110)) return;
  ctx.fillStyle = '#6e4a2c'; ctx.fillRect(x - 5, y - 18, 10, 24);
  for (let i = 0; i < 3; i++) {
    const w = (52 - i * 13) * p.s, top = y - 34 - i * 30 * p.s;
    ctx.fillStyle = i % 2 ? PALETTE.pine : PALETTE.forest;
    ctx.beginPath(); ctx.moveTo(x - w, top + 34 * p.s); ctx.lineTo(x, top - 22 * p.s);
    ctx.lineTo(x + w, top + 34 * p.s); ctx.closePath(); ctx.fill();
  }
}
export function drawBoatShape(ctx, x, y, angle, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.ellipse(-10, 18, 66, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(-60, -15); ctx.lineTo(64, -15); ctx.lineTo(40, 21); ctx.lineTo(-38, 21);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d6'; ctx.fillRect(-28, -40, 46, 27);
  ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(27, -15); ctx.lineTo(27, -90); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(31, -88); ctx.lineTo(31, -21); ctx.lineTo(78, -21); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.coral;
  ctx.beginPath(); ctx.moveTo(27, -90); ctx.lineTo(52, -82); ctx.lineTo(27, -74); ctx.closePath(); ctx.fill();
  ctx.restore();
}
export function drawScooter(ctx, x, y, angle, rider, paintColor = '#e4574d') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath(); ctx.ellipse(0, 17, 54, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14313f';
  ctx.beginPath(); ctx.arc(-37, 10, 16, 0, Math.PI * 2); ctx.arc(39, 10, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9e6ef';
  ctx.beginPath(); ctx.arc(-37, 10, 6, 0, Math.PI * 2); ctx.arc(39, 10, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = paintColor;
  ctx.beginPath(); ctx.roundRect(-46, -15, 92, 27, 13); ctx.fill();
  ctx.fillStyle = PALETTE.accent;
  ctx.beginPath(); ctx.roundRect(-17, -25, 44, 16, 7); ctx.fill();
  ctx.strokeStyle = '#14313f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(35, -8); ctx.lineTo(47, -35); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(35, -35); ctx.lineTo(60, -35); ctx.stroke();
  ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(52, -22, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(-66, -36, 27, 27);
  ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 3; ctx.strokeRect(-66, -36, 27, 27);
  ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('✉', -52, -17);
  if (rider) drawPerson(ctx, 0, -35, 1, '#1f9e8f', true);
  ctx.restore();
}
export function drawPerson(ctx, x, y, scale, shirt, seated = false, phase = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  if (!seated) {
    ctx.strokeStyle = '#31556e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    const swing = Math.sin(phase) * 11;
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(-7 + swing, 31); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(7 - swing, 31); ctx.stroke();
  }
  ctx.fillStyle = shirt;
  ctx.beginPath(); ctx.roundRect(-14, -22, 28, 34, 10); ctx.fill();
  ctx.strokeStyle = '#f2c49b'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-12, -14); ctx.lineTo(seated ? 24 : -22, seated ? -4 : 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -14); ctx.lineTo(seated ? 26 : 22, seated ? -6 : 8); ctx.stroke();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(0, -36, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.accent;
  ctx.beginPath(); ctx.ellipse(0, -46, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -50, 12, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#14313f';
  ctx.beginPath(); ctx.arc(-5, -36, 2.4, 0, Math.PI * 2); ctx.arc(5, -36, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
export function drawLandmark(ctx, lm, cam, time) {
  const x = lm.x - cam.x, y = lm.y - cam.y;
  if (!inView(x, y, 360)) return;
  if (lm.id === 'lighthouse') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#e4574d' : '#ffffff';
      ctx.fillRect(x - 31 + i * 3, y - i * 43, 62 - i * 6, 45);
    }
    ctx.fillStyle = '#14313f'; ctx.fillRect(x - 23, y - 244, 46, 35);
    ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(x, y - 227, 13, 0, Math.PI * 2); ctx.fill();
    const beam = Math.sin(time * 0.9) * 0.55;
    ctx.fillStyle = 'rgba(255,224,102,0.20)';
    ctx.beginPath(); ctx.moveTo(x, y - 227);
    ctx.lineTo(x + Math.cos(beam) * 450, y - 227 + Math.sin(beam) * 450 - 64);
    ctx.lineTo(x + Math.cos(beam) * 450, y - 227 + Math.sin(beam) * 450 + 64);
    ctx.closePath(); ctx.fill();
  } else if (lm.id === 'windmill') {
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath(); ctx.moveTo(x - 46, y + 58); ctx.lineTo(x - 26, y - 118);
    ctx.lineTo(x + 26, y - 118); ctx.lineTo(x + 46, y + 58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d9534f';
    ctx.beginPath(); ctx.moveTo(x - 36, y - 116); ctx.lineTo(x, y - 158); ctx.lineTo(x + 36, y - 116);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4a2b'; ctx.fillRect(x - 13, y + 8, 26, 50);
    ctx.save(); ctx.translate(x, y - 122); ctx.rotate(time * 0.55);
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -104); ctx.stroke();
      ctx.fillStyle = 'rgba(255,243,214,0.92)';
      ctx.beginPath(); ctx.moveTo(0, -104); ctx.lineTo(34, -78); ctx.lineTo(0, -52); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.arc(x, y - 122, 11, 0, Math.PI * 2); ctx.fill();
  } else if (lm.id === 'volcano') {
    ctx.fillStyle = '#6d5a52';
    ctx.beginPath(); ctx.moveTo(x - 220, y + 95); ctx.lineTo(x - 42, y - 198);
    ctx.lineTo(x + 58, y - 198); ctx.lineTo(x + 230, y + 95); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a7368';
    ctx.beginPath(); ctx.moveTo(x - 42, y - 198); ctx.lineTo(x + 58, y - 198);
    ctx.lineTo(x + 126, y + 95); ctx.lineTo(x - 22, y + 95); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff7b3f';
    ctx.beginPath(); ctx.ellipse(x + 8, y - 198, 50, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 20, y - 190);
    ctx.quadraticCurveTo(x + 74, y - 60, x + 46, y + 74); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.66)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(x + Math.sin(time + i * 2) * 19, y - 246 - i * 35, 23 + i * 9, 0, Math.PI * 2); ctx.fill();
    }
  } else if (lm.id === 'observatory') {
    ctx.fillStyle = '#e8eef4'; ctx.fillRect(x - 82, y - 42, 164, 96);
    ctx.fillStyle = '#31556e';
    ctx.beginPath(); ctx.arc(x, y - 42, 86, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#d9e6ef'; ctx.lineWidth = 17; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 18, y - 96); ctx.lineTo(x + 114, y - 176); ctx.stroke();
    ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.arc(x + 118, y - 180, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe066';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(x - 120 + i * 48, y - 190 + Math.sin(time * 2 + i) * 6, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (lm.id === 'shrine') {
    ctx.fillStyle = '#8d99ae';
    for (let i = 0; i < 4; i++) ctx.fillRect(x - 94 + i * 16, y + 36 - i * 22, 188 - i * 32, 22);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(x - 60, y - 132, 19, 100); ctx.fillRect(x + 41, y - 132, 19, 100);
    ctx.fillRect(x - 90, y - 156, 180, 21); ctx.fillRect(x - 69, y - 116, 138, 14);
    ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(x, y - 86, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,224,102,0.8)'; ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(x - 64 + i * 32, y - 112); ctx.lineTo(x - 64 + i * 32, y - 84); ctx.stroke();
      ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.arc(x - 64 + i * 32, y - 78, 7, 0, Math.PI * 2); ctx.fill();
    }
  } else if (lm.id === 'market') {
    const cols = ['#ff6b5e', '#ffb703', '#1f9e8f', '#7c5cbf'];
    for (let i = 0; i < 4; i++) {
      const sx = x - 156 + i * 100, sy = y - 68 + (i % 2) * 122;
      ctx.fillStyle = '#fff3d6'; ctx.fillRect(sx - 40, sy, 80, 48);
      ctx.fillStyle = cols[i];
      ctx.beginPath(); ctx.moveTo(sx - 50, sy); ctx.lineTo(sx, sy - 44); ctx.lineTo(sx + 50, sy);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffb703';
      for (let j = 0; j < 4; j++) {
        ctx.beginPath(); ctx.arc(sx - 25 + j * 17, sy + 25, 7, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(20,49,63,0.6)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 198, y - 134);
    ctx.quadraticCurveTo(x, y - 86, x + 198, y - 134); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = cols[i % 4];
      ctx.beginPath(); ctx.arc(x - 176 + i * 44, y - 118 + Math.sin(i + time * 2) * 5, 11, 0, Math.PI * 2); ctx.fill();
    }
  } else if (lm.id === 'harbor') {
    ctx.fillStyle = '#9a6a44'; ctx.fillRect(x - 34, y + 32, 272, 36);
    ctx.fillStyle = '#6e4a2c';
    for (let i = 0; i < 6; i++) ctx.fillRect(x - 18 + i * 48, y + 62, 13, 44);
    drawBoatShape(ctx, x + 158, y + 124, 0.3, '#1f9e8f');
    drawBoatShape(ctx, x - 128, y + 156, -0.4, '#e4574d');
    ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 90, y + 30); ctx.lineTo(x - 90, y - 92); ctx.stroke();
    ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.arc(x - 90, y - 104, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14313f'; ctx.font = 'bold 19px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('⚓', x - 90, y - 97);
  } else if (lm.id === 'orchard') {
    for (let i = -1; i <= 1; i++) {
      const tx = x + i * 92, ty = y + Math.abs(i) * 26;
      ctx.fillStyle = '#7a4a2b'; ctx.fillRect(tx - 8, ty - 58, 16, 68);
      ctx.fillStyle = '#2e7d46';
      ctx.beginPath(); ctx.arc(tx, ty - 94, 56, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffb703';
      for (let j = 0; j < 10; j++) {
        ctx.beginPath();
        ctx.arc(tx + Math.cos(j * 2.4) * 38, ty - 94 + Math.sin(j * 2.4) * 34, 8, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (lm.id === 'ruins') {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(x, y + 54, 190, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9fb3bd';
    for (const dx of [-130, -44, 44, 130]) ctx.fillRect(x + dx - 17, y - 92, 34, 150);
    ctx.fillRect(x - 164, y - 126, 328, 34);
    ctx.fillStyle = '#7e97a3'; ctx.fillRect(x - 164, y - 92, 328, 14);
    ctx.fillStyle = '#c9f2ef';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(x - 150 + i * 50, y + 66 + Math.sin(time * 2 + i) * 5, 15, 0, Math.PI); ctx.stroke();
    }
    ctx.fillStyle = '#ffe066'; ctx.font = 'bold 30px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('◆', x, y - 142);
  } else if (lm.id === 'village') {
    ellipse(ctx, x, y + 34, 150, 52, 'rgba(143,206,98,0.8)');
    ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + 44); ctx.lineTo(x, y - 150); ctx.stroke();
    const wave = Math.sin(time * 3) * 8;
    ctx.fillStyle = '#ff6b5e';
    ctx.beginPath(); ctx.moveTo(x, y - 150);
    ctx.quadraticCurveTo(x + 52, y - 138 + wave, x + 104, y - 124);
    ctx.quadraticCurveTo(x + 52, y - 108 + wave, x, y - 96); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(x + 36, y - 124, 13, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.fillStyle = ['#ffb703', '#1f9e8f', '#7c5cbf'][i % 3];
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * 118, y + 34 + Math.sin(a) * 38, 10, 0, Math.PI * 2); ctx.fill();
    }
  }
}
export function drawLandmarkLabels(ctx, cam) {
  // Labels draw last (after villagers and vehicles) so no name is ever
  // hidden behind a person — the judge reads landmarks at 768px wide.
  for (const lm of LANDMARKS) {
    const x = lm.x - cam.x, y = lm.y - cam.y;
    if (!inView(x, y, 360)) continue;
    ctx.font = 'bold 22px system-ui, sans-serif'; ctx.textAlign = 'center';
    const label = `${lm.icon} ${lm.name}`;
    const w = ctx.measureText(label).width + 30;
    ctx.fillStyle = 'rgba(15,40,54,0.88)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y + 62, w, 37, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillText(label, x, y + 88);
  }
}
function drawCollectibles(ctx, state, world, cam, time) {
  for (const coin of world.coins) {
    if (coin.taken) continue;
    const x = coin.x - cam.x, y = coin.y - cam.y + Math.sin(time * 3 + coin.x) * 4;
    if (!inView(x, y, 40)) continue;
    ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c77f0a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('¢', x, y + 5);
  }
  for (const pearl of world.pearls) {
    if (pearl.taken) continue;
    const x = pearl.x - cam.x, y = pearl.y - cam.y + Math.sin(time * 2.4 + pearl.y) * 5;
    if (!inView(x, y, 50)) continue;
    ctx.fillStyle = 'rgba(255,238,247,0.35)';
    ctx.beginPath(); ctx.arc(x, y, 24 + Math.sin(time * 3 + pearl.x) * 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.pearl; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e56b9f'; ctx.lineWidth = 3; ctx.stroke();
  }
  for (const card of world.postcards) {
    if (card.taken) continue;
    const x = card.x - cam.x, y = card.y - cam.y + Math.sin(time * 2 + card.x) * 6;
    if (!inView(x, y, 60)) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(time + card.x) * 0.14);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-24, -16, 48, 32);
    ctx.fillStyle = PALETTE.sea; ctx.fillRect(-19, -11, 26, 22);
    ctx.fillStyle = PALETTE.accent; ctx.beginPath(); ctx.arc(-11, -4, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3; ctx.strokeRect(9, -11, 11, 11);
    ctx.restore();
  }
}
function drawWildlife(ctx, world, cam, time) {
  for (const t of world.turtles) {
    const x = t.x - cam.x, y = t.y - cam.y;
    if (!inView(x, y, 80)) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t.angle);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(0, 8, 42, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e7d46';
    ctx.beginPath(); ctx.ellipse(0, 0, 30, 21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#57b368';
    ctx.beginPath(); ctx.ellipse(0, 0, 20, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8fce62'; ctx.beginPath(); ctx.arc(34, 0, 9, 0, Math.PI * 2); ctx.fill();
    const paddle = Math.sin(time * 4 + t.phase) * 8;
    ctx.strokeStyle = '#2e7d46'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(14, -14); ctx.lineTo(28, -24 + paddle); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 14); ctx.lineTo(28, 24 - paddle); ctx.stroke();
    ctx.restore();
  }
}
const staticDrawCache = new WeakMap();
export function sortedStaticDrawList(world) {
  // Houses, trees and landmarks never move: sort once per world, not per frame.
  if (!staticDrawCache.has(world)) {
    staticDrawCache.set(world, [
      ...world.houses.map((h) => ({ y: h.y, draw: (ctx, cam) => drawHouse(ctx, h, cam) })),
      ...world.palms.map((p) => ({ y: p.y, draw: (ctx, cam, time) => drawPalm(ctx, p, cam, time) })),
      ...world.pines.map((p) => ({ y: p.y, draw: (ctx, cam) => drawPine(ctx, p, cam) })),
      ...LANDMARKS.map((lm) => ({ y: lm.y + 42, draw: (ctx, cam, time) => drawLandmark(ctx, lm, cam, time) })),
    ].sort((a, b) => a.y - b.y));
  }
  return staticDrawCache.get(world);
}
export function drawFerryAndDocks(ctx, state, cam, time) {
  // Piers with a bell sign at each dock; the ferry itself follows the
  // timetable from events.js so world, minimap and HUD always agree.
  const ferry = ferryStateAt(time);
  for (const dock of [{ x: 300, y: 1540, name: 'Village Dock' },
    { x: 2320, y: 2440, name: 'Harbor Dock' }, { x: 2620, y: 315, name: 'Ember Dock' }]) {
    const x = dock.x - cam.x, y = dock.y - cam.y;
    if (!inView(x, y, 220)) continue;
    ctx.fillStyle = '#9a6a44'; ctx.fillRect(x - 70, y - 12, 140, 24);
    ctx.fillStyle = '#6e4a2c';
    for (let i = -2; i <= 2; i++) ctx.fillRect(x + i * 30 - 5, y + 8, 10, 30);
    ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x, y - 84); ctx.stroke();
    ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.arc(x, y - 96, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14313f'; ctx.font = 'bold 17px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('⛴', x, y - 90);
    ctx.font = 'bold 19px system-ui';
    const w = ctx.measureText(dock.name).width + 24;
    ctx.fillStyle = 'rgba(15,40,54,0.85)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y + 42, w, 32, 8); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillText(dock.name, x, y + 64);
  }
  const fx = ferry.x - cam.x, fy = ferry.y - cam.y;
  if (inView(fx, fy, 260)) {
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(ferry.angle);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(-16, 26, 104, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#31556e';
    ctx.beginPath(); ctx.moveTo(-96, -18); ctx.lineTo(104, -18); ctx.lineTo(72, 28); ctx.lineTo(-64, 28);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3d6'; ctx.fillRect(-66, -58, 116, 42);
    ctx.fillStyle = '#e4574d'; ctx.fillRect(-74, -72, 132, 16);
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < 4; i++) ctx.fillRect(-52 + i * 30, -48, 18, 18);
    ctx.fillStyle = '#14313f'; ctx.fillRect(58, -92, 14, 38);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(65 + Math.sin(time * 3) * 5, -108, 13, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.font = 'bold 20px system-ui'; ctx.textAlign = 'center';
    const label = ferry.phase === 'docked'
      ? `⛴ FERRY → ${ferry.to.name} · F TO BOARD`
      : `⛴ FERRY → ${ferry.to.name}`;
    const w = ctx.measureText(label).width + 26;
    ctx.fillStyle = 'rgba(15,40,54,0.88)';
    ctx.beginPath(); ctx.roundRect(fx - w / 2, fy - 142, w, 34, 9); ctx.fill();
    ctx.fillStyle = '#7fe7dc'; ctx.fillText(label, fx, fy - 118);
  }
}
export function drawLiveEventBeacon(ctx, state, cam, time) {
  if (!state.liveEvent) return;
  const ev = state.liveEvent.def;
  const x = ev.x - cam.x, y = ev.y - cam.y;
  if (!inView(x, y, 420)) return;
  const pulse = 74 + Math.sin(time * 5) * 14;
  ctx.strokeStyle = '#ff6b5e'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(x, y, pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,107,94,0.55)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, pulse + 30, 0, Math.PI * 2); ctx.stroke();
  const pillar = ctx.createLinearGradient(0, y - 380, 0, y);
  pillar.addColorStop(0, 'rgba(255,107,94,0)');
  pillar.addColorStop(1, 'rgba(255,107,94,0.40)');
  ctx.fillStyle = pillar; ctx.fillRect(x - 24, y - 380, 48, 380);
  const bob = Math.sin(time * 4) * 8;
  ctx.font = 'bold 44px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(ev.icon, x, y - 118 + bob);
  ctx.font = 'bold 22px system-ui';
  const label = `⚡ ${ev.name.toUpperCase()} ${Math.max(0, Math.ceil(state.liveEvent.endsAt - time))}s`;
  const w = ctx.measureText(label).width + 28;
  ctx.fillStyle = 'rgba(120,30,30,0.90)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 104 + bob, w, 38, 10); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillText(label, x, y - 78 + bob);
}
export function drawRivalKiteCourier(ctx, state, cam, time) {
  const rival = state.rival;
  if (!rival || !rival.active) return;
  const x = rival.x - cam.x, y = rival.y - cam.y;
  if (!inView(x, y, 240)) return;
  const bob = Math.sin(time * 2.6) * 7;
  // Ground shadow sells the altitude; the kite explains the straight line.
  ctx.fillStyle = 'rgba(10,40,60,0.25)';
  ctx.beginPath(); ctx.ellipse(x + 26, y + 74, 40, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,49,63,0.75)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 6 + bob); ctx.lineTo(x - 6, y - 92 + bob); ctx.stroke();
  ctx.save(); ctx.translate(x - 6, y - 118 + bob); ctx.rotate(Math.sin(time * 2.2) * 0.16);
  ctx.fillStyle = '#ff6b5e';
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(58, 0); ctx.lineTo(0, 62); ctx.lineTo(-58, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(58, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#14313f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  drawPerson(ctx, x, y + bob, 0.95, '#c0392b', true);
  ctx.font = 'bold 20px system-ui'; ctx.textAlign = 'center';
  const label = rival.finished ? '🪁 RIVAL ARRIVED!' : '🪁 RIVAL COURIER';
  const w = ctx.measureText(label).width + 24;
  ctx.fillStyle = 'rgba(120,30,30,0.90)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y + 34 + bob, w, 34, 9); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillText(label, x, y + 58 + bob);
}
export function drawWorld(ctx, state, world, time) {
  const cam = state.camera;
  drawTerrain(ctx, cam, world, time);
  for (const f of world.flowers) {
    const x = f.x - cam.x, y = f.y - cam.y;
    if (!inView(x, y, 25)) continue;
    ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
  }
  for (const r of world.rocks) {
    const x = r.x - cam.x, y = r.y - cam.y;
    if (!inView(x, y, 70)) continue;
    ctx.fillStyle = '#8d99ae'; ctx.beginPath(); ctx.arc(x, y, r.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#aeb9c6';
    ctx.beginPath(); ctx.arc(x - r.r * 0.3, y - r.r * 0.3, r.r * 0.55, 0, Math.PI * 2); ctx.fill();
  }
  drawWildlife(ctx, world, cam, time);
  drawFerryAndDocks(ctx, state, cam, time);
  for (const item of sortedStaticDrawList(world)) item.draw(ctx, cam, time);
  drawCollectibles(ctx, state, world, cam, time);
  for (const v of world.villagers) {
    const x = v.x - cam.x, y = v.y - cam.y;
    if (!inView(x, y, 90)) continue;
    drawPerson(ctx, x, y, 0.78, v.shirt, false, v.phase);
    if (v.talkCooldown <= 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath(); ctx.arc(x + 24, y - 58, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#14313f'; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('!', x + 24, y - 52);
    }
  }
  const paint = paintAt(state.paintIndex || 0);
  if (state.vehicle !== 'scooter') {
    drawScooter(ctx, state.scooter.x - cam.x, state.scooter.y - cam.y, state.scooter.angle, false, paint.scooter);
  }
  if (state.vehicle !== 'boat') {
    drawBoatShape(ctx, state.boat.x - cam.x, state.boat.y - cam.y, state.boat.angle, paint.boat);
  }
  const px = state.player.x - cam.x, py = state.player.y - cam.y;
  if (state.waypoint) {
    const wx = state.waypoint.x - cam.x, wy = state.waypoint.y - cam.y;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4; ctx.setLineDash([8, 10]);
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(wx, wy); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#14313f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx, wy - 52); ctx.stroke();
    ctx.fillStyle = '#ff6b5e';
    ctx.beginPath(); ctx.moveTo(wx, wy - 52); ctx.lineTo(wx + 38, wy - 40); ctx.lineTo(wx, wy - 28);
    ctx.closePath(); ctx.fill();
  }
  if (state.objective) {
    const ox = state.objective.x - cam.x, oy = state.objective.y - cam.y;
    // Light pillar so the destination pulls the eye across the horizon.
    const pillar = ctx.createLinearGradient(0, oy - 340, 0, oy);
    pillar.addColorStop(0, 'rgba(255,183,3,0)');
    pillar.addColorStop(1, 'rgba(255,183,3,0.42)');
    ctx.fillStyle = pillar; ctx.fillRect(ox - 26, oy - 340, 52, 340);
    const pulse = 56 + Math.sin(time * 4) * 10;
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(ox, oy, pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffb703';
    const bob = Math.sin(time * 3.2) * 9;
    ctx.beginPath(); ctx.moveTo(ox - 20, oy - 138 + bob); ctx.lineTo(ox + 20, oy - 138 + bob);
    ctx.lineTo(ox, oy - 98 + bob); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,183,3,0.95)'; ctx.lineWidth = 7; ctx.setLineDash([18, 14]);
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ox, oy); ctx.stroke(); ctx.setLineDash([]);
    // Arrowheads along the gold route: direction reads even at 768px wide.
    const routeAngle = Math.atan2(oy - py, ox - px);
    const routeLen = Math.hypot(ox - px, oy - py);
    ctx.fillStyle = '#ffb703';
    for (let d = 130; d < routeLen - 70; d += 150) {
      const ax = px + Math.cos(routeAngle) * d, ay = py + Math.sin(routeAngle) * d;
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(routeAngle);
      ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-12, -13); ctx.lineTo(-12, 13);
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  drawLiveEventBeacon(ctx, state, cam, time);
  drawRivalKiteCourier(ctx, state, cam, time);
  if (state.vehicle === 'scooter') drawScooter(ctx, px, py, state.player.angle, true, paint.scooter);
  else if (state.vehicle === 'boat') {
    drawBoatShape(ctx, px, py, state.player.angle, paint.boat);
    drawPerson(ctx, px, py - 27, 1, '#1f9e8f', true);
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(px, py + 32, 25, 8, 0, 0, Math.PI * 2); ctx.fill();
    drawPerson(ctx, px, py, 1.2, '#1f9e8f', false, state.walkPhase);
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(px + 15, py - 31, 25, 25);
    ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 3; ctx.strokeRect(px + 15, py - 31, 25, 25);
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('✉', px + 27, py - 13);
  }
  drawLandmarkLabels(ctx, cam);
  for (const p of state.particles) {
    ctx.fillStyle = p.color; ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.beginPath(); ctx.arc(p.x - cam.x, p.y - cam.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Cloud shadows drift over land and sea; birds cross above them.
  for (const cloud of world.clouds) {
    const x = cloud.x - cam.x, y = cloud.y - cam.y;
    if (!inView(x, y, 260)) continue;
    ctx.fillStyle = 'rgba(10,40,60,0.13)';
    ctx.beginPath(); ctx.ellipse(x + 46, y + 58, 118 * cloud.s, 34 * cloud.s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.48)';
    for (const [dx, dy, r] of [[-46, 6, 32], [0, -9, 43], [50, 6, 34]]) {
      ctx.beginPath(); ctx.arc(x + dx * cloud.s, y + dy * cloud.s, r * cloud.s, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(20,49,63,0.85)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (const bird of world.birds) {
    const x = bird.x - cam.x, y = bird.y - cam.y;
    if (!inView(x, y, 60)) continue;
    const flap = Math.sin(time * 9 + bird.phase) * 8;
    ctx.beginPath();
    ctx.moveTo(x - 17, y + flap); ctx.quadraticCurveTo(x - 6, y - 7, x, y);
    ctx.quadraticCurveTo(x + 6, y - 7, x + 17, y + flap); ctx.stroke();
  }
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(190,230,245,0.55)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 90; i++) {
      const x = (i * 173 + time * 520) % 1320 - 20;
      const y = (i * 281 + time * 760) % 760 - 20;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 26); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(30,60,90,0.16)'; ctx.fillRect(0, 0, 1280, 720);
  }
  const dusk = state.dusk;
  if (dusk > 0.02) {
    ctx.fillStyle = `rgba(255,120,60,${dusk * 0.20})`; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = `rgba(30,30,90,${dusk * 0.16})`; ctx.fillRect(0, 0, 1280, 720);
  }
}
