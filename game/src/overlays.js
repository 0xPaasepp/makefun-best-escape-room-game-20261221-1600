// overlays.js — everything that floats over the room: the objective bar,
// the inventory tray, hover labels, and the zoomed note, painting,
// keypad, title and dawn screens.

import { fillRR, strokeRR, vgrad, ellipse, circle, line, poly, text, shadowText, glow, brassPlate } from './paint.js';
import { ITEMS, SAFE_CODE, formatClock, escapeGrade } from './state.js';
import { drawKeyShape } from './room.js';

export const HINT_BUTTON = { x: 1128, y: 10, w: 138, h: 36 };
export const BEGIN_BUTTON = { x: 490, y: 520, w: 300, h: 62 };
export const AGAIN_BUTTON = { x: 490, y: 552, w: 300, h: 58 };
export const SLOT = { x0: 168, y: 648, w: 86, h: 62, gap: 10 };

export function slotAt(x, y, count) {
  for (let i = 0; i < count; i++) {
    const sx = SLOT.x0 + i * (SLOT.w + SLOT.gap);
    if (x >= sx && x <= sx + SLOT.w && y >= SLOT.y && y <= SLOT.y + SLOT.h) return i;
  }
  return -1;
}

export function keypadButtons() {
  const buttons = [];
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  labels.forEach((label, i) => {
    buttons.push({
      label,
      x: 512 + (i % 3) * 92,
      y: 316 + Math.floor(i / 3) * 62,
      w: 80, h: 52,
    });
  });
  return buttons;
}

export function drawHud(ctx, state, t) {
  ctx.fillStyle = vgrad(ctx, 0, 56, [[0, '#241c36'], [1, '#171126']]);
  ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = 'rgba(232,200,119,.5)';
  ctx.fillRect(0, 55, 1280, 1);
  shadowText(ctx, "THE CLOCKMAKER'S LAST HOUR", 22, 28, 19, '#f0d48a', 'left', 800);
  // objective, centred, in a brass-edged pill
  fillRR(ctx, 356, 9, 620, 38, 19, 'rgba(255,240,210,.08)');
  strokeRR(ctx, 356, 9, 620, 38, 19, 'rgba(232,200,119,.45)', 1.5);
  text(ctx, state.objective, 666, 29, 15.5, '#f7ecd2', 'center', 600);
  // timer + hint
  text(ctx, formatClock(state.elapsed), 1052, 28, 20, '#dfe8ff', 'center', 700, 'ui-monospace, monospace');
  const stalled = state.screen === 'room' && t - state.lastProgressAt > 45000;
  fillRR(ctx, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 9,
         stalled ? '#8a6524' : 'rgba(255,240,210,.10)');
  strokeRR(ctx, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 9, 'rgba(232,200,119,.6)', 1.5);
  text(ctx, stalled ? 'Hint — stuck?' : 'Hint', HINT_BUTTON.x + HINT_BUTTON.w / 2, 29, 16, '#f7ecd2', 'center', 700);
}

export function drawInventory(ctx, state) {
  ctx.fillStyle = vgrad(ctx, 640, 720, [[0, '#1d1630'], [1, '#120d20']]);
  ctx.fillRect(0, 640, 1280, 80);
  ctx.fillStyle = 'rgba(232,200,119,.5)';
  ctx.fillRect(0, 640, 1280, 1);
  text(ctx, 'INVENTORY', 22, 664, 14, '#c9a24e', 'left', 800);
  text(ctx, 'click an item,', 22, 686, 12.5, 'rgba(240,225,200,.6)', 'left', 500);
  text(ctx, 'then its lock', 22, 703, 12.5, 'rgba(240,225,200,.6)', 'left', 500);
  for (let i = 0; i < 6; i++) {
    const sx = SLOT.x0 + i * (SLOT.w + SLOT.gap);
    const item = state.inventory[i];
    const chosen = item && state.selected === item;
    fillRR(ctx, sx, SLOT.y, SLOT.w, SLOT.h, 10,
           chosen ? 'rgba(232,200,119,.28)' : 'rgba(255,240,210,.06)');
    strokeRR(ctx, sx, SLOT.y, SLOT.w, SLOT.h, 10,
             chosen ? '#e8c877' : 'rgba(232,200,119,.30)', chosen ? 2.5 : 1.5);
    if (item) {
      drawItemIcon(ctx, item, sx + SLOT.w / 2, SLOT.y + 24, 0.92);
      text(ctx, ITEMS[item].name, sx + SLOT.w / 2, SLOT.y + 52, 11.5, '#f7ecd2', 'center', 700);
    } else {
      text(ctx, '·', sx + SLOT.w / 2, SLOT.y + 32, 20, 'rgba(240,225,200,.25)', 'center', 500);
    }
  }
  // the room talks back, bottom right
  fillRR(ctx, 760, 650, 502, 60, 10, 'rgba(255,240,210,.06)');
  strokeRR(ctx, 760, 650, 502, 60, 10, 'rgba(232,200,119,.28)', 1.5);
  wrapText(ctx, state.message, 778, 668, 468, 14.5, '#efe6ff', 19, 2);
}

export function drawItemIcon(ctx, item, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (item === 'brass-key') drawKeyShape(ctx, 0, 0, 0.95, '#e8c877', '#8a6524');
  else if (item === 'iron-key') drawKeyShape(ctx, 0, 0, 1.05, '#d8dee8', '#5a6474');
  else if (item === 'screwdriver') {
    ctx.rotate(-0.6);
    fillRR(ctx, -26, -7, 30, 14, 7, '#8a2b3d');
    fillRR(ctx, -26, -7, 30, 5, 2, 'rgba(255,255,255,.25)');
    line(ctx, 4, 0, 30, 0, '#c8d2e0', 6);
    poly(ctx, [[30, -4], [38, 0], [30, 4]], '#8a94a4');
  } else if (item === 'note') {
    ctx.rotate(-0.08);
    fillRR(ctx, -18, -22, 36, 44, 3, '#f0e2c0');
    strokeRR(ctx, -18, -22, 36, 44, 3, '#b89a5e', 2);
    for (let i = 0; i < 4; i++) line(ctx, -12, -12 + i * 9, 12 - (i % 2) * 7, -12 + i * 9, '#7a6238', 2.4);
    poly(ctx, [[8, 22], [18, 12], [18, 22]], '#d8c49a');
  } else if (item === 'fuse') {
    ctx.rotate(-0.5);
    fillRR(ctx, -24, -8, 48, 16, 8, 'rgba(190,225,255,.35)');
    strokeRR(ctx, -24, -8, 48, 16, 8, '#aebdd2', 2);
    line(ctx, -16, 0, 16, 0, '#ffd76b', 3);
    fillRR(ctx, -30, -9, 9, 18, 3, '#8a94a4');
    fillRR(ctx, 21, -9, 9, 18, 3, '#8a94a4');
    glow(ctx, 0, 0, 26, 'rgba(255,215,107,.4)');
  } else if (item === 'crank') {
    ctx.strokeStyle = '#c8a24e';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, 14);
    ctx.lineTo(-6, 14);
    ctx.lineTo(-6, -12);
    ctx.lineTo(16, -12);
    ctx.stroke();
    fillRR(ctx, 12, -20, 26, 15, 7, '#6e4f2e');
    circle(ctx, -28, 14, 8, '#8a6524');
    fillRR(ctx, -32, 10, 8, 8, 1, '#2c1c0d');
  }
  ctx.restore();
}

export function drawHover(ctx, state) {
  if (!state.hover || state.overlay || state.screen !== 'room') return;
  const { x, y } = state.mouse;
  const label = state.selected
    ? `${state.hover.label} — use ${ITEMS[state.selected].name}?`
    : state.hover.label;
  ctx.font = '600 14px Georgia, serif';
  const w = ctx.measureText(label).width + 26;
  const bx = Math.min(1280 - w - 8, Math.max(8, x - w / 2));
  const by = Math.max(64, y - 46);
  fillRR(ctx, bx, by, w, 30, 8, 'rgba(18,13,32,.92)');
  strokeRR(ctx, bx, by, w, 30, 8, 'rgba(232,200,119,.7)', 1.5);
  text(ctx, label, bx + w / 2, by + 16, 14, '#f7ecd2', 'center', 600);
  // outline the thing itself
  strokeRR(ctx, state.hover.x, state.hover.y, state.hover.w, state.hover.h, 10, 'rgba(255,233,184,.55)', 2);
}

export function drawToast(ctx, state, t) {
  if (!state.toast || t > state.toast.until) return;
  const alpha = Math.min(1, (state.toast.until - t) / 500);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '700 17px Georgia, serif';
  const w = ctx.measureText(state.toast.text).width + 44;
  fillRR(ctx, 640 - w / 2, 70, w, 40, 12, 'rgba(24,17,42,.94)');
  strokeRR(ctx, 640 - w / 2, 70, w, 40, 12, '#e8c877', 2);
  text(ctx, state.toast.text, 640, 91, 17, '#ffe9b8', 'center', 700);
  ctx.restore();
}

function dimRoom(ctx, alpha = 0.62) {
  ctx.fillStyle = `rgba(8,5,18,${alpha})`;
  ctx.fillRect(0, 56, 1280, 584);
}

function panel(ctx, x, y, w, h) {
  fillRR(ctx, x + 8, y + 12, w, h, 16, 'rgba(0,0,0,.45)');
  fillRR(ctx, x, y, w, h, 16, vgrad(ctx, y, y + h, [[0, '#2e2447'], [1, '#1c1531']]));
  strokeRR(ctx, x, y, w, h, 16, 'rgba(232,200,119,.65)', 2);
}

export function drawNoteOverlay(ctx) {
  dimRoom(ctx);
  panel(ctx, 390, 130, 500, 440);
  ctx.save();
  ctx.translate(640, 350);
  ctx.rotate(-0.02);
  fillRR(ctx, -190, -170, 380, 340, 6, vgrad(ctx, -170, 170, [[0, '#f4e8c8'], [1, '#e2cf9e']]));
  strokeRR(ctx, -190, -170, 380, 340, 6, '#b89a5e', 2);
  text(ctx, '— torn from the day-book —', 0, -132, 15, '#8a6f3c', 'center', 600);
  const lines = [
    'If the violet lamp dies,',
    'the fuse hides where the',
    'wall breathes.',
    '',
    'And when it wakes:',
    'the moons keep the count.',
    'Read them left to right,',
    'then tell the safe.',
    '',
    'Wind me last. I keep',
    'the iron key in my belly.',
    '— T.',
  ];
  lines.forEach((lineText, i) => {
    text(ctx, lineText, 0, -92 + i * 27, 19, '#4a3418', 'center', 600);
  });
  ctx.restore();
  text(ctx, 'click anywhere to put it down', 640, 598, 14, 'rgba(240,225,200,.7)', 'center', 500);
}

export function drawPaintingOverlay(ctx, state) {
  dimRoom(ctx);
  panel(ctx, 300, 110, 680, 480);
  fillRR(ctx, 340, 150, 600, 330, 6, vgrad(ctx, 150, 480, [[0, '#16224a'], [1, '#2a3866']]));
  ctx.save();
  ctx.beginPath();
  ctx.rect(340, 150, 600, 330);
  ctx.clip();
  for (let i = 0; i < 130; i++) {
    circle(ctx, 340 + ((i * 67) % 600), 150 + ((i * 47) % 220), i % 6 === 0 ? 2.2 : 1.2, 'rgba(255,255,255,.85)');
  }
  const phases = [0.18, 0.5, 0.82, 1];
  const digits = ['4', '7', '2', '9'];
  phases.forEach((phase, i) => {
    const mx = 440 + i * 136, my = 268;
    glow(ctx, mx, my, 74, 'rgba(220,232,255,.25)');
    circle(ctx, mx, my, 44, '#dfe8ff');
    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, 44, 0, Math.PI * 2);
    ctx.clip();
    ellipse(ctx, mx - 68 + phase * 78, my, 44, 44, '#1a2750');
    ctx.restore();
    if (state.flags.uvOn) {
      ctx.save();
      ctx.shadowColor = '#7df9ff';
      ctx.shadowBlur = 20;
      text(ctx, digits[i], mx, 372, 54, '#c8fbff', 'center', 800, 'ui-monospace, monospace');
      ctx.restore();
    }
  });
  poly(ctx, [[340, 480], [340, 420], [520, 368], [700, 420], [700, 480]], '#101736');
  poly(ctx, [[760, 480], [760, 330], [800, 288], [840, 330], [840, 480]], '#0c122c');
  circle(ctx, 800, 372, 24, '#f4d98a');
  ctx.restore();
  brassPlate(ctx, 520, 500, 240, 30, 'THE FOUR MOONS');
  text(ctx, state.flags.uvOn
        ? 'In violet light the moons spell a number: 4 · 7 · 2 · 9'
        : 'Four moons, left to right. Something is missing — light, perhaps.',
       640, 556, 17, '#f7ecd2', 'center', 600);
  text(ctx, 'click anywhere to step back', 640, 612, 14, 'rgba(240,225,200,.7)', 'center', 500);
}

export function drawKeypadOverlay(ctx, state) {
  dimRoom(ctx);
  panel(ctx, 440, 118, 400, 500);
  text(ctx, 'KEYPAD SAFE', 640, 158, 24, '#f0d48a', 'center', 800);
  text(ctx, 'lock number two · four digits', 640, 186, 14.5, 'rgba(240,225,200,.7)', 'center', 500);
  // display
  fillRR(ctx, 512, 212, 256, 66, 10, '#0a1410');
  strokeRR(ctx, 512, 212, 256, 66, 10, 'rgba(125,249,255,.5)', 2);
  const shown = (state.keypadEntry + '····').slice(0, 4).split('').join(' ');
  ctx.save();
  ctx.shadowColor = '#7df9ff';
  ctx.shadowBlur = 12;
  text(ctx, shown, 640, 246, 38, '#c8fbff', 'center', 800, 'ui-monospace, monospace');
  ctx.restore();
  for (const button of keypadButtons()) {
    const enter = button.label === '⏎';
    fillRR(ctx, button.x, button.y, button.w, button.h, 10,
           enter ? vgrad(ctx, button.y, button.y + button.h, [[0, '#a87f34'], [1, '#6e5326']])
                 : vgrad(ctx, button.y, button.y + button.h, [[0, '#4a5468'], [1, '#2c3444']]));
    strokeRR(ctx, button.x, button.y, button.w, button.h, 10, 'rgba(0,0,0,.5)', 2);
    text(ctx, button.label, button.x + button.w / 2, button.y + button.h / 2 + 1,
         24, '#f2f6ff', 'center', 800, 'ui-monospace, monospace');
  }
  text(ctx, 'type digits, ⏎ to try · click outside to step back', 640, 592, 13.5, 'rgba(240,225,200,.65)', 'center', 500);
}

export function drawTitle(ctx, t) {
  dimRoom(ctx, 0.45);
  panel(ctx, 290, 120, 700, 500);
  glow(ctx, 640, 240, 190, 'rgba(255,205,110,.22)');
  // a small clock face over the title
  const cx = 640, cy = 232;
  circle(ctx, cx, cy, 58, '#171126');
  circle(ctx, cx, cy, 52, vgrad(ctx, cy - 52, cy + 52, [[0, '#f7ecd2'], [1, '#e3d0a4']]));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, cx + Math.sin(a) * 40, cy - Math.cos(a) * 40,
              cx + Math.sin(a) * 49, cy - Math.cos(a) * 49, '#4a3418', i % 3 === 0 ? 4 : 2);
  }
  const swing = Math.sin(t / 500) * 0.12;
  line(ctx, cx, cy, cx + Math.sin(-0.5 + swing) * 30, cy - Math.cos(-0.5 + swing) * 30, '#2c1c0d', 6);
  line(ctx, cx, cy, cx + Math.sin(4.9) * 42, cy - Math.cos(4.9) * 42, '#2c1c0d', 4);
  circle(ctx, cx, cy, 6, '#8a6524');
  shadowText(ctx, "THE CLOCKMAKER'S", 640, 340, 44, '#f7ecd2', 'center', 800);
  shadowText(ctx, 'LAST HOUR', 640, 392, 54, '#f0d48a', 'center', 800);
  text(ctx, 'One room. Three locks. A violet lamp, four moons,', 640, 444, 18, '#efe6ff', 'center', 500);
  text(ctx, 'and a grandfather clock stopped at 11:47.', 640, 472, 18, '#efe6ff', 'center', 500);
  const pulse = 0.9 + Math.sin(t / 320) * 0.1;
  ctx.save();
  ctx.globalAlpha = pulse;
  fillRR(ctx, BEGIN_BUTTON.x, BEGIN_BUTTON.y, BEGIN_BUTTON.w, BEGIN_BUTTON.h, 14,
         vgrad(ctx, BEGIN_BUTTON.y, BEGIN_BUTTON.y + BEGIN_BUTTON.h, [[0, '#c9a24e'], [1, '#8a6524']]));
  ctx.restore();
  strokeRR(ctx, BEGIN_BUTTON.x, BEGIN_BUTTON.y, BEGIN_BUTTON.w, BEGIN_BUTTON.h, 14, '#ffe9b8', 2);
  text(ctx, 'STEP INSIDE', 640, BEGIN_BUTTON.y + 32, 22, '#2c1c0d', 'center', 800);
}

export function drawEscape(ctx, state) {
  dimRoom(ctx, 0.30);
  panel(ctx, 320, 140, 640, 480);
  glow(ctx, 640, 270, 180, 'rgba(255,205,110,.30)');
  circle(ctx, 640, 262, 52, '#fff3d6');
  glow(ctx, 640, 262, 110, 'rgba(255,230,180,.6)');
  shadowText(ctx, 'YOU ARE OUT', 640, 372, 48, '#f7ecd2', 'center', 800);
  text(ctx, 'Dawn over wet rooftops. Behind you, the clock ticks on —', 640, 420, 17, '#efe6ff', 'center', 500);
  text(ctx, 'and Moth the cat pretends she never doubted you.', 640, 448, 17, '#efe6ff', 'center', 500);
  brassPlate(ctx, 430, 478, 420, 40,
    `TIME ${formatClock(state.elapsed)} · CLICKS ${state.clicks} · HINTS ${state.hintsUsed}`);
  text(ctx, escapeGrade(state), 640, 534, 20, '#f0d48a', 'center', 700);
  fillRR(ctx, AGAIN_BUTTON.x, AGAIN_BUTTON.y, AGAIN_BUTTON.w, AGAIN_BUTTON.h, 14,
         vgrad(ctx, AGAIN_BUTTON.y, AGAIN_BUTTON.y + AGAIN_BUTTON.h, [[0, '#c9a24e'], [1, '#8a6524']]));
  strokeRR(ctx, AGAIN_BUTTON.x, AGAIN_BUTTON.y, AGAIN_BUTTON.w, AGAIN_BUTTON.h, 14, '#ffe9b8', 2);
  text(ctx, 'LOCK ME IN AGAIN', 640, AGAIN_BUTTON.y + 30, 20, '#2c1c0d', 'center', 800);
}

export function wrapText(ctx, str, x, y, maxWidth, size, style, lineHeight, maxLines) {
  ctx.font = `500 ${size}px Georgia, serif`;
  const words = str.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else current = trial;
  }
  if (current) lines.push(current);
  lines.slice(0, maxLines).forEach((lineText, i) => {
    text(ctx, lineText, x, y + i * lineHeight, size, style, 'left', 500);
  });
}

export { SAFE_CODE };
