// audio.js — synthesized WebAudio: water, birds, cast whoosh, splash, reel, catch chime.
let ctx = null, master = null, enabled = true, ambienceStarted = false;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
    startAmbience();
  } catch (e) { ctx = null; }
}
export function setSound(on) { enabled = on; if (master) master.gain.value = on ? 0.8 : 0; return enabled; }
export function soundOn() { return enabled; }

function noiseBuffer(seconds) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}
function startAmbience() {
  if (!ctx || ambienceStarted) return; ambienceStarted = true;
  // gentle lapping water: filtered noise with slow swell
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(4); src.loop = true;
  const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 480;
  const g = ctx.createGain(); g.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.11;
  const lfoG = ctx.createGain(); lfoG.gain.value = 0.025;
  lfo.connect(lfoG); lfoG.connect(g.gain);
  src.connect(filt); filt.connect(g); g.connect(master); src.start(); lfo.start();
  scheduleBird();
}
function scheduleBird() {
  if (!ctx) return;
  setTimeout(() => { if (enabled) chirp(); scheduleBird(); }, 3500 + Math.random() * 7000);
}
function tone(freq, dur, type = 'sine', vol = 0.15, slideTo = null, delay = 0) {
  if (!ctx || !enabled) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
function noiseBurst(dur, freq, vol, type = 'bandpass') {
  if (!ctx || !enabled) return;
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(dur + 0.1);
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  src.connect(f); f.connect(g); g.connect(master); src.start();
}
export function chirp() { const f = 2400 + Math.random() * 1400; tone(f, 0.16, 'sine', 0.035, f * 1.35); tone(f * 1.2, 0.12, 'sine', 0.028, f * 0.9, 0.14); }
export function castWhoosh() { noiseBurst(0.45, 1400, 0.16); }
export function plop() { tone(420, 0.18, 'sine', 0.18, 140); noiseBurst(0.22, 900, 0.1, 'lowpass'); }
export function splash(big = false) { noiseBurst(big ? 0.7 : 0.4, 1100, big ? 0.3 : 0.18); tone(300, 0.25, 'sine', 0.1, 90); }
export function biteAlarm() { tone(880, 0.14, 'triangle', 0.2); tone(1174, 0.2, 'triangle', 0.2, null, 0.12); splash(); }
export function reelClick() { noiseBurst(0.05, 3200, 0.05, 'highpass'); }
export function lineSnap() { tone(1600, 0.25, 'sawtooth', 0.08, 200); }
export function catchChime(legendary = false) {
  const notes = legendary ? [523, 659, 784, 1046, 1318] : [523, 659, 784];
  notes.forEach((n, i) => tone(n, 0.5, 'triangle', 0.16, null, i * 0.11));
}
export function coinSound() { tone(1568, 0.12, 'square', 0.05); tone(2093, 0.25, 'square', 0.05, null, 0.08); }
export function uiClick() { tone(700, 0.07, 'triangle', 0.08); }
