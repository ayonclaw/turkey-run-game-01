// WebAudio synthesis: footsteps, flapping, knife whoosh, feather hit, farmer shout and the two jingles.

export function createAudio() {
  let ac = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (ac) {
      if (ac.state === 'suspended') ac.resume();
      return ac;
    }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    ac = new Ctor();
    master = ac.createGain();
    master.gain.value = 0.5;
    master.connect(ac.destination);
    return ac;
  }

  function env(node, when, attack, hold, release, peak) {
    const g = node.gain;
    g.setValueAtTime(0.0001, when);
    g.exponentialRampToValueAtTime(peak, when + attack);
    g.setValueAtTime(peak, when + attack + hold);
    g.exponentialRampToValueAtTime(0.0001, when + attack + hold + release);
  }

  function tone(freq, dur, type, peak, slide) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t0 + dur);
    env(gain, t0, 0.008, dur * 0.35, dur * 0.6, peak);
    osc.connect(gain).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, peak, from, to, q) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime;
    const frames = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, frames, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = q || 1.2;
    filter.frequency.setValueAtTime(from, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, to), t0 + dur);
    const gain = c.createGain();
    env(gain, t0, 0.01, dur * 0.2, dur * 0.8, peak);
    src.connect(filter).connect(gain).connect(master);
    src.start(t0);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    step() { noise(0.09, 0.16, 900, 320, 0.8); },
    flap() { noise(0.22, 0.3, 520, 1600, 1.1); tone(220, 0.16, 'sine', 0.1, 400); },
    dash() { noise(0.26, 0.24, 1500, 400, 0.9); tone(160, 0.2, 'sawtooth', 0.07, 90); },
    hit() {
      noise(0.3, 0.45, 2400, 200, 0.7);
      tone(300, 0.36, 'sawtooth', 0.16, 70);
      tone(720, 0.1, 'square', 0.08, 500);
    },
    whoosh() { noise(0.34, 0.3, 2600, 380, 2.2); },
    shout() {
      tone(180, 0.16, 'square', 0.12, 240);
      window.setTimeout(() => tone(150, 0.2, 'square', 0.1, 200), 170);
    },
    nearMiss() { tone(1180, 0.09, 'sine', 0.07, 1560); },
    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        window.setTimeout(() => tone(f, 0.34, 'triangle', 0.16), i * 130);
      });
    },
    lose() {
      [392, 311, 233, 174].forEach((f, i) => {
        window.setTimeout(() => tone(f, 0.4, 'sawtooth', 0.12, f * 0.82), i * 150);
      });
      window.setTimeout(() => noise(0.5, 0.12, 900, 120, 0.6), 120);
    },
  };
}
