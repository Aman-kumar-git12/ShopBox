let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(on: boolean) {
  enabled = on;
}

/** The sound the reel makes while it spins and when it lands. */
export const SPIN_SOUNDS = [
  { id: "click", label: "Click" },
  { id: "wood", label: "Wood" },
  { id: "bubble", label: "Bubble" },
  { id: "chime", label: "Chime" },
  { id: "arcade", label: "Arcade" },
  { id: "marimba", label: "Marimba" },
  { id: "harp", label: "Harp" },
  { id: "coin", label: "Coin" },
  { id: "laser", label: "Laser" },
  { id: "typewriter", label: "Typewriter" },
  { id: "raindrop", label: "Raindrop" },
  { id: "drum", label: "Drum" },
] as const;
export type SpinSound = (typeof SPIN_SOUNDS)[number]["id"];
export const isSpinSound = (v: unknown): v is SpinSound => SPIN_SOUNDS.some((s) => s.id === v);

let spinSound: SpinSound = "click";
let tickCount = 0;
export function setSpinSound(id: SpinSound) {
  spinSound = id;
}

/** Must be called from a user gesture at least once so browsers allow audio. */
export function unlockAudio(): AudioContext | null {
  if (!ctx) {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx?.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.2, toFreq?: number) {
  const c = unlockAudio();
  if (!c || !enabled) return;
  const t = c.currentTime + start;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (toFreq) osc.frequency.exponentialRampToValueAtTime(toFreq, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** A short burst of filtered noise: clicks, taps, hits. */
function noise(start: number, dur: number, vol = 0.2, filterFreq = 3000, filterType: BiquadFilterType = "bandpass") {
  const c = unlockAudio();
  if (!c || !enabled) return;
  const t = c.currentTime + start;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = filterFreq;
  const gain = c.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(gain).connect(c.destination);
  src.start(t);
  src.stop(t + dur + 0.02);
}

const PENTATONIC = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093];
const MARIMBA = [523.25, 587.33, 659.25, 783.99, 880, 783.99, 659.25, 587.33];
const HARP = [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5, 1318.5];

const SPIN: Record<SpinSound, { tick: (n: number) => void; land: () => void }> = {
  click: {
    tick: () => tone(1800, 0, 0.03, "square", 0.04),
    land: () => {
      tone(660, 0, 0.25, "triangle", 0.18);
      tone(990, 0.08, 0.35, "sine", 0.14);
    },
  },
  wood: {
    tick: () => tone(520, 0, 0.06, "triangle", 0.22, 260),
    land: () => {
      tone(330, 0, 0.12, "triangle", 0.3, 180);
      tone(220, 0.1, 0.2, "triangle", 0.26, 140);
    },
  },
  bubble: {
    tick: () => tone(380 + Math.random() * 160, 0, 0.07, "sine", 0.16, 900),
    land: () => {
      tone(300, 0, 0.18, "sine", 0.2, 1200);
      tone(500, 0.12, 0.25, "sine", 0.16, 1600);
    },
  },
  chime: {
    tick: (n) => tone(PENTATONIC[n % PENTATONIC.length], 0, 0.25, "sine", 0.05),
    land: () => [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(f, i * 0.06, 0.9, "sine", 0.1)),
  },
  arcade: {
    tick: (n) => tone(300 + (n % 12) * 60, 0, 0.04, "square", 0.05),
    land: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.07, 0.12, "square", 0.08)),
  },
  marimba: {
    tick: (n) => {
      const f = MARIMBA[n % MARIMBA.length];
      tone(f, 0, 0.18, "sine", 0.14);
      tone(f * 4, 0, 0.05, "sine", 0.03);
    },
    land: () => [523.25, 659.25, 783.99].forEach((f) => { tone(f, 0, 0.7, "sine", 0.13); tone(f * 4, 0, 0.08, "sine", 0.03); }),
  },
  harp: {
    tick: (n) => tone(HARP[n % HARP.length], 0, 0.5, "triangle", 0.07),
    land: () => [261.63, 392, 523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * 0.045, 1.2, "triangle", 0.09)),
  },
  coin: {
    tick: () => { tone(988, 0, 0.04, "square", 0.04); tone(1319, 0.04, 0.06, "square", 0.04); },
    land: () => { tone(988, 0, 0.08, "square", 0.08); tone(1319, 0.08, 0.45, "square", 0.08); },
  },
  laser: {
    tick: () => tone(1600, 0, 0.08, "sawtooth", 0.035, 300),
    land: () => { tone(2400, 0, 0.35, "sawtooth", 0.06, 120); tone(1200, 0.05, 0.3, "square", 0.04, 200); },
  },
  typewriter: {
    tick: () => noise(0, 0.025, 0.35, 2500 + Math.random() * 1500),
    land: () => { noise(0, 0.03, 0.4, 2000); tone(2637, 0.08, 0.6, "sine", 0.12); },
  },
  raindrop: {
    tick: () => tone(1200 + Math.random() * 900, 0, 0.06, "sine", 0.1, 2600 + Math.random() * 800),
    land: () => { tone(900, 0, 0.25, "sine", 0.16, 2200); tone(1400, 0.1, 0.3, "sine", 0.12, 3000); },
  },
  drum: {
    tick: (n) => (n % 2 ? noise(0, 0.05, 0.25, 6000, "highpass") : tone(180, 0, 0.08, "sine", 0.3, 70)),
    land: () => { tone(150, 0, 0.4, "sine", 0.45, 45); noise(0, 0.25, 0.25, 4000, "highpass"); },
  },
};

export const sfx = {
  tick: () => SPIN[spinSound].tick(tickCount++),
  land: () => {
    tickCount = 0;
    SPIN[spinSound].land();
  },
  /** A short sample of a spin sound, for choosing one. */
  preview: (id: SpinSound) => {
    unlockAudio();
    if (!enabled) return;
    [0, 70, 150, 240, 350].forEach((ms, i) => window.setTimeout(() => SPIN[id].tick(i), ms));
    window.setTimeout(() => SPIN[id].land(), 520);
  },
  stage: () => tone(880, 0, 0.2, "sine", 0.1),
  beep: () => tone(1200, 0, 0.08, "sine", 0.08),
  go: () => [523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * 0.07, 0.4, "sine", 0.16)),
  end: () => {
    [392, 523.25, 659.25, 784].forEach((f, i) => tone(f, i * 0.12, 0.55, "triangle", 0.18));
    tone(1046.5, 0.55, 0.9, "sine", 0.12);
  },
};
