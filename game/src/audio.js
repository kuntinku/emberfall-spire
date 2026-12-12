// Synthesised sound effects via WebAudio — no audio files. A tiny
// oscillator/noise kit: card whooshes, hits, blocks, coins and fanfares.
// Everything is lazy-initialised on first user gesture and fails silently
// where audio is unavailable (headless screenshots included).

let audioContext = null;
let masterGain = null;
let muted = false;

function ensureContext() {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.16;
    masterGain.connect(audioContext.destination);
  } catch {
    return null;
  }
  return audioContext;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

/** One enveloped oscillator note. */
function tone({ freq = 440, endFreq = null, type = 'sine', seconds = 0.15, delay = 0, volume = 1 }) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + seconds);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  osc.connect(gain).connect(masterGain);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

/** A short filtered noise burst, for impacts and whooshes. */
function noiseBurst({ seconds = 0.12, delay = 0, volume = 0.7, lowpass = 1200 }) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(masterGain);
  source.start(start);
}

/** Named sound effects used across the UI. */
export const sfx = {
  click() { tone({ freq: 660, type: 'triangle', seconds: 0.06, volume: 0.5 }); },
  cardPlay() {
    noiseBurst({ seconds: 0.14, lowpass: 2400, volume: 0.5 });
    tone({ freq: 520, endFreq: 880, type: 'triangle', seconds: 0.12, volume: 0.4 });
  },
  hit() {
    noiseBurst({ seconds: 0.16, lowpass: 700, volume: 0.9 });
    tone({ freq: 160, endFreq: 60, type: 'square', seconds: 0.16, volume: 0.55 });
  },
  bigHit() {
    noiseBurst({ seconds: 0.3, lowpass: 500, volume: 1 });
    tone({ freq: 110, endFreq: 40, type: 'sawtooth', seconds: 0.32, volume: 0.7 });
  },
  block() { tone({ freq: 300, endFreq: 210, type: 'triangle', seconds: 0.14, volume: 0.7 }); },
  burn() {
    noiseBurst({ seconds: 0.25, lowpass: 1800, volume: 0.45 });
    tone({ freq: 220, endFreq: 440, type: 'sawtooth', seconds: 0.2, volume: 0.18 });
  },
  poison() { tone({ freq: 480, endFreq: 180, type: 'sine', seconds: 0.28, volume: 0.5 }); },
  heal() {
    tone({ freq: 523, type: 'sine', seconds: 0.18, volume: 0.5 });
    tone({ freq: 784, type: 'sine', seconds: 0.24, delay: 0.1, volume: 0.5 });
  },
  coin() {
    tone({ freq: 988, type: 'square', seconds: 0.07, volume: 0.3 });
    tone({ freq: 1319, type: 'square', seconds: 0.16, delay: 0.07, volume: 0.3 });
  },
  draw() { noiseBurst({ seconds: 0.08, lowpass: 3000, volume: 0.3 }); },
  turnEnd() { tone({ freq: 392, endFreq: 262, type: 'triangle', seconds: 0.18, volume: 0.5 }); },
  victory() {
    [523, 659, 784, 1047].forEach((freq, i) =>
      tone({ freq, type: 'triangle', seconds: 0.3, delay: i * 0.13, volume: 0.6 }));
  },
  defeat() {
    [392, 330, 262, 196].forEach((freq, i) =>
      tone({ freq, type: 'triangle', seconds: 0.34, delay: i * 0.16, volume: 0.55 }));
  },
  error() { tone({ freq: 180, endFreq: 140, type: 'square', seconds: 0.12, volume: 0.4 }); },
};
