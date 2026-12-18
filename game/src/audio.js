// Small courtroom sounds, synthesized with WebAudio so the game ships
// with no audio files and makes no network request. A soft paper snap
// for a card, a low bell for damage, a rising chime for resonance.

let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (Factory) context = new Factory();
  }
  if (context && context.state === "suspended") context.resume();
  return context;
}

function tone(freq, seconds, type, gain, slideTo) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const now = ctx.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
  amp.gain.setValueAtTime(gain, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + seconds);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export const sounds = {
  card() { tone(520, 0.09, "triangle", 0.08, 340); },
  hit() { tone(140, 0.28, "sine", 0.16, 72); },
  shield() { tone(300, 0.18, "square", 0.045, 420); },
  heal() { tone(440, 0.3, "sine", 0.07, 660); },
  resonance() {
    tone(660, 0.22, "sine", 0.09);
    setTimeout(() => tone(990, 0.3, "sine", 0.09), 90);
  },
  turn() { tone(392, 0.14, "triangle", 0.06); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, "triangle", 0.1), i * 140)); },
  loss() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.45, "sine", 0.1), i * 170)); },
};
