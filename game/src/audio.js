// EMBERFALL SPIRE sound: tiny WebAudio synth — card snaps, hits, coins, a low fire bed.
// Everything is generated; there are no audio files to load.
(function () {
  'use strict';
  const EF = (window.EF = window.EF || {});
  let ctx = null, master = null, muted = false;
  try { muted = localStorage.getItem('emberfall-muted') === '1'; } catch (e) { /* private mode */ }

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  function noise(dur, vol, filterFreq, delay) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq || 1200;
    const gain = ctx.createGain(); gain.gain.value = vol || 0.25;
    src.connect(filter); filter.connect(gain); gain.connect(master);
    src.start(t0);
  }

  const SFX = {
    card() { noise(0.08, 0.12, 3800); tone(660, 0.07, 'triangle', 0.06, 990); },
    hit() { noise(0.16, 0.35, 900); tone(140, 0.18, 'sawtooth', 0.16, 60); },
    bigHit() { noise(0.3, 0.45, 700); tone(90, 0.35, 'sawtooth', 0.22, 40); tone(55, 0.4, 'sine', 0.3, 32); },
    block() { tone(320, 0.12, 'square', 0.08, 210); noise(0.06, 0.1, 2400); },
    hurt() { tone(220, 0.2, 'sawtooth', 0.14, 110); noise(0.12, 0.2, 800); },
    coin() { tone(1320, 0.09, 'square', 0.07); tone(1760, 0.14, 'square', 0.07, null, 0.07); },
    heal() { tone(523, 0.25, 'sine', 0.12); tone(784, 0.35, 'sine', 0.12, null, 0.12); },
    potion() { tone(440, 0.15, 'sine', 0.12, 880); noise(0.2, 0.08, 3000, 0.05); },
    death() { tone(392, 0.3, 'triangle', 0.16, 196); noise(0.35, 0.2, 500, 0.05); },
    victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, 'triangle', 0.14, null, i * 0.13)); },
    defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'triangle', 0.15, null, i * 0.22)); },
    turn() { tone(880, 0.08, 'sine', 0.07); },
    select() { tone(740, 0.06, 'triangle', 0.08, 880); },
    error() { tone(160, 0.15, 'square', 0.09, 120); },
    fire() { noise(0.5, 0.16, 600); tone(70, 0.5, 'sawtooth', 0.06, 45); },
  };

  EF.sfx = function (name) { try { if (SFX[name]) SFX[name](); } catch (e) { /* audio is garnish */ } };
  EF.isMuted = function () { return muted; };
  EF.toggleMute = function () {
    muted = !muted;
    try { localStorage.setItem('emberfall-muted', muted ? '1' : '0'); } catch (e) { /* ignore */ }
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  };
})();
