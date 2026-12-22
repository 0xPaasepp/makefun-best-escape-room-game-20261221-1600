// audio.js — every sound is synthesised in the browser: rain on glass,
// wood, brass, a keypad's beep and the grandfather clock's chime.

let ctx = null;
let rainGain = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  startRain();
  return ctx;
}

function startRain() {
  const seconds = 2;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.72 + white * 0.28;      // soften the hiss toward rain
    data[i] = last * 0.5;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1400;
  rainGain = ctx.createGain();
  rainGain.gain.value = 0.035;
  source.connect(filter).connect(rainGain).connect(ctx.destination);
  source.start();
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, freq, gain = 0.1, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, Math.max(1, ctx.sampleRate * dur), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(t0);
}

export const sfx = {
  click()    { tone(660, 0.06, 'triangle', 0.05); },
  pickup()   { tone(880, 0.12, 'sine', 0.09); tone(1318, 0.16, 'sine', 0.07, null, 0.07); },
  locked()   { tone(140, 0.14, 'square', 0.05); noiseBurst(0.08, 900, 0.06); },
  unlock()   { noiseBurst(0.06, 2400, 0.09); tone(520, 0.18, 'triangle', 0.1, 780, 0.05); },
  drawer()   { noiseBurst(0.35, 420, 0.12); tone(96, 0.3, 'sine', 0.08, 70); },
  screw()    { for (let i = 0; i < 4; i++) noiseBurst(0.05, 3000, 0.05, i * 0.11); },
  clatter()  { noiseBurst(0.12, 1800, 0.12); noiseBurst(0.1, 1100, 0.1, 0.09); },
  fuseIn()   { tone(220, 0.1, 'square', 0.04); tone(440, 0.22, 'sine', 0.08, null, 0.08); },
  uvHum()    { tone(120, 0.9, 'sawtooth', 0.018); tone(240, 0.9, 'sine', 0.03); },
  beep(n)    { tone(620 + n * 40, 0.09, 'square', 0.045); },
  denied()   { tone(196, 0.22, 'square', 0.06); tone(185, 0.3, 'square', 0.06, null, 0.16); },
  safeOpen() { tone(392, 0.2, 'sine', 0.1); tone(523, 0.2, 'sine', 0.1, null, 0.14);
               tone(659, 0.34, 'sine', 0.1, null, 0.28); noiseBurst(0.4, 300, 0.1, 0.3); },
  crank()    { for (let i = 0; i < 6; i++) noiseBurst(0.05, 1500, 0.06, i * 0.16); },
  chime()    { [659, 523, 587, 392].forEach((f, i) => {
                 tone(f, 1.4, 'sine', 0.11, null, i * 0.42);
                 tone(f * 2.76, 0.5, 'sine', 0.025, null, i * 0.42); }); },
  door()     { noiseBurst(0.7, 260, 0.14); tone(82, 0.8, 'sine', 0.1, 55); },
  dawn()     { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.9, 'triangle', 0.07, null, i * 0.18)); },
};
