// Alle Töne werden live erzeugt, es gibt keine Audiodateien.
let ctx, master, fxBus, musicBus, noise, timer = 0, step = 0, nextAt = 0, intense = false;
const last = {};
export const prefs = { sound: true, music: true };

export function unlock() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createDynamicsCompressor(); master.connect(ctx.destination);
  fxBus = ctx.createGain(); fxBus.gain.value = 0; fxBus.connect(master);
  musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  apply(); nextAt = ctx.currentTime + 0.1; timer = setInterval(sequence, 90);
}
export function apply() {
  if (!ctx) return;
  fxBus.gain.setTargetAtTime(prefs.sound ? 0.5 : 0, ctx.currentTime, 0.02);
  musicBus.gain.setTargetAtTime(prefs.music ? 0.15 : 0, ctx.currentTime, 0.1);
}
export function setIntense(v) { intense = v; }
export function suspend(v) { if (ctx) v ? ctx.suspend() : ctx.resume(); }

function tone(type, from, to, len, vol, bus = fxBus, at = ctx.currentTime) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + len);
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g).connect(bus); o.start(at); o.stop(at + len + 0.02);
}
function hiss(from, to, len, vol, bus = fxBus, at = ctx.currentTime) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise; f.type = 'lowpass'; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + len);
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  s.connect(f).connect(g).connect(bus); s.start(at, Math.random() * 0.5, len + 0.02);
}
const chord = (notes, len, vol, gap = 0.07) => notes.forEach((n, i) => tone('triangle', n, n, len, vol, fxBus, ctx.currentTime + i * gap));

const SOUNDS = {
  blaster: [45, () => tone('square', 880 + Math.random() * 120, 240, 0.07, 0.1)],
  cannon: [70, () => { tone('sine', 170, 45, 0.22, 0.32); hiss(1200, 200, 0.12, 0.12); }],
  boom: [60, () => { hiss(1800, 90, 0.35, 0.32); tone('sine', 110, 32, 0.3, 0.26); }],
  arc: [60, () => { tone('sawtooth', 1500 + Math.random() * 700, 180, 0.1, 0.1); hiss(6000, 1500, 0.07, 0.1); }],
  frost: [110, () => tone('sine', 1300, 620, 0.28, 0.12)],
  sniper: [70, () => { tone('sawtooth', 1900, 90, 0.16, 0.12); hiss(5000, 300, 0.2, 0.16); }],
  death: [40, () => tone('triangle', 420 + Math.random() * 160, 90, 0.12, 0.13)],
  bossDeath: [200, () => { hiss(2500, 50, 1.2, 0.5); tone('sine', 160, 24, 1.1, 0.5); chord([392, 523, 659, 784], 0.5, 0.12, 0.1); }],
  leak: [120, () => { tone('sawtooth', 220, 70, 0.4, 0.22); tone('sawtooth', 233, 74, 0.4, 0.18); }],
  emp: [200, () => { tone('sine', 60, 700, 0.35, 0.22); hiss(300, 5000, 0.35, 0.12); }],
  build: [30, () => { tone('triangle', 330, 660, 0.12, 0.18); hiss(900, 300, 0.06, 0.12); }],
  upgrade: [30, () => chord([523, 659, 784], 0.2, 0.13)],
  sell: [30, () => chord([660, 440], 0.14, 0.13)],
  wave: [200, () => chord([196, 294, 392], 0.35, 0.16, 0.09)],
  bossWave: [200, () => { tone('sawtooth', 73, 70, 1.3, 0.25); tone('sawtooth', 78, 73, 1.3, 0.22); }],
  clear: [200, () => chord([392, 494, 587, 784], 0.32, 0.12)],
  over: [500, () => chord([392, 330, 262, 196], 0.7, 0.2, 0.22)],
  win: [500, () => chord([392, 494, 587, 784, 988, 1175], 0.8, 0.16, 0.12)],
  deny: [120, () => tone('square', 150, 110, 0.12, 0.14)],
  click: [30, () => tone('triangle', 700, 520, 0.05, 0.13)],
};
export function play(name) {
  if (!ctx || !prefs.sound) return;
  const [gap, fn] = SOUNDS[name], now = performance.now();
  if (now - (last[name] ?? -1e9) < gap) return;
  last[name] = now; fn();
}

// Ruhiger Puls in Moll; während einer Welle kommen Bass-Achtel und Arpeggio dazu.
const ROOTS = [55, 55, 43.65, 49], ARP = [0, 7, 12, 15, 19, 15, 12, 7];
function sequence() {
  if (!prefs.music || ctx.state !== 'running') { nextAt = ctx.currentTime + 0.1; return; }
  while (nextAt < ctx.currentTime + 0.25) {
    const root = ROOTS[Math.floor(step / 32) % 4], beat = step % 8;
    if (beat === 0) { tone('sine', root * 2, root * 2, 0.9, 0.5, musicBus, nextAt); tone('sine', 95, 38, 0.16, 0.7, musicBus, nextAt); }
    if (intense && beat % 2 === 0) tone('sawtooth', root * 2, root * 2, 0.11, 0.13, musicBus, nextAt);
    if (intense || step % 32 >= 24) tone('triangle', root * 8 * 2 ** (ARP[beat] / 12), root * 8 * 2 ** (ARP[beat] / 12), 0.16, 0.12, musicBus, nextAt);
    if (intense && beat === 4) hiss(7000, 2500, 0.08, 0.25, musicBus, nextAt);
    step++; nextAt += 0.14;
  }
}
