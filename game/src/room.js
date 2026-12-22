// room.js — the whole workshop in a single frame, painted on canvas:
// rain window, moon painting, grandfather clock, vent, fuse box, desk,
// safe and the chained front door. No images; light does the work.

import { rr, fillRR, strokeRR, vgrad, rgrad, ellipse, circle, line, poly, text, glow, woodPanel, brassPlate } from './paint.js';

export const HOTSPOTS = [
  { id: 'window',   label: 'Rain window',        x: 58,   y: 92,  w: 224, h: 312 },
  { id: 'painting', label: 'Moon painting',      x: 326,  y: 100, w: 244, h: 204 },
  { id: 'clock',    label: 'Grandfather clock',  x: 606,  y: 88,  w: 140, h: 534 },
  { id: 'vent',     label: 'Wall vent',          x: 788,  y: 124, w: 126, h: 100 },
  { id: 'fusebox',  label: 'Fuse box',           x: 788,  y: 282, w: 92,  h: 124 },
  { id: 'lamp',     label: 'Violet lamp',        x: 348,  y: 322, w: 96,  h: 134 },
  { id: 'drawer',   label: 'Locked drawer',      x: 138,  y: 486, w: 232, h: 84 },
  { id: 'safe',     label: 'Keypad safe',        x: 782,  y: 432, w: 180, h: 192 },
  { id: 'door',     label: 'Front door — iron lock', x: 1002, y: 102, w: 208, h: 522 },
  { id: 'rug',      label: 'Rug corner',         x: 452,  y: 560, w: 190, h: 74 },
  { id: 'desk',     label: 'Workbench',          x: 84,   y: 440, w: 372, h: 52 },
  { id: 'cat',      label: 'Workshop cat',       x: 652,  y: 548, w: 110, h: 76 },
];

export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

export function paintRoom(ctx, state, t) {
  paintShell(ctx, state);
  drawWindow(ctx, t);
  drawPainting(ctx, state);
  drawGears(ctx, t);
  drawVent(ctx, state);
  drawFuseBox(ctx, state);
  drawClock(ctx, state, t);
  drawDoor(ctx, state, t);
  drawRug(ctx, state);
  drawDesk(ctx, state, t);
  drawSafe(ctx, state);
  drawCat(ctx, t);
  if (state.flags.uvOn) drawVioletWash(ctx, t);
  drawDust(ctx, t);
  vignette(ctx);
}

function paintShell(ctx, state) {
  // back wall, side walls, floorboards — one-point room, dusk palette
  ctx.fillStyle = vgrad(ctx, 56, 640, [[0, '#3d3350'], [0.6, '#322a44'], [1, '#241d33']]);
  ctx.fillRect(0, 56, 1280, 584);
  poly(ctx, [[0, 56], [150, 56], [150, 640], [0, 640]], 'rgba(0,0,0,.20)');
  poly(ctx, [[1130, 56], [1280, 56], [1280, 640], [1130, 640]], 'rgba(0,0,0,.26)');
  // wallpaper diamonds, barely there
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.strokeStyle = '#cbb8ff';
  ctx.lineWidth = 1;
  for (let x = -40; x < 1320; x += 56) {
    for (let y = 70; y < 470; y += 56) {
      ctx.beginPath();
      ctx.moveTo(x, y + 14); ctx.lineTo(x + 14, y); ctx.lineTo(x + 28, y + 14); ctx.lineTo(x + 14, y + 28);
      ctx.closePath(); ctx.stroke();
    }
  }
  ctx.restore();
  // wainscot + skirting
  ctx.fillStyle = '#2a2138';
  ctx.fillRect(0, 452, 1280, 10);
  ctx.fillStyle = 'rgba(255,214,150,.10)';
  ctx.fillRect(0, 452, 1280, 2);
  // floor
  ctx.fillStyle = vgrad(ctx, 462, 640, [[0, '#4a3423'], [1, '#2c1d12']]);
  ctx.fillRect(0, 462, 1280, 178);
  ctx.save();
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 9; i++) {
    const y = 478 + i * 20;
    line(ctx, 0, y, 1280, y, '#1c1108', 2);
  }
  for (let x = 40; x < 1280; x += 128) line(ctx, x, 462, x - 30, 640, 'rgba(20,12,5,.5)', 2);
  ctx.restore();
  // warm pool from the desk candle, cool pool from the window
  glow(ctx, 250, 430, 340, 'rgba(255,176,84,.16)');
  glow(ctx, 170, 250, 300, 'rgba(120,160,255,.13)');
  if (state.flags.doorOpen) glow(ctx, 1106, 380, 380, 'rgba(255,190,110,.35)');
}

function drawWindow(ctx, t) {
  const x = 66, y = 100, w = 208, h = 296;
  ellipse(ctx, x + w / 2, y + h + 14, w * 0.62, 16, 'rgba(0,0,0,.35)');
  woodPanel(ctx, x - 10, y - 10, w + 20, h + 20, '#4b3520', '#2e1f11', '#6a4b2b');
  const sky = vgrad(ctx, y, y + h, [[0, '#101c3d'], [0.55, '#1d2c55'], [1, '#33477a']]);
  fillRR(ctx, x, y, w, h, 4, sky);
  ctx.save();
  rr(ctx, x, y, w, h, 4);
  ctx.clip();
  // moon + rooftops
  glow(ctx, x + 148, y + 62, 74, 'rgba(220,232,255,.35)');
  circle(ctx, x + 148, y + 62, 27, '#e9efff');
  circle(ctx, x + 138, y + 54, 6, 'rgba(160,175,210,.5)');
  circle(ctx, x + 158, y + 74, 4, 'rgba(160,175,210,.45)');
  for (let i = 0; i < 40; i++) {
    const sx = x + ((i * 53) % w), sy = y + ((i * 37) % 150);
    circle(ctx, sx, sy, i % 5 === 0 ? 1.8 : 1, 'rgba(255,255,255,.75)');
  }
  poly(ctx, [[x, y + 238], [x + 60, y + 196], [x + 118, y + 238], [x + 118, y + h], [x, y + h]], '#131a30');
  poly(ctx, [[x + 96, y + 252], [x + 156, y + 212], [x + w, y + 252], [x + w, y + h], [x + 96, y + h]], '#0d1326');
  for (const [wx, wy] of [[30, 252], [58, 268], [140, 262], [176, 278]]) {
    fillRR(ctx, x + wx, y + wy, 10, 13, 1, 'rgba(255,196,96,.9)');
  }
  // rain streaks, always falling
  ctx.strokeStyle = 'rgba(190,215,255,.5)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 46; i++) {
    const rx = x + ((i * 47 + Math.floor(t / 9)) % (w + 30)) - 15;
    const ry = y + ((i * 71 + t * 0.55) % (h + 20)) - 10;
    line(ctx, rx, ry, rx - 4, ry + 15, 'rgba(190,215,255,.45)', 1.4);
  }
  ctx.restore();
  // frame cross + curtains
  line(ctx, x + w / 2, y, x + w / 2, y + h, '#3a2817', 7);
  line(ctx, x, y + h / 2, x + w, y + h / 2, '#3a2817', 7);
  for (const side of [0, 1]) {
    const cx = side ? x + w - 34 : x;
    const curtain = vgrad(ctx, y, y + h, [[0, '#5e2b3d'], [1, '#3c1a28']]);
    poly(ctx, [[cx, y - 4], [cx + 40, y - 4], [cx + 26, y + 150], [cx + 38, y + h + 6], [cx, y + h + 6]], curtain);
    ctx.save();
    ctx.globalAlpha = 0.25;
    for (let i = 0; i < 4; i++) line(ctx, cx + 7 + i * 9, y, cx + 5 + i * 9, y + h, '#200d16', 3);
    ctx.restore();
  }
  brassPlate(ctx, x + 44, y + h - 30, 120, 20, 'RAIN · 11:47 PM');
}

function drawPainting(ctx, state) {
  const x = 334, y = 108, w = 228, h = 188;
  ellipse(ctx, x + w / 2, y + h + 12, w * 0.58, 12, 'rgba(0,0,0,.35)');
  fillRR(ctx, x - 10, y - 10, w + 20, h + 20, 6, vgrad(ctx, y, y + h, [[0, '#c9a24e'], [0.5, '#8a6524'], [1, '#5f4517']]));
  fillRR(ctx, x, y, w, h, 3, vgrad(ctx, y, y + h, [[0, '#16224a'], [0.7, '#1e2c58'], [1, '#2a3866']]));
  ctx.save();
  rr(ctx, x, y, w, h, 3);
  ctx.clip();
  for (let i = 0; i < 70; i++) {
    const sx = x + ((i * 61) % w), sy = y + ((i * 43) % 120);
    circle(ctx, sx, sy, i % 6 === 0 ? 1.9 : 1, 'rgba(255,255,255,.85)');
  }
  // four moons in a row — the clue hiding in plain sight
  const phases = [0.18, 0.5, 0.82, 1];
  phases.forEach((phase, i) => {
    const mx = x + 34 + i * 54, my = y + 58;
    glow(ctx, mx, my, 30, 'rgba(220,232,255,.22)');
    circle(ctx, mx, my, 17, '#dfe8ff');
    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, 17, 0, Math.PI * 2);
    ctx.clip();
    ellipse(ctx, mx - 26 + phase * 30, my, 17, 17, '#1a2750');
    ctx.restore();
    circle(ctx, mx, my, 17, 'rgba(0,0,0,0)');
    ctx.beginPath();
    ctx.arc(mx, my, 17, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(200,215,255,.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });
  // rooftops + a clock tower silhouette
  poly(ctx, [[x, y + 150], [x + 70, y + 118], [x + 140, y + 150], [x + 140, y + h], [x, y + h]], '#101736');
  poly(ctx, [[x + 150, y + h], [x + 150, y + 104], [x + 166, y + 84], [x + 182, y + 104], [x + 182, y + h]], '#0c122c');
  circle(ctx, x + 166, y + 122, 9, '#f4d98a');
  line(ctx, x + 166, y + 122, x + 166, y + 116, '#3a2c08', 2);
  line(ctx, x + 166, y + 122, x + 171, y + 125, '#3a2c08', 2);
  if (state.flags.uvOn) {
    // violet light: the moons keep the count, in glowing ink
    const digits = ['4', '7', '2', '9'];
    digits.forEach((d, i) => {
      const mx = x + 34 + i * 54;
      ctx.save();
      ctx.shadowColor = '#7df9ff';
      ctx.shadowBlur = 16;
      text(ctx, d, mx, y + 104, 34, '#c8fbff', 'center', 800, 'ui-monospace, monospace');
      ctx.restore();
    });
    ctx.save();
    ctx.shadowColor = '#ff7df9';
    ctx.shadowBlur = 10;
    text(ctx, 'the moons keep the count', x + w / 2, y + 140, 15, '#ffd7fb', 'center', 600);
    ctx.restore();
  } else {
    text(ctx, 'four moons over the rooftops', x + w / 2, y + 172, 13, 'rgba(220,228,255,.65)', 'center', 500);
  }
  ctx.restore();
  brassPlate(ctx, x + 54, y + h + 14, 120, 20, 'THE FOUR MOONS');
}

function drawGears(ctx, t) {
  // the clockmaker's spare gears, turning very slowly on the wall
  const gears = [[918, 168, 34, 0.05], [966, 214, 24, -0.08], [906, 238, 18, 0.11]];
  for (const [gx, gy, gr, speed] of gears) {
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(t * speed / 1000);
    ctx.fillStyle = '#7a5c28';
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i / 8) * Math.PI * 2);
      ctx.fillRect(-4, -gr - 7, 8, 12);
      ctx.restore();
    }
    circle(ctx, 0, 0, gr, vgrad(ctx, -gr, gr, [[0, '#c9a24e'], [1, '#7a5c28']]));
    circle(ctx, 0, 0, gr * 0.55, '#332a44');
    circle(ctx, 0, 0, 6, '#e8c877');
    ctx.restore();
  }
}

function drawVent(ctx, state) {
  const x = 796, y = 132, w = 110, h = 84;
  if (state.flags.ventOpen) {
    fillRR(ctx, x, y, w, h, 5, '#0d0a14');
    strokeRR(ctx, x, y, w, h, 5, '#574a6e', 3);
    text(ctx, 'empty', x + w / 2, y + h / 2, 14, 'rgba(200,190,230,.5)', 'center', 500);
    // the cover leans on the floor below
    ctx.save();
    ctx.translate(x + 16, 606);
    ctx.rotate(-0.16);
    fillRR(ctx, 0, -34, 96, 40, 5, vgrad(ctx, -34, 6, [[0, '#6e7a8a'], [1, '#434c5a']]));
    for (let i = 0; i < 4; i++) line(ctx, 10, -26 + i * 9, 86, -26 + i * 9, '#232a34', 4);
    ctx.restore();
    return;
  }
  fillRR(ctx, x, y, w, h, 5, vgrad(ctx, y, y + h, [[0, '#7d8898'], [1, '#4a5262']]));
  strokeRR(ctx, x, y, w, h, 5, '#2c333f', 3);
  for (let i = 0; i < 5; i++) {
    fillRR(ctx, x + 12, y + 12 + i * 14, w - 24, 7, 3, '#20262f');
    fillRR(ctx, x + 12, y + 12 + i * 14, w - 24, 2, 1, 'rgba(255,255,255,.25)');
  }
  for (const [sx, sy] of [[x + 10, y + 10], [x + w - 10, y + 10], [x + 10, y + h - 10], [x + w - 10, y + h - 10]]) {
    circle(ctx, sx, sy, 5, '#c8d2e0');
    line(ctx, sx - 3.5, sy, sx + 3.5, sy, '#3a424f', 2);
  }
}

function drawFuseBox(ctx, state) {
  const x = 796, y = 290, w = 76, h = 108;
  woodPanel(ctx, x - 6, y - 6, w + 12, h + 12, '#3c2c1c', '#241708', '#55402a');
  fillRR(ctx, x, y, w, h, 4, vgrad(ctx, y, y + h, [[0, '#2e3440'], [1, '#1a1f28']]));
  brassPlate(ctx, x + 6, y + 8, w - 12, 18, 'FUSES');
  // two live fuses, one dark socket (or glowing, once replaced)
  for (let i = 0; i < 3; i++) {
    const fy = y + 44 + i * 22;
    const lit = i < 2 || state.flags.fuseIn;
    fillRR(ctx, x + 12, fy - 7, w - 24, 14, 7, lit ? 'rgba(255,214,130,.9)' : '#0c0e12');
    strokeRR(ctx, x + 12, fy - 7, w - 24, 14, 7, '#8a94a4', 2);
    if (lit) glow(ctx, x + w / 2, fy, 26, 'rgba(255,200,100,.35)');
    else text(ctx, 'dead', x + w / 2, fy + 1, 11, '#7d8798', 'center', 600);
  }
  // cable down to the desk lamp
  ctx.save();
  ctx.strokeStyle = '#14100c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h);
  ctx.bezierCurveTo(x - 60, y + h + 40, 520, 430, 420, 420);
  ctx.stroke();
  ctx.restore();
}

function drawClock(ctx, state, t) {
  const x = 614, y = 96, w = 124, h = 526;
  ellipse(ctx, x + w / 2, y + h + 8, w * 0.66, 13, 'rgba(0,0,0,.4)');
  woodPanel(ctx, x, y, w, h, '#4e3620', '#2c1c0d', '#6e4f2e');
  // arched hood + dial
  poly(ctx, [[x, y + 44], [x + w / 2, y - 14], [x + w, y + 44]], '#5d4128');
  circle(ctx, x + w / 2, y - 16, 9, '#c9a24e');
  const cx = x + w / 2, cy = y + 78;
  circle(ctx, cx, cy, 50, '#1c130a');
  circle(ctx, cx, cy, 45, vgrad(ctx, cy - 45, cy + 45, [[0, '#f7ecd2'], [1, '#e3d0a4']]));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r0 = i % 3 === 0 ? 34 : 39;
    line(ctx, cx + Math.sin(a) * r0, cy - Math.cos(a) * r0,
              cx + Math.sin(a) * 43, cy - Math.cos(a) * 43, '#4a3418', i % 3 === 0 ? 3.4 : 1.8);
  }
  const wound = state.flags.clockWound;
  const minutes = wound ? 47 + (t / 1000) * 2 : 47;      // stopped at 11:47, then runs
  const hourA = ((11 + minutes / 60) / 12) * Math.PI * 2;
  const minA = (minutes / 60) * Math.PI * 2;
  line(ctx, cx, cy, cx + Math.sin(hourA) * 26, cy - Math.cos(hourA) * 26, '#2c1c0d', 5);
  line(ctx, cx, cy, cx + Math.sin(minA) * 38, cy - Math.cos(minA) * 38, '#2c1c0d', 3.4);
  circle(ctx, cx, cy, 5, '#8a6524');
  text(ctx, 'TEMPEST & SON', cx, cy + 24, 10, '#6e5326', 'center', 700);
  // glass belly, pendulum, weights
  const bx = x + 16, by = y + 150, bw = w - 32, bh = 250;
  fillRR(ctx, bx, by, bw, bh, 8, vgrad(ctx, by, by + bh, [[0, '#171021'], [1, '#241733']]));
  strokeRR(ctx, bx, by, bw, bh, 8, 'rgba(232,200,119,.5)', 2);
  const swing = Math.sin(t / (wound ? 420 : 900)) * (wound ? 0.34 : 0.05);
  const px = cx + Math.sin(swing) * 150, py = by + Math.cos(swing) * 168;
  line(ctx, cx, by + 8, px, py, '#c9a24e', 3);
  circle(ctx, px, py + 14, 19, vgrad(ctx, py - 5, py + 33, [[0, '#f0d48a'], [1, '#9a742f']]));
  circle(ctx, px, py + 14, 19, 'rgba(0,0,0,0)');
  for (const wx of [bx + 14, bx + bw - 14]) {
    line(ctx, wx, by + 6, wx, by + 120, 'rgba(200,180,140,.5)', 2);
    fillRR(ctx, wx - 6, by + 120, 12, 44, 6, '#8a6524');
  }
  ctx.save();
  ctx.globalAlpha = 0.13;
  poly(ctx, [[bx + 8, by + bh], [bx + 40, by], [bx + 62, by], [bx + 30, by + bh]], '#ffffff');
  ctx.restore();
  // base door: crank hole, then the open belly with the iron key
  const dx = x + 14, dy = y + 418, dw = w - 28, dh = 92;
  if (wound && !state.inventory.includes('iron-key')) {
    fillRR(ctx, dx, dy, dw, dh, 6, '#120b06');
    glow(ctx, cx, dy + dh / 2, 52, 'rgba(255,205,110,.4)');
    drawKeyShape(ctx, cx, dy + dh / 2, 1.15, '#d8dee8', '#5a6474');
    text(ctx, 'the iron key', cx, dy + dh - 12, 12, '#f0d48a', 'center', 600);
  } else {
    woodPanel(ctx, dx, dy, dw, dh, '#553b22', '#33200f', '#75552f');
    brassPlate(ctx, dx + 10, dy + 8, dw - 20, 18, wound ? 'TICKING AGAIN' : 'STOPPED · 11:47');
    circle(ctx, cx, dy + 48, 11, '#17100a');
    strokeRR(ctx, cx - 11, dy + 37, 22, 22, 11, '#c9a24e', 2);
    fillRR(ctx, cx - 4, dy + 44, 8, 8, 1, wound ? '#c9a24e' : '#000000');
  }
}

export function drawKeyShape(ctx, x, y, scale, metal, shade) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.5);
  ctx.strokeStyle = metal;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(-20, 0, 11, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, -10, 0, 30, 0, metal, 6);
  line(ctx, 22, 0, 22, 11, metal, 6);
  line(ctx, 30, 0, 30, 14, shade, 6);
  ctx.restore();
}

function drawDoor(ctx, state, t) {
  const x = 1012, y = 110, w = 188, h = 512;
  ellipse(ctx, x + w / 2, y + h + 8, w * 0.62, 13, 'rgba(0,0,0,.4)');
  woodPanel(ctx, x - 12, y - 12, w + 24, h + 24, '#3c2a18', '#201305', '#54401f');
  if (state.flags.doorOpen) {
    const dawn = vgrad(ctx, y, y + h, [[0, '#ffd9a0'], [0.5, '#ffb877'], [1, '#e8875a']]);
    fillRR(ctx, x, y, w, h, 4, dawn);
    circle(ctx, x + w / 2, y + 150, 44, '#fff3d6');
    glow(ctx, x + w / 2, y + 150, 130, 'rgba(255,230,180,.65)');
    poly(ctx, [[x, y + 400], [x + 70, y + 340], [x + 130, y + 400], [x + 130, y + h], [x, y + h]], '#7a4a3a');
    poly(ctx, [[x + 90, y + 430], [x + 150, y + 380], [x + w, y + 430], [x + w, y + h], [x + 90, y + h]], '#5f382c');
    // the door itself, swung toward us
    const swing = Math.min(1, state.doorSwing);
    ctx.save();
    ctx.translate(x, y);
    ctx.transform(1 - swing * 0.72, swing * 0.06, 0, 1, 0, 0);
    woodPanel(ctx, 0, 0, w, h, '#5d4128', '#38240f', '#7d5a36');
    ctx.restore();
    poly(ctx, [[x + 10, y + h], [x + w + 60, y + h + 18], [x + 30, 640], [x - 90, 640]], 'rgba(255,190,110,.20)');
    return;
  }
  woodPanel(ctx, x, y, w, h, '#5d4128', '#38240f', '#7d5a36');
  for (let i = 0; i < 4; i++) {
    const px = x + 18 + (i % 2) * (w / 2 - 8);
    const py = y + 26 + Math.floor(i / 2) * 210;
    strokeRR(ctx, px, py, w / 2 - 34, 180, 8, 'rgba(0,0,0,.4)', 3);
    strokeRR(ctx, px + 5, py + 5, w / 2 - 44, 170, 6, 'rgba(255,220,170,.14)', 2);
  }
  // mail slot, knocker, and the iron lock that matters
  brassPlate(ctx, x + w / 2 - 44, y + h - 92, 88, 20, 'LETTERS');
  ctx.save();
  ctx.strokeStyle = '#c9a24e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 156, 19, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  circle(ctx, x + w / 2, y + 128, 9, '#e8c877');
  // chain across, padlock hanging — lock number three, in plain sight
  ctx.save();
  ctx.strokeStyle = '#9aa4b4';
  ctx.lineWidth = 5;
  ctx.setLineDash([9, 6]);
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 268);
  ctx.quadraticCurveTo(x + w / 2, y + 316, x + w + 6, y + 268);
  ctx.stroke();
  ctx.restore();
  const lx = x + w / 2, ly = y + 306;
  ctx.save();
  ctx.strokeStyle = '#c8d2e0';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(lx, ly - 14, 17, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
  fillRR(ctx, lx - 26, ly - 14, 52, 46, 8, vgrad(ctx, ly - 14, ly + 32, [[0, '#8a94a4'], [1, '#4a5262']]));
  strokeRR(ctx, lx - 26, ly - 14, 52, 46, 8, '#232a34', 2);
  circle(ctx, lx, ly + 4, 7, '#14100c');
  fillRR(ctx, lx - 3, ly + 4, 6, 14, 3, '#14100c');
  // iron lock plate + handle
  brassPlate(ctx, x + w - 58, y + 356, 44, 64, '');
  circle(ctx, x + w - 36, y + 376, 8, '#2c1c0d');
  fillRR(ctx, x + w - 39, y + 376, 6, 16, 3, '#2c1c0d');
  circle(ctx, x + w - 36, y + 410, 11, '#e8c877');
  brassPlate(ctx, x + 24, y + 452, 140, 22, 'IRON LOCK · NO. 3');
  // cold light under the door
  ctx.fillStyle = 'rgba(170,200,255,.28)';
  ctx.fillRect(x + 6, y + h - 4, w - 12, 4);
}

function drawRug(ctx, state) {
  const rug = [[420, 640], [500, 562], [880, 562], [960, 640]];
  poly(ctx, rug, vgrad(ctx, 562, 640, [[0, '#6e2b3d'], [1, '#471c29']]));
  poly(ctx, [[452, 632], [520, 574], [862, 574], [928, 632]], 'rgba(240,212,138,.16)');
  poly(ctx, [[500, 624], [552, 586], [832, 586], [880, 624]], 'rgba(0,0,0,.18)');
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 7; i++) {
    const dx = 560 + i * 44;
    poly(ctx, [[dx, 604], [dx + 14, 594], [dx + 28, 604], [dx + 14, 614]], '#e8c877');
  }
  ctx.restore();
  if (state.flags.rugLifted) {
    poly(ctx, [[452, 632], [520, 574], [586, 590], [540, 640]], '#8a3a4f');
    poly(ctx, [[452, 632], [520, 574], [586, 590], [540, 640]], 'rgba(255,255,255,.08)');
    text(ctx, 'nothing else under there', 520, 626, 12, 'rgba(255,230,200,.55)', 'center', 500);
  } else {
    // one corner curled, glinting — the room's first lesson
    poly(ctx, [[500, 562], [548, 574], [512, 592]], '#8a3a4f');
    glow(ctx, 522, 578, 26, 'rgba(255,220,150,.4)');
    text(ctx, '?', 522, 580, 16, '#ffe9b8', 'center', 800);
  }
}

function drawDesk(ctx, state, t) {
  const x = 84, y = 452, w = 372;
  ellipse(ctx, x + w / 2, 628, w * 0.56, 14, 'rgba(0,0,0,.4)');
  // top surface with the clockmaker's clutter
  poly(ctx, [[x, y], [x + 34, y - 26], [x + w - 10, y - 26], [x + w, y]], '#6e4f2e');
  ctx.fillStyle = 'rgba(255,220,170,.12)';
  ctx.fillRect(x, y - 2, w, 3);
  // open pocket watches, gears, a moth in a jar
  for (const [gx, gy, gr] of [[150, 438, 15], [196, 444, 11], [300, 440, 13]]) {
    circle(ctx, gx, gy, gr, '#c9a24e');
    circle(ctx, gx, gy, gr - 4, '#241733');
    circle(ctx, gx, gy, 3, '#e8c877');
  }
  fillRR(ctx, 238, 398, 40, 46, 8, 'rgba(190,220,255,.18)');
  strokeRR(ctx, 238, 398, 40, 46, 8, 'rgba(200,225,255,.5)', 2);
  ellipse(ctx, 258, 424, 11, 7, '#d8c8a8');
  ellipse(ctx, 248, 418, 9, 5, 'rgba(216,200,168,.7)');
  ellipse(ctx, 268, 418, 9, 5, 'rgba(216,200,168,.7)');
  // candle, flickering
  const flick = Math.sin(t / 90) * 2 + Math.sin(t / 37) * 1.4;
  fillRR(ctx, 112, 410, 16, 34, 3, '#efe3c8');
  glow(ctx, 120 + flick, 398, 52, 'rgba(255,180,90,.45)');
  ellipse(ctx, 120 + flick, 400, 6, 11, '#ffc46b');
  ellipse(ctx, 120 + flick, 404, 3, 6, '#fff3d6');
  drawLamp(ctx, state, t);
  // body + drawer (lock number one)
  woodPanel(ctx, x + 8, y, w - 16, 168, '#4e3620', '#2c1c0d', '#6a4b2b');
  const slide = state.drawerSlide * 26;
  if (state.flags.drawerOpen) {
    fillRR(ctx, 146, 494, 216, 68, 5, '#120b06');
    fillRR(ctx, 146, 494 + slide, 216, 68, 5, vgrad(ctx, 494, 562, [[0, '#7d5a36'], [1, '#553b22']]));
    strokeRR(ctx, 146, 494 + slide, 216, 68, 5, 'rgba(0,0,0,.5)', 2);
    text(ctx, 'empty now — screwdriver & note taken', 254, 528 + slide, 12.5, '#f0d9ae', 'center', 600);
  } else {
    woodPanel(ctx, 146, 494, 216, 68, '#5d4128', '#38240f', '#7d5a36');
    brassPlate(ctx, 226, 512, 56, 32, '');
    circle(ctx, 254, 524, 6, '#2c1c0d');
    fillRR(ctx, 251, 524, 6, 13, 3, '#2c1c0d');
    brassPlate(ctx, 168, 570, 172, 20, 'DRAWER LOCK · NO. 1');
  }
  // cupboard door beside the drawer
  woodPanel(ctx, 378, 494, 64, 112, '#553b22', '#33200f', '#75552f');
  circle(ctx, 388, 550, 5, '#e8c877');
  for (const lx of [x + 18, x + w - 30]) fillRR(ctx, lx, 612, 14, 18, 3, '#33200f');
}

function drawLamp(ctx, state, t) {
  const x = 396, baseY = 452;
  line(ctx, x, baseY, x - 8, 392, '#2c2c34', 7);
  line(ctx, x - 8, 392, x + 16, 356, '#2c2c34', 7);
  ellipse(ctx, x, baseY, 30, 8, '#1c1c22');
  ctx.save();
  ctx.translate(x + 22, 350);
  ctx.rotate(0.7);
  poly(ctx, [[-30, 18], [30, 18], [16, -22], [-16, -22]], state.flags.uvOn ? '#7a4fd0' : '#3a3a46');
  ctx.restore();
  if (state.flags.uvOn) {
    const pulse = 0.85 + Math.sin(t / 300) * 0.15;
    glow(ctx, x + 34, 366, 90 * pulse, 'rgba(168,110,255,.5)');
    circle(ctx, x + 34, 366, 10, '#e6d4ff');
    // the violet cone, aimed at the painting
    ctx.save();
    ctx.globalAlpha = 0.16 * pulse;
    poly(ctx, [[x + 34, 366], [340, 120], [556, 300]], '#a86eff');
    ctx.restore();
  } else {
    circle(ctx, x + 34, 366, 8, state.flags.fuseIn ? '#cfd6e4' : '#565e6e');
    text(ctx, state.flags.fuseIn ? 'click me' : 'dead', x + 78, 372, 12, 'rgba(220,210,255,.65)', 'center', 600);
  }
  brassPlate(ctx, x - 44, 458, 96, 19, 'VIOLET LAMP');
}

function drawSafe(ctx, state) {
  const x = 790, y = 440, w = 164, h = 184;
  ellipse(ctx, x + w / 2, y + h + 8, w * 0.62, 13, 'rgba(0,0,0,.42)');
  fillRR(ctx, x, y, w, h, 10, vgrad(ctx, y, y + h, [[0, '#39424f'], [0.5, '#262e3a'], [1, '#161c26']]));
  strokeRR(ctx, x, y, w, h, 10, '#0c1018', 3);
  for (const [rx, ry] of [[x + 14, y + 14], [x + w - 14, y + 14], [x + 14, y + h - 14], [x + w - 14, y + h - 14]]) {
    circle(ctx, rx, ry, 5, '#8a94a4');
  }
  if (state.flags.safeOpen) {
    fillRR(ctx, x + 16, y + 16, w - 32, h - 32, 8, '#0a0d13');
    glow(ctx, x + w / 2, y + h / 2, 70, 'rgba(255,205,110,.28)');
    text(ctx, 'crank taken', x + w / 2, y + h / 2 - 8, 15, '#f0d48a', 'center', 600);
    text(ctx, 'the safe keeps nothing else', x + w / 2, y + h / 2 + 16, 12, 'rgba(220,228,245,.6)', 'center', 500);
    // door swung wide
    ctx.save();
    ctx.translate(x + w, y);
    ctx.transform(0.34, 0.05, 0, 1, 0, 0);
    fillRR(ctx, 0, 0, w, h, 10, vgrad(ctx, 0, h, [[0, '#454f5e'], [1, '#232b38']]));
    ctx.restore();
    brassPlate(ctx, x + 22, y + h + 8, 120, 20, 'SAFE · OPEN');
    return;
  }
  // dial + keypad: lock number two, readable from across the room
  const cx = x + 48, cy = y + 66;
  circle(ctx, cx, cy, 36, '#12161f');
  circle(ctx, cx, cy, 31, vgrad(ctx, cy - 31, cy + 31, [[0, '#c8d2e0'], [1, '#6e7a8a']]));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, cx + Math.sin(a) * 24, cy - Math.cos(a) * 24,
              cx + Math.sin(a) * 29, cy - Math.cos(a) * 29, '#232a34', 2.4);
  }
  line(ctx, cx, cy, cx + 16, cy - 20, '#8a2b3d', 4);
  circle(ctx, cx, cy, 7, '#39424f');
  // keypad grid
  const kx = x + 96, ky = y + 30;
  fillRR(ctx, kx - 6, ky - 8, 62, 96, 6, '#10141c');
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const bx = kx + c * 19, by = ky + r * 22;
      fillRR(ctx, bx, by, 15, 17, 3, vgrad(ctx, by, by + 17, [[0, '#4a5468'], [1, '#2c3444']]));
      text(ctx, String(r * 3 + c + 1 > 9 ? (c === 1 ? '0' : '·') : r * 3 + c + 1),
           bx + 7.5, by + 9, 10, '#dfe8ff', 'center', 700, 'ui-monospace, monospace');
    }
  }
  // handle + plate
  ctx.save();
  ctx.strokeStyle = '#c8d2e0';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(x + 48, y + 140, 24, -0.4, Math.PI * 1.25);
  ctx.stroke();
  ctx.restore();
  circle(ctx, x + 48, y + 140, 9, '#8a94a4');
  brassPlate(ctx, x + 84, y + 128, 68, 34, 'KEYPAD');
  brassPlate(ctx, x + 14, y + h - 30, 136, 20, 'SAFE LOCK · NO. 2');
}

function drawCat(ctx, t) {
  const x = 706, y = 604;
  const breathe = Math.sin(t / 700) * 1.6;
  ellipse(ctx, x, y + 18, 52, 12, 'rgba(0,0,0,.35)');
  ellipse(ctx, x, y, 46, 24 + breathe, '#2b2438');
  circle(ctx, x + 38, y - 16 + breathe * 0.4, 19, '#2b2438');
  poly(ctx, [[x + 24, y - 28], [x + 30, y - 44], [x + 38, y - 30]], '#2b2438');
  poly(ctx, [[x + 42, y - 30], [x + 52, y - 42], [x + 54, y - 26]], '#2b2438');
  const tail = Math.sin(t / 480) * 8;
  ctx.save();
  ctx.strokeStyle = '#2b2438';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 42, y + 8);
  ctx.quadraticCurveTo(x - 70, y - 6, x - 62 + tail, y - 30);
  ctx.stroke();
  ctx.restore();
  // one eye opens when you look at her
  ellipse(ctx, x + 44, y - 18, 3.4, 4.6, '#ffd76b');
  text(ctx, 'Moth', x + 4, y + 34, 12, 'rgba(240,225,200,.55)', 'center', 500);
}

function drawVioletWash(ctx, t) {
  ctx.save();
  ctx.globalAlpha = 0.10 + Math.sin(t / 420) * 0.02;
  ctx.fillStyle = '#7a3fff';
  ctx.fillRect(0, 56, 1280, 584);
  ctx.restore();
  glow(ctx, 448, 200, 300, 'rgba(150,90,255,.20)');
}

function drawDust(ctx, t) {
  ctx.save();
  for (let i = 0; i < 42; i++) {
    const dx = (i * 173 + t * 0.012 * (1 + (i % 3))) % 1280;
    const dy = 90 + ((i * 97 + Math.sin(t / 900 + i) * 14) % 520);
    ctx.globalAlpha = 0.10 + (i % 4) * 0.035;
    circle(ctx, dx, dy, 1.6, '#ffe9c4');
  }
  ctx.restore();
}

function vignette(ctx) {
  const g = rgrad(ctx, 640, 350, 380, 860, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(5,3,12,.55)']]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 56, 1280, 584);
}
