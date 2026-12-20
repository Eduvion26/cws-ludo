(function (C) {
  let ctx, muted = false;
  try { muted = localStorage.getItem('cwsMute') === '1'; } catch (e) {}
  const tone = (f, d, type = 'sine', v = .12, delay = 0) => {
    if (muted) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + delay;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + d);
      o.connect(g); g.connect(ctx.destination); o.start(s); o.stop(s + d);
    } catch (e) {}
  };
  const seq = (fs, d, type, v, gap) => fs.forEach((f, i) => tone(f, d, type, v, i * gap));
  C.Snd = {
    get muted() { return muted; },
    toggle() { muted = !muted; try { localStorage.setItem('cwsMute', muted ? '1' : '0'); } catch (e) {} return muted; },
    click: () => tone(520, .08, 'triangle'),
    step: () => tone(330, .07, 'square', .05),
    roll() { for (let i = 0; i < 8; i++) tone(180 + Math.random() * 300, .05, 'square', .05, i * .09); },
    six: () => seq([523, 659, 784], .15, 'triangle', .12, .08),
    capture() { tone(320, .2, 'sawtooth', .1); tone(140, .3, 'sawtooth', .1, .12); },
    home: () => seq([659, 784, 988], .18, 'triangle', .12, .1),
    win: () => seq([523, 659, 784, 1047, 784, 1047], .25, 'triangle', .14, .14)
  };
})(window.CWS);
