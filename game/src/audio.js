// Procedural Web Audio: chimes, fanfares, boost whoosh, gull cries,
// live-event alert, ferry horn and paint-shop pop (v3).
export function createAudio() {
  let ctx = null, muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = 'sine', gain = 0.08, delay = 0, slideTo = null) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  return {
    unlock: ensure,
    toggleMute() { muted = !muted; return muted; },
    coin: () => { tone(988, 0.12); tone(1319, 0.18, 'sine', 0.07, 0.07); },
    pearl: () => { tone(1175, 0.16); tone(1568, 0.24, 'sine', 0.07, 0.09); },
    discover: () => { tone(659, 0.16); tone(880, 0.22, 'sine', 0.07, 0.1); tone(1175, 0.3, 'sine', 0.06, 0.2); },
    deliver: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 'triangle', 0.09, i * 0.11)),
    board: () => tone(392, 0.14, 'triangle', 0.08),
    boost: () => tone(300, 0.32, 'sawtooth', 0.045, 0, 900),
    talk: () => { tone(740, 0.09, 'triangle', 0.06); tone(880, 0.1, 'triangle', 0.06, 0.09); },
    buy: () => [784, 1047, 1319].forEach((f, i) => tone(f, 0.2, 'triangle', 0.08, i * 0.09)),
    win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.42, 'triangle', 0.1, i * 0.16)),
    eventAlert: () => [880, 880, 1175].forEach((f, i) => tone(f, 0.16, 'square', 0.035, i * 0.13)),
    ferryHorn: () => { tone(196, 0.7, 'triangle', 0.1); tone(147, 0.7, 'triangle', 0.07, 0.05); },
    paintPop: () => tone(520, 0.14, 'sine', 0.08, 0, 980),
    rivalWin: () => [784, 988, 1319].forEach((f, i) => tone(f, 0.18, 'triangle', 0.08, i * 0.09)),
  };
}
