/* Brewberry Bay: the shift itself. Canvas draws the belt, counter and pile; the scene SVG behind it holds the people. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - (1 - t) ** 3, back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const Game = (() => {
  const E = Engine, { P, TH, TW } = E, O = Art.O, { DRINKS, COUNTERS, dk, lt } = Art;
  const cv = $('#cv'), g = cv.getContext('2d'), scene = $('#scene');
  let W = 400, H = 720, sc = 1, dpr = 1, ox = 0, G = null, raf = 0, last = 0, beltPath = null; const L = {};
  const SX = [178, 258, 338], GAP = 20, XR = 368, XL = 36, RAD = 18, SS = .82;

  /* ---------- layout ---------- */
  function measure() {
    const w = innerWidth, h = innerHeight; sc = Math.min(w / 400, h / 720); W = w / sc; H = h / sc; ox = (W - 400) / 2; dpr = Math.min(2.5, devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const ex = H - 720; L.cy = Math.round(186 + Math.min(80, ex * .45)); L.r1 = L.cy + 37; L.r2 = L.r1 + RAD * 2; L.st = L.r2 + 17; L.sh = 84; L.bt = L.st + L.sh + 8; L.bb = H - 66;
    const ah = L.bb - L.bt; L.ph = Math.min(ah, 330); L.pt = L.bt + (ah - L.ph) / 2;
    // zoom so the pile fills the plate, without blowing small piles up too far
    let a0 = 0, a1 = 360, b0 = 0, b1 = 270; if (G) { const p = G.lv.trays.flatMap(t => E.corners(t, -4)), xs = p.map(q => q[0]), ys = p.map(q => q[1]); a0 = Math.min(...xs); a1 = Math.max(...xs); b0 = Math.min(...ys) - 6; b1 = Math.max(...ys) + 4 }
    L.bs = Math.min(1.32, 366 / (a1 - a0), (L.ph - 18) / (b1 - b0)); L.bx = 200 - (a0 + a1) / 2 * L.bs; L.by = L.pt + L.ph / 2 - (b0 + b1) / 2 * L.bs;
    Sprites.scale(sc * dpr * 1.1);
    const p = new Path2D(); p.moveTo(XR + 8, L.r2); p.lineTo(XL, L.r2); p.arc(XL, L.r1 + RAD, RAD, Math.PI / 2, -Math.PI / 2); p.lineTo(XR + 8, L.r1); beltPath = p;
    L.len = (XR - XL) + Math.PI * RAD + (330 - XL);
    document.documentElement.style.setProperty('--sc', sc); document.documentElement.style.setProperty('--cy', L.cy * sc + 'px');
  }
  const pathPos = d => { const a = XR - XL; if (d < a) return [XR - d, L.r2]; d -= a; const b = Math.PI * RAD; if (d < b) { const t = d / RAD; return [XL - RAD * Math.sin(t), L.r1 + RAD + RAD * Math.cos(t)] } return [XL + d - b, L.r1] };
  const slotXY = i => { const w = 384 / G.s.max; return [8 + (i + .5) * w, L.st + L.sh / 2 + 2] };
  const stkOff = t => { if (t.stk == null) return 0; let n = 0; for (const id of G.lv.stacks[t.stk].ids) if (G.s.on[id] && id < t.id) n++; return -n * 3 };
  const boardXY = t => [L.bx + t.x * L.bs, L.by + (t.y + stkOff(t)) * L.bs];

  /* ---------- scene behind the canvas ---------- */
  function drawScene() {
    scene.setAttribute('viewBox', `${-ox} 0 ${W} ${H}`);
    scene.innerHTML = Art.interior(S.eq, Math.floor(-ox) - 4, Math.ceil(W - ox) + 4, L.cy, H);
    $('#people').innerHTML = `<g transform="translate(64 ${L.cy + 5}) scale(.9)" id="bar"></g><g transform="translate(18 ${L.cy}) scale(.86)" id="pet"><g class="petb">${Art.PETS[S.eq.pet]()}</g></g>` + SX.map((x, i) => `<g transform="translate(${x} ${L.cy + 5})"><g class="pin off" id="seat${i}"></g></g>`).join('');
    barista('smile'); if (G) G.seats.forEach((s, i) => s && paintSeat(i, s.done ? 'happy' : 'smile'));
    scene.querySelectorAll('.pin').forEach((e, i) => { if (G && G.seats[i]) e.classList.remove('off') });
  }
  let barT = 0;
  function barista(m, ms) { const e = $('#bar'); if (!e) return; e.innerHTML = Art.person(Art.baristaLook(S.eq, { mood: m })); clearTimeout(barT); if (ms) barT = setTimeout(() => barista('smile'), ms) }
  const ticket = (c, left) => `<g class="tick"><path d="M16 -50H44V-10L39.4 -13L34.7 -10L30 -13L25.3 -10L20.6 -13L16 -10Z" fill="#fff" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>${Art.cupIcon(c, 30, -33, .86)}${[0, 1, 2].map(k => `<path d="${Art.SYM.heart}" transform="translate(${22.4 + k * 7.6} -18) scale(.58)" fill="${k < left ? '#ff4f6d' : '#e4dbe6'}"/>`).join('')}</g>`;
  /* hearts fade while someone waits: 3 for the first 12 seconds, then 2, then 1 after 26. Chill shifts have no clock. */
  const hearts = s => s.age <= 12 ? 3 : s.age <= 26 ? 2 : 1;
  function paintSeat(i, mood) {
    const s = G.seats[i], e = $('#seat' + i); if (!e) return; if (!s) { e.classList.add('off'); return }
    const p = s.who === 'crumb' ? Art.CRITIC : Art.PEOPLE.find(q => q.id === s.who), h = hearts(s);
    e.innerHTML = `<g transform="scale(.86)">${Art.person({ ...p.o, mood: mood || (h === 1 ? 'flat' : 'smile') })}${s.done ? '' : ticket(s.c, h)}</g>`; s.h = h;
  }

  /* ---------- starting and saving a shift ---------- */
  function roster() { return S.met.length ? S.met : ['juniper', 'marlow', 'bea', 'otis'] }
  function start(mode, n, date, snap) {
    const src = E.makeLevel(n, mode, date), lv = { ...src, trays: src.trays.map(t => ({ ...t })), cups: [...src.cups] };
    const bean = lv.cups.map((_, i) => lv.beans.includes(i));
    G = { lv, mode, n, date, bean, s: E.newState(lv), vis: lv.trays.map(t => ({ dim: t.over.length ? 1 : 0, shake: 0, flash: 0 })), fly: [], boxes: [], fx: [], txt: [], timers: [], time: 0, lag: lv.cups.length ? 6 : 0, cool: .5, run: 0, seats: [null, null, null], oi: 0, shelf: [], tally: { tips: 0, beans: 0, served: 0, fresh: 0, hearts: 0, combo: 0, who: {}, cups: 0 }, combo: 0, comboT: 0, hist: [], rewinds: mode === 'chill' ? 99 : 3, used: 0, phase: 'play', hintId: -1, tongs: false, kb: -1, idle: 0, acc: 0 };
    if (snap) apply(snap, true);
    measure(); drawScene(); if (!snap) for (let i = 0; i < 3; i++) after(.25 + i * .3, () => seat(i)); else [0, 1, 2].forEach(i => { const s = G.seats[i]; if (!s || s.done) after(.3 + i * .2, () => seat(i)) });
    keep(); cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop); return G;
  }
  function snapState() {
    const s = G.s; return { on: s.on.map(Number), cov: [...s.cov], sl: s.slots.map(x => [x.id, x.at, x.cap - x.need]), qi: s.qi, ships: s.ships, left: s.left, max: s.max, col: G.lv.trays.map(t => t.c), lk: G.lv.trays.map(t => t.link ?? -1), ice: G.lv.trays.map(t => t.ice || 0), cups: G.lv.cups.join(''), bean: G.bean.map(Number).join(''), seats: G.seats.map(x => x && { who: x.who, c: x.c, age: x.age, done: x.done }), oi: G.oi, shelf: [...G.shelf], tally: JSON.parse(JSON.stringify(G.tally)), used: G.used, rw: G.rewinds };
  }
  function apply(o, first) {
    const s = G.s; G.timers = []; G.fly = []; G.boxes = []; s.on = o.on.map(Boolean); s.cov = [...o.cov]; s.qi = o.qi; s.ships = o.ships; s.left = o.left; s.max = o.max;
    G.lv.trays.forEach((t, i) => { t.c = o.col[i]; if (o.lk[i] < 0) delete t.link; else t.link = o.lk[i]; t.ice = o.ice[i] }); G.lv.cups = [...o.cups].map(Number); G.bean = [...o.bean].map(x => x === '1');
    s.slots = o.sl.map(([id, at, n]) => { const t = G.lv.trays[id], cap = t.r * 2; return { id, at, c: t.c, r: t.r, cap, need: cap - n, got: n, st: 'open', t: 0 } });
    G.seats = o.seats.map(x => x && { ...x }); G.oi = o.oi; G.shelf = [...o.shelf]; G.tally = JSON.parse(JSON.stringify(o.tally)); G.combo = 0; G.lag = 0; G.phase = 'play'; G.hintId = -1; G.tongs = false;
    if (first) { G.used = o.used; G.rewinds = o.rw } G.vis.forEach((v, i) => v.dim = s.cov[i] ? 1 : 0);
  }
  const runKey = () => G.mode;
  function keep() { if (!G || G.phase === 'won' || !G.begun && !G.used || G.mode === 'main' && G.n !== S.day) return; S.runs[runKey()] = { n: G.n, date: G.date, gv: E.GENV, snap: snapState() }; save() }
  const after = (t, fn) => G.timers.push({ t: G.time + t, fn });
  function stop() { cancelAnimationFrame(raf); raf = 0; G = null }

  /* ---------- customers ---------- */
  function seat(i) {
    const s0 = G.seats[i]; if (s0 && !s0.done) return; if (G.oi >= G.lv.orders.length) { G.seats[i] = null; paintSeat(i); return }
    const c = G.lv.orders[G.oi++], here = G.seats.map(x => x && x.who), pool = roster().filter(id => !here.includes(id)), fans = pool.filter(id => Art.PEOPLE.find(p => p.id === id)?.fav === c);
    let who = fans.length && Math.random() < .5 ? E.pick(fans, Math.random) : E.pick(pool, Math.random); if (G.lv.kind === 'critic' && G.oi === 2) who = 'crumb';
    G.seats[i] = { who, c, age: 0, done: false }; paintSeat(i); const e = $('#seat' + i); e.classList.add('off'); void e.getBoundingClientRect(); e.classList.remove('off'); if (G.oi < 4 || Math.random() < .3) sfx.door();
    const k = G.shelf.indexOf(c); if (k >= 0) after(.55, () => { const j = G.shelf.indexOf(c), s = G.seats[i]; if (j < 0 || !s || s.done) return; G.shelf.splice(j, 1); hand(i, c, 118, L.cy - 12, false) });
  }
  function hand(i, c, x, y, fresh) {
    const s = G.seats[i]; s.done = true; const T = G.tally, fav = (s.who === 'crumb' ? Art.CRITIC : Art.PEOPLE.find(p => p.id === s.who)).fav === c;
    const tip = (fresh ? hearts(s) : 1) + (fav ? 1 : 0) + (fresh ? (G.combo >= 6 ? 2 : G.combo >= 3 ? 1 : 0) : 0); T.tips += tip; T.served++; const hp = hearts(s); T.hearts += hp; if (hp === 3) T.fresh++; T.who[s.who] = (T.who[s.who] || 0) + 1;
    G.boxes.push({ c, x0: x, y0: y, x1: SX[i], y1: L.cy - 24, t: 0, d: .42, end: () => { paintSeat(i, 'happy'); burst(SX[i], L.cy - 50, c); say('+' + tip, SX[i], L.cy - 92, '#ffcf33', 20); if (hp === 3 && fav) say('My favorite!', SX[i], L.cy - 112, '#fff', 13); sfx.bell(fresh ? G.combo : 0); after(.75, () => { $('#seat' + i)?.classList.add('off'); after(.3, () => seat(i)) }) } });
  }
  function deliver(c, x, y) {
    let i = -1; G.seats.forEach((s, k) => { if (s && !s.done && s.c === c && (i < 0 || s.age > G.seats[i].age)) i = k });
    if (i >= 0) return hand(i, c, x, y, true);
    G.boxes.push({ c, x0: x, y0: y, x1: 118, y1: L.cy - 12, t: 0, d: .42, end: () => { G.shelf.push(c); sfx.pack() } });
  }

  /* ---------- moves ---------- */
  const busy = () => G.fly.length || G.boxes.length || G.s.slots.some(x => x.st !== 'open' || x.need <= 0);
  function tap(id, grab) {
    const s = G.s, lv = G.lv, t = lv.trays[id]; if (G.phase !== 'play') return false;
    if (!grab && !E.canTap(lv, s, id)) { nope(id); return false }
    if (s.slots.length >= s.max) { G.slotShake = .35; sfx.blocked(); return false }
    G.hist.push(snapState()); if (G.hist.length > 30) G.hist.shift();
    const m = t.link, ids = !grab && m != null && s.on[m] ? [id, m] : [id]; if (grab && m != null) { delete lv.trays[m].link; delete t.link } if (grab) t.ice = 0;
    for (const i of ids) {
      const u = lv.trays[i], [x, y] = boardXY(u); E.lift(lv, s, i); for (const q of lv.under[i]) if (s.on[q] && !s.cov[q]) G.vis[q].flash = .5;
      let a = u.a % Math.PI; if (a > Math.PI / 2) a -= Math.PI; if (a <= -Math.PI / 2) a += Math.PI; let at = 0; while (s.slots.some(z => z.at === at)) at++;
      s.slots.push({ id: i, at, c: u.c, r: u.r, cap: u.r * 2, need: u.r * 2, got: 0, st: 'fly', t: 0, x, y, a });
    }
    G.begun = true; G.hintId = -1; G.idle = 0; G.run = 0; sfx.lift(); UI.live(`${DRINKS[t.c].name} tray moved to the counter`); UI.onTap && UI.onTap(id); UI.tools(); keep(); return true;
  }
  function nope(id) {
    const t = G.lv.trays[id], v = G.vis[id]; v.shake = .35; sfx.blocked();
    if (G.s.cov[id]) for (const j of t.over) { if (G.s.on[j]) G.vis[j].flash = .35 } else if (E.iced(G.lv, G.s, id)) UI.toast(`Frozen: ships ${t.ice - G.s.ships} more ${t.ice - G.s.ships === 1 ? 'tray' : 'trays'} to thaw`.replace('ships', 'ship')); else if (t.link != null && G.s.on[t.link] && G.s.cov[t.link]) { G.vis[t.link].shake = .35; UI.toast('Tied trays move together, so free both first') } else { G.slotShake = .35; UI.toast(t.link != null ? 'Tied trays need two empty spots' : 'The counter is full') }
  }
  function use(k) {
    if (!G || G.phase !== 'play') return false; const s = G.s, lv = G.lv;
    if (k === 'rewind') { if (!G.hist.length || !G.rewinds) return false; const o = G.hist.pop(); apply(o); G.rewinds--; G.used += G.mode === 'chill' ? 0 : 1; G.seats.forEach((q, i) => { if (!q || q.done) { if (q) q.done = true; $('#seat' + i).classList.add('off'); after(.25, () => seat(i)) } else { paintSeat(i); $('#seat' + i).classList.remove('off') } }); sfx.tool(); keep(); return true }
    if (k === 'hint') { const id = E.hint(lv, s); if (id < 0) return false; G.hintId = id; G.used++; sfx.tool(); return true }
    if (k === 'spot') { if (s.max >= lv.slots + 2) return false; s.max++; G.used++; sfx.tool(); keep(); return true }
    if (k === 'lane') {
      const act = s.slots.filter(x => x.need > 0); if (!act.length) return false; G.hist.push(snapState());
      const old = lv.cups.map((c, i) => [c, G.bean[i]]), nu = E.expressLane(lv.cups, s.qi, act), q = DRINKS.map(() => []); for (let i = s.qi; i < old.length; i++) q[old[i][0]].push(old[i][1]); for (let i = s.qi; i < nu.length; i++) G.bean[i] = q[nu[i]].shift() || false; lv.cups = nu; G.used++; G.lag = Math.max(G.lag, 4); sfx.tool(); keep(); return true;
    }
    if (k === 'remix') { const r = E.remix(lv, { ...s, slots: s.slots.filter(x => x.need > 0) }); if (!r.moved) return false; G.hist.push(snapState()); lv.trays.forEach((t, i) => { if (t.c !== r.colors[i]) { t.c = r.colors[i]; G.vis[i].flash = .5; G.vis[i].spin = .4 } }); G.used++; sfx.tool(); keep(); return true }
    if (k === 'tongs') { if (s.slots.length >= s.max) return false; G.tongs = true; sfx.tool(); return true }
  }
  function pickAt(x, y, grow = 2) {
    const bx = (x - L.bx) / L.bs, by = (y - L.by) / L.bs;
    for (let i = G.lv.trays.length - 1; i >= 0; i--) { if (!G.s.on[i]) continue; const t = G.lv.trays[i], dx = bx - t.x, dy = by - t.y - stkOff(t), c = Math.cos(-t.a), n = Math.sin(-t.a), u = dx * c - dy * n, v = dx * n + dy * c; if (Math.abs(u) <= TW / 2 + grow && Math.abs(v) <= TH(t.r) / 2 + grow) return i }
    return -1;
  }
  cv.addEventListener('pointerdown', e => {
    if (!G || G.phase !== 'play') return; e.preventDefault(); const x = e.clientX / sc - ox, y = e.clientY / sc; G.kb = -1; let id = pickAt(x, y); if (id < 0) id = pickAt(x, y, 9);
    if (id < 0) { if (x < 36 && Math.abs(y - L.cy + 18) < 26 && S.eq.pet !== 'none') { const p = $('.petb'); p.classList.remove('hop'); void p.getBoundingClientRect(); p.classList.add('hop'); burst(18, L.cy - 30, 0, 'hearts'); sfx.cup(6) } return }
    if (G.tongs) { G.tongs = false; if (tap(id, true)) { S.inv.tongs--; G.used++; save() } UI.tools(); return }
    tap(id);
  });
  document.addEventListener('keydown', e => {
    if (!G || G.phase !== 'play' || $('.ov.on') || /INPUT|BUTTON/.test(document.activeElement?.tagName || '') && (e.key === 'Enter' || e.key === ' ')) return;
    const open = G.lv.trays.filter(t => E.canTap(G.lv, G.s, t.id)).sort((a, b) => a.y - b.y || a.x - b.x).map(t => t.id); if (!open.length) return;
    if (/^Arrow/.test(e.key)) { e.preventDefault(); const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1, k = open.indexOf(G.kb); G.kb = open[(k < 0 ? (d > 0 ? 0 : open.length - 1) : k + d + open.length) % open.length]; const t = G.lv.trays[G.kb]; UI.live(`${DRINKS[t.c].name}, holds ${t.r * 2}`) }
    else if ((e.key === 'Enter' || e.key === ' ') && G.kb >= 0) { e.preventDefault(); tap(G.kb); G.kb = -1 }
  });

  /* ---------- little bursts ---------- */
  function burst(x, y, c, kind) {
    if (RM) return; const k = kind || S.eq.fx, n = { fireworks: 26, confetti: 18, bubbles: 10 }[k] || 12, pal = k === 'petals' ? ['#ff9fc0', '#ffc9dc', '#ff7fae'] : k === 'confetti' || k === 'fireworks' ? DRINKS.map(d => d.c) : k === 'hearts' ? ['#ff5f9e', '#ff8fb5'] : k === 'beans' ? ['#8f5a3c', '#b57a52'] : k === 'bubbles' ? ['#bff0ff'] : ['#ffe27a', '#fff', DRINKS[c].c];
    for (let i = 0; i < n; i++) { const a = i / n * 6.28 + Math.random() * .5, v = (k === 'bubbles' ? 30 : 70) + Math.random() * 70; G.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (k === 'bubbles' ? 40 : 50), gr: k === 'bubbles' ? -30 : k === 'petals' ? 60 : 190, t: 0, d: .7 + Math.random() * .5, k, c: pal[i % pal.length], s: .6 + Math.random() * .7, r: Math.random() * 6, w: (Math.random() - .5) * 9 }) }
  }
  const say = (s, x, y, c = '#fff', z = 18) => G.txt.push({ s, x, y, c, z, t: 0, d: 1.1 });

  /* ---------- time ---------- */
  function step(dt) {
    const s = G.s, lv = G.lv; G.time += dt; if (G.slotShake > 0) G.slotShake -= dt;
    for (const q of G.timers.filter(q => q.t <= G.time)) { G.timers.splice(G.timers.indexOf(q), 1); q.fn(); if (!G) return }
    for (const v of G.vis) { if (v.shake > 0) v.shake -= dt; if (v.flash > 0) v.flash -= dt; if (v.spin > 0) v.spin -= dt }
    lv.trays.forEach((t, i) => { const v = G.vis[i], to = s.cov[i] ? 1 : 0; v.dim += clamp(to - v.dim, -dt * 5, dt * 5) });
    if (G.begun && G.mode !== 'chill' && G.phase === 'play') G.seats.forEach((q, i) => { if (q && !q.done) { q.age += dt; if (hearts(q) !== q.h) { paintSeat(i); say('Waiting...', SX[i], L.cy - 96, '#fff', 12) } } });
    G.lag = Math.max(0, G.lag - dt * (15 + G.lag * 9)); G.comboT -= dt; if (G.comboT <= 0) G.combo = 0;
    // belt to trays
    G.cool -= dt; let moved = true;
    while (moved && G.cool <= 0 && s.qi < lv.cups.length && G.lag < 1.3) {
      moved = false; const c = lv.cups[s.qi], k = s.slots.find(x => x.c === c && x.need > 0 && x.st === 'open'); if (!k) break;
      const well = k.cap - k.need; k.need--; const bean = G.bean[s.qi]; s.qi++; G.lag++; G.run++; G.tally.cups++; G.cool = Math.max(.034, .075 - G.run * .0016); G.fly.push({ c, k, well, t: 0, d: .25, bean }); moved = true;
    }
    for (const f of G.fly) { f.t += dt; if (f.t >= f.d) { f.k.got = Math.max(f.k.got, f.well + 1); f.done = true; sfx.cup(f.well + Math.min(6, G.combo)); if (f.bean) { G.tally.beans++; sfx.bean(); const [x, y] = slotXY(f.k.at); say('Golden bean!', x, y - 44, '#ffcf33', 13) } } } G.fly = G.fly.filter(f => !f.done);
    for (const k of [...s.slots]) {
      k.t += dt; if (k.st === 'fly' && k.t >= .32) { k.st = 'open'; k.t = 0; k.bump = .16; sfx.land(); G.cool = Math.max(G.cool, .04) } if (k.bump > 0) k.bump -= dt;
      if (k.st === 'open' && k.need <= 0 && k.got >= k.cap) { k.st = 'pack'; k.t = 0; sfx.pack() }
      else if (k.st === 'pack' && k.t >= .24) {
        const [x, y] = slotXY(k.at); s.slots.splice(s.slots.indexOf(k), 1); s.ships++; G.combo = G.comboT > 0 ? G.combo + 1 : 1; G.comboT = 4; G.tally.combo = Math.max(G.tally.combo, G.combo); if (G.combo > 1) { say(G.combo + ' in a row!', 118, L.cy + 8, G.combo > 5 ? '#ffcf33' : '#fff', Math.min(26, 17 + G.combo)); barista('happy', 900) }
        lv.trays.forEach(t => { if (s.on[t.id] && t.ice && t.ice === s.ships) { const [a, b] = boardXY(t); sfx.ice(); for (let i = 0; i < 12; i++) G.fx.push({ x: a, y: b, vx: (Math.random() - .5) * 160, vy: -Math.random() * 120, gr: 260, t: 0, d: .7, k: 'ice', c: '#d6f4ff', s: .6 + Math.random() * .6, r: 0, w: 5 }) } });
        deliver(k.c, x, y); UI.hud(); keep();
      }
    }
    for (const b of [...G.boxes]) { b.t += dt; if (b.t >= b.d) { G.boxes.splice(G.boxes.indexOf(b), 1); b.end(); if (!G) return } }
    for (const p of G.fx) { p.t += dt; p.vy += p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt } G.fx = G.fx.filter(p => p.t < p.d);
    for (const t of G.txt) { t.t += dt; t.y -= dt * 26 } G.txt = G.txt.filter(t => t.t < t.d);
    if (G.phase === 'play' && !busy() && G.lag < .05) {
      if (!s.left && s.qi >= lv.cups.length) { G.phase = 'won'; after(.9, () => UI.won(result())) }
      else if (s.qi < lv.cups.length && !s.slots.some(x => x.c === lv.cups[s.qi])) { if (!lv.trays.some(t => E.canTap(lv, s, t.id))) { G.stuck = (G.stuck || 0) + dt; if (G.stuck > .5) { G.stuck = 0; G.phase = 'jam'; barista('oops'); sfx.jam(); UI.jam() } } else G.stuck = 0 }
    }
    G.idle += dt;
  }
  function result() {
    const T = G.tally; while (G.oi < G.lv.orders.length) { const c = G.lv.orders[G.oi++]; T.served++; T.hearts += 2; T.tips++; const who = E.pick(roster(), Math.random); T.who[who] = (T.who[who] || 0) + 1 } for (const q of G.seats) if (q && !q.done) { q.done = true; T.served++; T.hearts += hearts(q); T.tips++; T.who[q.who] = (T.who[q.who] || 0) + 1 }
    const r = T.hearts / G.lv.orders.length / 3; return { mode: G.mode, n: G.n, date: G.date, kind: G.lv.kind, ...T, total: G.lv.orders.length, ratio: r, stars: r >= .85 ? 3 : r >= .6 ? 2 : 1, used: G.used };
  }

  /* ---------- drawing ---------- */
  const rr = Sprites.rr, put = Sprites.put;
  function trayAt(c, r, x, y, a, s, dim = 0, lift = 5) { const st = S.eq.tray; if (lift > 6) put(g, Sprites.tray(c, r, st, 'shade'), x + 2, y + lift + 4, s, a, .8); put(g, Sprites.tray(c, r, st, 'side'), x, y + Math.min(lift, 5) * s, s, a); put(g, Sprites.tray(c, r, st, 'top'), x, y, s, a); if (dim > .02) { put(g, Sprites.tray(c, r, st, 'side', 1), x, y + Math.min(lift, 5) * s, s, a, dim); put(g, Sprites.tray(c, r, st, 'top', 1), x, y, s, a, dim) } }
  const wellXY = (k, w, x, y) => [x + ((w % 2) - .5) * P * SS, y + ((w >> 1) - (k.r - 1) / 2) * P * SS + 5];
  function text(s, x, y, z, fill, line = O, lw = 4, al = 'center') { g.font = `${z}px "Lilita One",sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (lw) { g.strokeStyle = line; g.lineWidth = lw; g.strokeText(s, x, y) } g.fillStyle = fill; g.fillText(s, x, y) }
  function badge(x, y, n, fill, ink = '#fff') { g.beginPath(); g.arc(x, y, 9.5, 0, 7); g.fillStyle = fill; g.fill(); g.strokeStyle = O; g.lineWidth = 2; g.stroke(); text(n, x, y + .8, 12, ink, O, 0) }
  function draw() {
    const th = COUNTERS[S.eq.counter] || COUNTERS.seaside, s = G.s, lv = G.lv, T = G.time; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(sc * dpr, 0, 0, sc * dpr, ox * sc * dpr, 0); g.lineCap = 'butt';
    // belt
    g.lineJoin = 'round'; g.save(); g.translate(0, 4); g.strokeStyle = 'rgba(42,18,48,.28)'; g.lineWidth = 36; g.stroke(beltPath); g.restore();
    g.strokeStyle = O; g.lineWidth = 35; g.stroke(beltPath); g.strokeStyle = th.trim; g.lineWidth = 31; g.stroke(beltPath); g.strokeStyle = th.belt; g.lineWidth = 24; g.stroke(beltPath);
    g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 24; g.setLineDash([3, 17]); g.lineDashOffset = (G.s.qi - G.lag) * GAP % 20; g.stroke(beltPath); g.setLineDash([]);
    const blocked = s.qi < lv.cups.length && !busy() && G.lag < .1 && !s.slots.some(x => x.c === lv.cups[s.qi]), st = S.eq.cup;
    const nvis = Math.min(lv.cups.length - s.qi, Math.ceil(L.len / GAP) + 1);
    if (nvis > 0) { g.beginPath(); g.ellipse(XR, L.r2 + 3, 11, 6, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill() }
    for (let i = nvis - 1; i >= 0; i--) { const d = (i + G.lag) * GAP; if (d > L.len) continue; const [x, y] = pathPos(d), c = lv.cups[s.qi + i], hop = i === 0 && blocked && !RM ? Math.abs(Math.sin(T * 5)) * 5 : 0; put(g, Sprites.cup(c, st), x, y + 7 - hop); if (G.bean[s.qi + i]) { g.beginPath(); g.ellipse(x + 6, y - 11 - hop, 4, 5, .5, 0, 7); g.fillStyle = '#ffcf33'; g.fill(); g.strokeStyle = O; g.lineWidth = 1.4; g.stroke(); g.beginPath(); g.moveTo(x + 5, y - 15 - hop); g.quadraticCurveTo(x + 8, y - 11 - hop, x + 6, y - 7 - hop); g.stroke() } }
    // machine with the cup counter
    const mx = 316, my = L.r1 - 25; rr(g, mx, my + 3, 78, 43, 9); g.fillStyle = 'rgba(42,18,48,.3)'; g.fill(); rr(g, mx, my, 78, 42, 9); g.fillStyle = th.acc; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(mx, my, 78, 6); g.fillStyle = 'rgba(42,18,48,.16)'; g.fillRect(mx, my + 34, 78, 10); g.restore(); rr(g, mx, my, 78, 42, 9); g.strokeStyle = O; g.lineWidth = 2.6; g.stroke();
    rr(g, mx - 3, my + 9, 10, 28, 3); g.fillStyle = '#2b2033'; g.fill(); g.strokeStyle = O; g.lineWidth = 2; g.stroke(); rr(g, mx + 14, my + 7, 56, 27, 6); g.fillStyle = '#2b2033'; g.fill(); g.stroke(); text(lv.cups.length - s.qi, mx + 42, my + 17, 16, '#ffe27a', O, 0); g.font = '700 9px "Baloo 2",sans-serif'; g.fillStyle = '#fff'; g.fillText('cups left', mx + 42, my + 28.5);
    // counter strip
    const shx = G.slotShake > 0 ? Math.sin(G.slotShake * 60) * 4 * G.slotShake / .35 : 0; g.save(); g.translate(shx, 0);
    rr(g, 6, L.st + 4, 388, L.sh, 14); g.fillStyle = 'rgba(42,18,48,.28)'; g.fill(); rr(g, 6, L.st, 388, L.sh, 14); g.fillStyle = th.top; g.fill(); g.strokeStyle = O; g.lineWidth = 2.8; g.stroke(); g.beginPath(); g.moveTo(20, L.st + 3.4); g.lineTo(380, L.st + 3.4); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.stroke();
    const sw = 384 / s.max; for (let i = 0; i < s.max; i++) { const [x] = slotXY(i), w = Math.min(54, sw - 8); rr(g, x - w / 2, L.st + 7, w, L.sh - 13, 9); g.fillStyle = dk(th.top, .16); g.fill(); rr(g, x - w / 2, L.st + 9.5, w, L.sh - 15.5, 9); g.fillStyle = dk(th.top, .07); g.fill(); if (i >= lv.slots) { rr(g, x - w / 2, L.st + 7, w, L.sh - 13, 9); g.strokeStyle = '#ffcf33'; g.lineWidth = 2.4; g.stroke() } }
    g.restore();
    // plate for the pile
    rr(g, 6, L.pt + 5, 388, L.ph, 20); g.fillStyle = 'rgba(42,18,48,.28)'; g.fill(); rr(g, 6, L.pt, 388, L.ph, 20); g.fillStyle = th.plate; g.fill(); g.strokeStyle = O; g.lineWidth = 2.8; g.stroke(); rr(g, 12, L.pt + 6, 376, L.ph - 12, 15); g.strokeStyle = th.mat; g.lineWidth = 3; g.stroke();
    // pile
    lv.stacks.forEach(k => { const left = k.ids.filter(i => s.on[i]).length; if (!left) return; const x = L.bx + k.x * L.bs, y = L.by + k.y * L.bs; rr(g, x - 25 * L.bs, y - 23 * L.bs, 50 * L.bs, 52 * L.bs, 9); g.fillStyle = th.acc; g.fill(); g.strokeStyle = O; g.lineWidth = 2.4; g.stroke() });
    for (let i = 0; i < lv.trays.length; i++) {
      if (!s.on[i]) continue; const t = lv.trays[i], v = G.vis[i]; let [x, y] = boardXY(t); if (v.shake > 0) x += Math.sin(v.shake * 55) * 4 * (v.shake / .35);
      const sz = L.bs * (v.spin > 0 ? 1 - Math.sin(v.spin / .4 * Math.PI) * .3 : 1), hid = t.mys && v.dim > .5;
      trayAt(hid ? -1 : t.c, t.r, x, y, t.a, sz, v.dim);
      if (t.ice > s.ships) { g.save(); g.translate(x, y); g.rotate(t.a); g.scale(L.bs, L.bs); rr(g, -TW / 2 - 3, -TH(t.r) / 2 - 3, TW + 6, TH(t.r) + 6, 10); g.fillStyle = 'rgba(190,236,255,.72)'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(-14, -18); g.lineTo(-4, -8); g.lineTo(-10, 2); g.moveTo(-4, -8); g.lineTo(8, -12); g.moveTo(14, 16); g.lineTo(5, 10); g.lineTo(8, 2); g.stroke(); g.restore(); badge(x, y, t.ice - s.ships, '#2f86f6') }
      if (v.flash > 0) { g.save(); g.translate(x, y); g.rotate(t.a); g.scale(L.bs, L.bs); rr(g, -TW / 2, -TH(t.r) / 2, TW, TH(t.r), 8); g.fillStyle = `rgba(255,255,255,${v.flash * 1.1})`; g.fill(); g.restore() }
      if (i === G.kb) { g.save(); g.translate(x, y); g.rotate(t.a); rr(g, -TW / 2 - 4, -TH(t.r) / 2 - 4, TW + 8, TH(t.r) + 8, 11); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#2f86f6'; g.lineWidth = 3; g.stroke(); g.restore() }
    }
    lv.trays.forEach(t => { if (t.link > t.id && s.on[t.id] && s.on[t.link]) { const [x, y] = boardXY(t), [u, w] = boardXY(lv.trays[t.link]), a = Math.max(G.vis[t.id].dim, G.vis[t.link].dim); g.globalAlpha = 1 - a * .45; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(u, w); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); g.setLineDash([4, 6]); g.strokeStyle = '#e5332f'; g.stroke(); g.setLineDash([]); const X = (x + u) / 2, Y = (y + w) / 2; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + d * 9, Y - 12, X + d * 13, Y); g.quadraticCurveTo(X + d * 9, Y + 9, X, Y); g.fillStyle = '#e5332f'; g.fill(); g.strokeStyle = O; g.lineWidth = 2; g.stroke() } g.beginPath(); g.arc(X, Y, 4, 0, 7); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.globalAlpha = 1 } });
    lv.stacks.forEach(k => { const left = k.ids.filter(i => s.on[i]).length; if (left > 1) badge(L.bx + (k.x + 19) * L.bs, L.by + (k.y - 24) * L.bs, left, '#3b2433') });
    // trays on the counter
    for (const k of s.slots) {
      const [x, y0] = slotXY(k.at); let y = y0; if (k.st === 'fly') continue; if (k.bump > 0) y += Math.sin(k.bump / .16 * Math.PI) * 3; const pk = k.st === 'pack' ? clamp(k.t / .24, 0, 1) : 0;
      trayAt(k.c, k.r, x, y, 0, SS); for (let w = 0; w < k.got; w++) { const [a, b] = wellXY(k, w, x, y); put(g, Sprites.cup(k.c, st), a, b, SS) }
      if (pk) put(g, Sprites.box(k.c), x, y - (1 - pk) * 26, .9 + (1 - pk) * .35, 0, pk);
    }
    for (const k of s.slots) if (k.st === 'fly') { const [x1, y1] = slotXY(k.at), t = clamp(k.t / .32, 0, 1), e = ease(t), up = Math.sin(t * Math.PI); trayAt(k.c, k.r, lerp(k.x, x1, e), lerp(k.y, y1, e) - up * 16, k.a * (1 - e), lerp(L.bs, SS, e) * (1 + up * .12), 0, 5 + up * 16) }
    for (const f of G.fly) { const t = clamp(f.t / f.d, 0, 1), [x1, y1] = wellXY(f.k, f.well, ...slotXY(f.k.at)), e = t; put(g, Sprites.cup(f.c, st), lerp(XR, x1, e), lerp(L.r2 + 7, y1, e) - Math.sin(t * Math.PI) * 30, lerp(1, SS, t) * (1 + Math.sin(t * Math.PI) * .15), Math.sin(t * Math.PI) * -.3) }
    G.shelf.forEach((c, i) => { if (i < 9) put(g, Sprites.box(c), 106 + (i % 3) * 13, L.cy - 7 - (i / 3 | 0) * 14, .46) });
    for (const b of G.boxes) { const t = clamp(b.t / b.d, 0, 1), e = ease(t); put(g, Sprites.box(b.c), lerp(b.x0, b.x1, e), lerp(b.y0, b.y1, e) - Math.sin(t * Math.PI) * 40, lerp(.9, .62, t), Math.sin(t * Math.PI) * .25) }
    // pointer for hints and the tutorial
    if (G.hintId >= 0 && s.on[G.hintId] && G.phase === 'play') { const t = lv.trays[G.hintId], [x, y] = boardXY(t), b = RM ? 0 : Math.sin(T * 7) * 5; g.save(); g.translate(x, y); g.rotate(t.a); rr(g, -TW / 2 - 4, -TH(t.r) / 2 - 4, TW + 8, TH(t.r) + 8, 11); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#ffe27a'; g.lineWidth = 4; g.stroke(); g.restore(); g.save(); g.translate(x, y - 24 + b); g.beginPath(); g.moveTo(0, 18); g.lineTo(15, 0); g.lineTo(6.5, 0); g.lineTo(6.5, -17); g.lineTo(-6.5, -17); g.lineTo(-6.5, 0); g.lineTo(-15, 0); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = O; g.lineWidth = 5.5; g.stroke(); g.fillStyle = '#ffe27a'; g.fill(); g.restore() }
    for (const p of G.fx) { g.save(); g.globalAlpha = clamp((1 - p.t / p.d) * 2, 0, 1); g.translate(p.x, p.y); g.rotate(p.r); g.scale(p.s, p.s); g.fillStyle = p.c; if (p.k === 'confetti' || p.k === 'fireworks') g.fillRect(-4, -2.5, 8, 5); else if (p.k === 'bubbles') { g.beginPath(); g.arc(0, 0, 5.5, 0, 7); g.strokeStyle = '#fff'; g.lineWidth = 2; g.globalAlpha *= .8; g.fill(); g.stroke() } else if (p.k === 'petals') { g.beginPath(); g.ellipse(0, 0, 6, 3.4, 0, 0, 7); g.fill() } else if (p.k === 'ice') { g.beginPath(); g.moveTo(-5, 3); g.lineTo(0, -6); g.lineTo(5, 4); g.closePath(); g.fill() } else { g.scale(1.3, 1.3); g.fill(Sprites.path[p.k === 'hearts' ? 'heart' : p.k === 'beans' ? 'bean' : 'star']); g.strokeStyle = O; g.lineWidth = .8; g.stroke(Sprites.path[p.k === 'hearts' ? 'heart' : p.k === 'beans' ? 'bean' : 'star']) } g.restore() }
    for (const t of G.txt) { g.globalAlpha = clamp((1 - t.t / t.d) * 2.5, 0, 1); const z = t.z * (t.t < .15 ? back(t.t / .15) : 1); text(t.s, t.x, t.y, Math.max(1, z), t.c); g.globalAlpha = 1 }
  }
  function loop(now) { if (!G) return; const dt = Math.min(.05, (now - last) / 1000); last = now; if (!$('.ov.on') || G.phase !== 'play') step(dt); if (!G) return; draw(); raf = requestAnimationFrame(loop) }
  let rt = 0; addEventListener('resize', () => { measure(); clearTimeout(rt); if (G) { drawScene(); draw() } UI.onResize && UI.onResize() });
  return { start, stop, tap, use, measure, drawScene, barista, keep, get G() { return G }, size: () => ({ W, H, ox, sc }), L, redo: () => { const { mode, n, date } = G; start(mode, n, date) }, resume: () => { G.phase = 'play'; barista('smile') }, _step: (t, d = 1 / 60) => { for (let i = 0; i < t / d && G; i++) step(d); if (G) draw() }, draw, pickAt, say, after };
})();
