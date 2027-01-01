/* Brewberry Bay: every sound is made on the fly, no audio files. */
let ac = null, bus = null, musicBus = null, started = false;
function audio() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
      bus = ac.createGain(); bus.gain.value = .6; bus.connect(comp); musicBus = ac.createGain(); musicBus.gain.value = .34; musicBus.connect(comp);
    } catch (e) { ac = null; return null }
  }
  if (ac.state === 'suspended') ac.resume().catch(() => { });
  return ac;
}
function tone(fq, { t = 0, type = 'sine', a = .004, d = .2, v = .2, to = 0, lp = 0, out = null } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(), s = Math.max(ac.currentTime, t > 1e3 || out === musicBus ? t : ac.currentTime + t);
  o.type = type; o.frequency.setValueAtTime(fq, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + a + d * .8);
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + a); g.gain.exponentialRampToValueAtTime(.0001, s + a + d);
  let n = o; if (lp) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; o.connect(q); n = q }
  n.connect(g); g.connect(out || bus); o.start(s); o.stop(s + a + d + .05);
}
let nbuf = null;
function noise({ t = 0, d = .1, v = .2, hp = 0, bp = 0, out = null } = {}) {
  if (!nbuf) { nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const x = nbuf.getChannelData(0); for (let i = 0; i < x.length; i++)x[i] = Math.random() * 2 - 1 }
  const b = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(), s = Math.max(ac.currentTime, out === musicBus ? t : ac.currentTime + t);
  b.buffer = nbuf; q.type = bp ? 'bandpass' : 'highpass'; q.frequency.value = bp || hp || 1000; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + d);
  b.connect(q); q.connect(g); g.connect(out || bus); b.start(s, Math.random() * .8); b.stop(s + d + .02);
}
const ok = () => S.sfx && started && audio();
const PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31];
const hz = n => 440 * 2 ** ((n - 69) / 12);
const sfx = {
  cup: i => { if (ok()) tone(hz(72 + PENT[i % 10]), { type: 'triangle', d: .09, v: .13 }) },
  lift: () => { if (ok()) { tone(260, { to: 520, d: .12, v: .16, type: 'triangle' }); noise({ d: .05, v: .05, hp: 3000 }) } },
  land: () => { if (ok()) { tone(190, { to: 90, d: .1, v: .26 }); noise({ d: .05, v: .07, bp: 900 }) } },
  blocked: () => { if (ok()) { tone(170, { d: .07, v: .16, type: 'square', lp: 700 }); tone(140, { t: .08, d: .09, v: .16, type: 'square', lp: 700 }) } },
  pack: () => { if (ok()) { noise({ d: .09, v: .12, bp: 600 }); tone(330, { d: .08, v: .1, type: 'triangle' }) } },
  bell: (c = 0) => { if (ok()) { const b = 84 + PENT[Math.min(c, 6)]; tone(hz(b), { d: .7, v: .15 }); tone(hz(b) * 2.76, { d: .3, v: .04 }); tone(hz(b + 7), { t: .07, d: .6, v: .1 }) } },
  coin: () => { if (ok()) { tone(1568, { d: .1, v: .08, type: 'square', lp: 5000 }); tone(2093, { t: .06, d: .24, v: .08, type: 'square', lp: 5000 }) } },
  bean: () => { if (ok()) [88, 91, 95].forEach((n, i) => tone(hz(n), { t: i * .05, d: .2, v: .08 })) },
  tap: () => { if (ok()) tone(520, { to: 700, d: .05, v: .1, type: 'triangle' }) },
  buy: () => { if (ok()) { noise({ d: .05, v: .08, bp: 2500 });[72, 76, 79, 84].forEach((n, i) => tone(hz(n), { t: .05 + i * .07, d: .3, v: .12, type: 'triangle' })) } },
  tool: () => { if (ok()) [67, 74, 79].forEach((n, i) => tone(hz(n), { t: i * .05, d: .25, v: .12, type: 'triangle' })) },
  ice: () => { if (ok()) { noise({ d: .14, v: .12, hp: 5000 });[96, 91, 100].forEach((n, i) => tone(hz(n), { t: i * .04, d: .25, v: .05 })) } },
  jam: () => { if (ok()) [62, 58, 53].forEach((n, i) => tone(hz(n), { t: i * .16, d: .28, v: .16, type: 'sawtooth', lp: 900 })) },
  win: () => { if (ok()) [72, 76, 79, 84, 79, 84, 88].forEach((n, i) => tone(hz(n), { t: i * .11, d: .4, v: .15, type: 'triangle' })) },
  star: i => { if (ok()) { tone(hz(79 + i * 4), { d: .5, v: .16, type: 'triangle' }); tone(hz(91 + i * 4), { d: .4, v: .07 }) } },
  door: () => { if (ok()) { tone(hz(88), { d: .5, v: .05 }); tone(hz(84), { t: .12, d: .6, v: .05 }) } },
};
/* ---------- music: small generative loops ---------- */
const CH = { M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], d7: [0, 4, 7, 10], M: [0, 4, 7, 12] };
const TUNES = {
  bossa: { bpm: 126, div: 2, bar: 8, ch: [[60, 'M7'], [57, 'm7'], [62, 'm7'], [55, 'd7']], comp: [0, 3, 6], bass: [0, 3, 4, 7], mel: .34, inst: 'triangle', lp: 1800, drum: 'bossa' },
  uke: { bpm: 112, div: 2, bar: 8, ch: [[60, 'M'], [67, 'M'], [57, 'm7'], [65, 'M']], comp: [0, 2, 3, 5, 6], bass: [0, 4], mel: .4, inst: 'sawtooth', lp: 2200, pluck: 1, drum: 'shake' },
  lofi: { bpm: 76, div: 2, bar: 8, ch: [[62, 'm7'], [67, 'd7'], [60, 'M7'], [57, 'm7']], comp: [0, 5], bass: [0, 3, 6], mel: .22, inst: 'sine', lp: 1100, long: 1, drum: 'lofi' },
  waltz: { bpm: 132, div: 1, bar: 3, ch: [[60, 'M'], [65, 'M'], [62, 'm7'], [67, 'd7'], [57, 'm7'], [65, 'M'], [55, 'd7'], [60, 'M']], comp: [1, 2], bass: [0], mel: .6, inst: 'triangle', lp: 2400, drum: 'none' },
};
let mus = null;
function musicStop() { if (mus) { clearInterval(mus.iv); mus = null } }
function musicPlay(id, short) {
  musicStop(); const T = TUNES[id]; if (!T || !started || !audio() || (!S.music && !short)) return;
  const step = 60 / T.bpm / T.div, me = mus = { i: 0, t: ac.currentTime + .08, deg: 4, end: short ? ac.currentTime + 5 : 0 };
  const beat = () => {
    if (mus !== me) return; if (me.end && ac.currentTime > me.end) { musicStop(); musicPlay(S.eq.music); return }
    if (me.t < ac.currentTime - .5) me.t = ac.currentTime + .05;
    while (me.t < ac.currentTime + .35) {
      const b = me.i % T.bar, [root, q] = T.ch[Math.floor(me.i / T.bar) % T.ch.length], ch = CH[q], t = me.t, out = musicBus;
      if (T.comp.includes(b)) ch.forEach((n, k) => tone(hz(root + n), { t: t + (T.pluck ? k * .012 : 0), type: T.inst, d: T.long ? 1.3 : T.pluck ? .22 : .26, v: T.pluck ? .07 : .09, lp: T.lp, out }));
      if (T.bass.includes(b)) tone(hz(root - 24 + (b % 4 === 3 ? 7 : 0)), { t, type: 'triangle', d: .3, v: .26, lp: 600, out });
      if (Math.random() < T.mel && b % 2 === 0 || (b === 0 && Math.random() < T.mel + .3)) { me.deg = Math.max(0, Math.min(9, me.deg + [-2, -1, -1, 1, 1, 2, 3][Math.random() * 7 | 0])); const key = 60 + 12 + PENT[me.deg]; tone(hz(key), { t, type: T.long ? 'sine' : 'triangle', a: .01, d: T.long ? .8 : .36, v: .13, lp: 3000, out }) }
      if (T.drum === 'bossa') { noise({ t, d: .03, v: b % 2 ? .03 : .05, hp: 7000, out }); if ([0, 3, 6].includes(b)) noise({ t, d: .03, v: .07, bp: 1900, out }) }
      if (T.drum === 'shake') noise({ t, d: .04, v: b % 2 ? .06 : .035, hp: 6000, out });
      if (T.drum === 'lofi') { if (b === 0 || b === 5) tone(110, { t, to: 45, d: .16, v: .35, out }); if (b === 2 || b === 6) noise({ t, d: .1, v: .1, bp: 1500, out }); noise({ t, d: .02, v: .025, hp: 8000, out }) }
      me.i++; me.t += step;
    }
  };
  me.iv = setInterval(beat, 90); beat();
}
document.addEventListener('pointerdown', () => { if (!started) { started = true; audio(); musicPlay(S.eq.music) } else if (ac && ac.state === 'suspended') ac.resume().catch(() => { }) }, { capture: true });
document.addEventListener('keydown', () => { if (!started) { started = true; audio(); musicPlay(S.eq.music) } }, { capture: true });
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { musicStop(); ac.suspend().catch(() => { }) } else if (started) { ac.resume().catch(() => { }); musicPlay(S.eq.music) } });
