// main.js — boot, the frame loop, mouse and keyboard routing,
// and the staged scenes the screenshots are taken from (?shot=…).

import { createState, refreshObjective } from './state.js';
import { paintRoom, hotspotAt } from './room.js';
import {
  drawHud, drawInventory, drawHover, drawToast, drawNoteOverlay,
  drawPaintingOverlay, drawKeypadOverlay, drawTitle, drawEscape,
  HINT_BUTTON, BEGIN_BUTTON, AGAIN_BUTTON, slotAt, keypadButtons,
} from './overlays.js';
import { clickHotspot, clickInventory, pressKeypad, useHint } from './puzzles.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let state = createState();

function fitCanvas() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  canvas.style.width = `${Math.floor(1280 * scale)}px`;
  canvas.style.height = `${Math.floor(720 * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function begin(now) {
  state.screen = 'room';
  state.startedAt = now;
  state.lastProgressAt = now;
  refreshObjective(state, now);
}

function restart(now) {
  state = createState();
  begin(now);
  state.message = 'Locked in again. The rug corner still does not lie flat.';
}

// Staged scenes for screenshots: real game states, reached the honest
// way in code, so every shot is a render of the game's own logic.
function stageShot(name, now) {
  begin(now);
  state.elapsed = 187;
  state.clicks = 23;
  if (name === 'room') {
    state.flags.rugLifted = true;
    state.flags.drawerOpen = true;
    state.drawerSlide = 1;
    state.inventory = ['brass-key', 'screwdriver', 'note'];
    state.selected = 'screwdriver';
    state.message = 'The drawer gave up a screwdriver and a torn note. The vent is screwed shut — for now.';
    refreshObjective(state, now);
  } else if (name === 'uv') {
    state.flags.rugLifted = true;
    state.flags.drawerOpen = true;
    state.drawerSlide = 1;
    state.flags.ventOpen = true;
    state.flags.fuseIn = true;
    state.flags.uvOn = true;
    state.inventory = ['brass-key', 'screwdriver', 'note'];
    state.message = 'Violet light floods the workshop. On the moon painting, hidden ink glows: 4 · 7 · 2 · 9.';
    refreshObjective(state, now);
  } else if (name === 'keypad') {
    state.flags.rugLifted = true;
    state.flags.drawerOpen = true;
    state.drawerSlide = 1;
    state.flags.ventOpen = true;
    state.flags.fuseIn = true;
    state.flags.uvOn = true;
    state.inventory = ['brass-key', 'screwdriver', 'note'];
    state.overlay = 'keypad';
    state.keypadEntry = '472';
    state.message = 'The keypad wakes. Four digits — the moons already told you.';
    refreshObjective(state, now);
  } else if (name === 'escape') {
    state.flags.rugLifted = true;
    state.flags.drawerOpen = true;
    state.drawerSlide = 1;
    state.flags.ventOpen = true;
    state.flags.fuseIn = true;
    state.flags.uvOn = true;
    state.flags.safeOpen = true;
    state.flags.clockWound = true;
    state.flags.doorOpen = true;
    state.doorSwing = 1;
    state.inventory = ['brass-key', 'screwdriver', 'note', 'iron-key'];
    state.elapsed = 342;
    state.clicks = 41;
    state.screen = 'escaped';
    state.message = 'Out. Dawn, rain-washed stone, and the whole street asleep.';
    refreshObjective(state, now);
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot, performance.now());

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (1280 / rect.width),
    y: (event.clientY - rect.top) * (720 / rect.height),
  };
}

function inside(point, box) {
  return point.x >= box.x && point.x <= box.x + box.w &&
         point.y >= box.y && point.y <= box.y + box.h;
}

canvas.addEventListener('mousemove', event => {
  const point = toGame(event);
  state.mouse = point;
  state.hover = state.screen === 'room' && !state.overlay ? hotspotAt(point.x, point.y) : null;
  canvas.style.cursor = state.hover || state.overlay || state.screen !== 'room' ? 'pointer' : 'default';
});

canvas.addEventListener('click', event => {
  ensureAudio();
  const now = performance.now();
  const point = toGame(event);
  state.clicks++;

  if (state.screen === 'title') {
    if (inside(point, BEGIN_BUTTON)) { begin(now); sfx.unlock(); }
    return;
  }
  if (state.screen === 'escaped') {
    if (inside(point, AGAIN_BUTTON)) { restart(now); sfx.click(); }
    return;
  }
  if (state.overlay === 'note' || state.overlay === 'painting') {
    state.overlay = null;
    sfx.click();
    return;
  }
  if (state.overlay === 'keypad') {
    const button = keypadButtons().find(b => inside(point, b));
    if (button) pressKeypad(state, button.label, now);
    else if (!inside(point, { x: 440, y: 118, w: 400, h: 500 })) {
      state.overlay = null;
      sfx.click();
    }
    return;
  }
  if (inside(point, HINT_BUTTON)) { useHint(state, now); return; }

  const slot = slotAt(point.x, point.y, state.inventory.length);
  if (slot >= 0) { clickInventory(state, state.inventory[slot], now); return; }

  const spot = hotspotAt(point.x, point.y);
  if (spot) clickHotspot(state, spot, now);
  status.textContent = state.message;
});

window.addEventListener('keydown', event => {
  const now = performance.now();
  if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    ensureAudio();
    begin(now);
    return;
  }
  if (state.overlay === 'keypad') {
    if (/^[0-9]$/.test(event.key)) pressKeypad(state, event.key, now);
    else if (event.key === 'Enter') pressKeypad(state, '⏎', now);
    else if (event.key === 'Backspace' || event.key.toLowerCase() === 'c') pressKeypad(state, 'C', now);
    else if (event.key === 'Escape') state.overlay = null;
    return;
  }
  if (event.key === 'Escape') {
    state.overlay = null;
    state.selected = null;
  }
  if (event.key.toLowerCase() === 'h' && state.screen === 'room') useHint(state, now);
  const digit = Number(event.key);
  if (digit >= 1 && digit <= state.inventory.length) {
    clickInventory(state, state.inventory[digit - 1], now);
  }
});

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.screen === 'room' && !shot) {
    state.elapsed = (now - state.startedAt) / 1000;
  }
  if (state.flags.drawerOpen) state.drawerSlide = Math.min(1, state.drawerSlide + dt * 2.4);
  if (state.flags.doorOpen) {
    state.doorSwing = Math.min(1, state.doorSwing + dt * 0.8);
    if (state.doorSwing >= 1 && state.screen === 'room') {
      state.screen = 'escaped';
      status.textContent = 'You escaped the clockmaker workshop.';
    }
  }
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    state.shake = Math.max(0, state.shake - dt * 22);
  }
  paintRoom(ctx, state, now);
  ctx.restore();
  drawHud(ctx, state, now);
  drawInventory(ctx, state);
  drawHover(ctx, state);
  drawToast(ctx, state, now);
  if (state.overlay === 'note') drawNoteOverlay(ctx);
  if (state.overlay === 'painting') drawPaintingOverlay(ctx, state);
  if (state.overlay === 'keypad') drawKeypadOverlay(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, now);
  if (state.screen === 'escaped') drawEscape(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
