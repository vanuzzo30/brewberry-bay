/* Brewberry Bay: puzzle rules and level maker. Pure logic, no page access, so it also runs in node for testing.
   Rules: cups ride a belt in a fixed order. Uncovered trays can be moved to a counter spot. The front cup hops into the
   oldest matching tray with room. Full trays ship and free their spot. Stuck = front cup has no tray and nothing can move. */
(function (root) {
  const P = 19, TW = 42, BW = 360, BH = 270, SLOTS = 5;
  const GENV = 1;
  const TH = r => P * r + 5;
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 };
  const shuf = (a, R) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a };
  const pick = (a, R) => a[R() * a.length | 0];
  const D = Math.PI / 180;

  /* ---------- geometry ---------- */
  function corners(t, sh) {
    const w = TW / 2 - sh, h = TH(t.r) / 2 - sh, c = Math.cos(t.a), s = Math.sin(t.a);
    return [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => [t.x + x * c - y * s, t.y + x * s + y * c]);
  }
  function overlap(a, b, sh = 3) {
    const dx = a.x - b.x, dy = a.y - b.y; if (dx * dx + dy * dy > 9500) return false;
    const A = corners(a, sh), B = corners(b, sh);
    for (const t of [a, b]) for (const ang of [t.a, t.a + Math.PI / 2]) {
      const ux = Math.cos(ang), uy = Math.sin(ang);
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (const p of A) { const d = p[0] * ux + p[1] * uy; if (d < a0) a0 = d; if (d > a1) a1 = d }
      for (const p of B) { const d = p[0] * ux + p[1] * uy; if (d < b0) b0 = d; if (d > b1) b1 = d }
      if (a1 <= b0 || b1 <= a0) return false;
    }
    return true;
  }
  const inBounds = t => corners(t, 0).every(([x, y]) => x >= 0 && x <= BW && y >= 0 && y <= BH);

  /* ---------- layouts: each returns trays bottom to top ---------- */
  const T = (x, y, a, r) => ({ x, y, a: a * D, r });
  const CX = BW / 2, CY = BH / 2;
  const MASKS = {
    heart: ['.##.##.', '#######', '#######', '.#####.', '..###..'],
    cup: ['#####..', '#######', '#####.#', '#######', '.###...'],
    star: ['...#...', '#######', '.#####.', '.##.##.', '#.....#'],
    fish: ['..###..#', '.######.', '########', '.######.', '..###..#'],
    bone: ['##...##', '#######', '.#####.', '#######', '##...##'],
    smile: ['.#####.', '#.###.#', '#######', '#.###.#', '.#...#.'],
    bow: ['##...##', '###.###', '.#####.', '###.###', '##...##'],
    crown: ['#..#..#', '##.#.##', '#######', '#######', '#######'],
  };
  const grid = (cols, rows, r, dx, dy, ox = 0, oy = 0) => {
    const o = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) o.push(T(CX + (i - (cols - 1) / 2) * dx + ox, CY + (j - (rows - 1) / 2) * dy + oy, 0, r)); return o;
  };
  const LAY = {
    bricks(R) {
      const r = 2 + (R() * 3 | 0), h = TH(r) + 2, maxRows = Math.floor(BH / h), cols = 3 + (R() * 6 | 0), rows = Math.max(1, maxRows - (R() * 2 | 0)), layers = 1 + (R() * 3 | 0);
      let o = []; for (let l = 0; l < layers; l++) { const c = cols - l, q = Math.max(1, rows - (rows > 1 ? l : 0)); if (c < 1) break; o = o.concat(grid(c, q, r, 44, h)) }
      return o;
    },
    columns(R) {
      const nc = 2 + (R() * 4 | 0), r = 2 + (R() * 3 | 0), h = TH(r), step = h * (.62 + R() * .3), per = Math.max(2, Math.floor((BH - h) / step) + 1), gap = Math.min(86, 318 / (nc - 1 || 1)), o = [], dbl = R() < .5;
      if (dbl) for (let c = 0; c < nc; c++) for (let j = 0; j < per - 1; j++) o.push(T(CX + (c - (nc - 1) / 2) * gap + (j % 2 ? 13 : -13), CY + (j - (per - 2) / 2) * step, 0, r));
      for (let c = 0; c < nc; c++) for (let j = 0; j < per; j++) { const jj = c % 2 ? per - 1 - j : j; o.push(T(CX + (c - (nc - 1) / 2) * gap, CY + (jj - (per - 1) / 2) * step, 0, r)) }
      return o;
    },
    cross(R) {
      const r = 2 + (R() * 2 | 0), o = grid(3 + (R() * 4 | 0), 3, 2, 45, 46), n = 2 + (R() * 2 | 0);
      for (const s of [-1, 1]) for (let k = -n; k <= n; k++) { if (s === 1 && k === 0) continue; o.push(T(CX + k * 42, CY + s * k * 31, s * 50, r)) }
      return o;
    },
    pinwheel(R) {
      const r = 2 + (R() * 2 | 0), o = [], n1 = 8 + (R() * 5 | 0), n2 = 5 + (R() * 3 | 0), tw = pick([0, 20, 35, 90], R);
      for (let i = 0; i < n1; i++) { const t = i / n1 * 360; o.push(T(CX + Math.cos(t * D) * 112, CY + Math.sin(t * D) * 94, t + 90 + tw, r)) }
      for (let i = 0; i < n2; i++) { const t = i / n2 * 360 + 18; o.push(T(CX + Math.cos(t * D) * 54, CY + Math.sin(t * D) * 48, t + 90 + tw, r)) }
      if (R() < .6) o.push(T(CX, CY, 45, 2));
      return o;
    },
    spiral(R) {
      const n = 14 + (R() * 16 | 0), r = 2 + (R() * 2 | 0), o = [], dir = R() < .5 ? 1 : -1;
      for (let i = 0; i < n; i++) { const u = i / n, t = dir * (u * 800 + 40), q = 1 - u * .86; o.push(T(CX + Math.cos(t * D) * 142 * q, CY + Math.sin(t * D) * 98 * q, t + 90, r)) }
      return o;
    },
    mask(R) {
      const m = MASKS[pick(Object.keys(MASKS), R)], o = [], W = m[0].length, second = R() < .65;
      m.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') o.push(T(CX + (i - (W - 1) / 2) * 44, CY + (j - (m.length - 1) / 2) * 45, 0, 2)) }));
      if (second) for (let j = 0; j < m.length - 1; j++) for (let i = 0; i < W - 1; i++) if (m[j][i] === '#' && m[j][i + 1] === '#' && m[j + 1][i] === '#' && m[j + 1][i + 1] === '#' && (i + j) % 2 === 0) o.push(T(CX + (i + .5 - (W - 1) / 2) * 44, CY + (j + .5 - (m.length - 1) / 2) * 45, 0, 2));
      return o;
    },
    diamond(R) {
      const o = grid(4 + (R() * 4 | 0), 4, 3, 45, 66).concat(R() < .6 ? grid(3, 2, 3, 62, 66).map(t => ({ ...t, a: 90 * D })) : []);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (Math.abs(i) + Math.abs(j) < 2) o.push(T(CX + i * 62, CY + j * 62, 45, 2));
      return o;
    },
    pile(R) {
      const n = 8 + (R() * 30 | 0), o = [], st = pick([15, 30, 45], R);
      for (let i = 0, g = 0; i < n && g < 900; g++) { const t = T(40 + R() * (BW - 80), 40 + R() * (BH - 80), Math.round(R() * 180 / st) * st, 2 + (R() * 3 | 0)); if (!inBounds(t) || o.some(u => Math.hypot(u.x - t.x, u.y - t.y) < 34)) continue; o.push(t); i++ }
      return o;
    },
    fans(R) {
      const o = [], r = 3 + (R() * 2 | 0), n = 4 + (R() * 3 | 0);
      for (const s of [-1, 1]) for (let ring = 0; ring < 2; ring++) for (let i = 0; i < n - ring; i++) { const t = -90 + s * (-8 + i * (96 / (n - ring - 1))); o.push(T(CX + s * 12 + s * -0 + Math.cos(t * D) * (150 - ring * 66), BH - 30 + Math.sin(t * D) * (176 - ring * 66), t + 90, ring ? 2 : r)) }
      return o.map(t => ({ ...t, y: Math.min(t.y, BH - 32) }));
    },
    weave(R) {
      const o = [], cols = 4 + (R() * 2 | 0), rows = 3 + (R() * 2 | 0), g = 65;
      for (let l = 0; l < 2; l++) for (let j = 0; j < rows - l; j++) for (let i = 0; i < cols - l; i++) o.push(T(CX + (i - (cols - 1 - l) / 2) * g, CY + (j - (rows - 1 - l) / 2) * (rows > 3 ? 64 : g), (i + j + l) % 2 ? 90 : 0, 3));
      return o;
    },
    frames(R) {
      const o = [], r = 2;
      const fr = (c, q) => { for (let j = 0; j < q; j++) for (let i = 0; i < c; i++) if (!i || !j || i === c - 1 || j === q - 1) o.push(T(CX + (i - (c - 1) / 2) * 44, CY + (j - (q - 1) / 2) * 45, 0, r)) };
      const c = 6 + (R() * 3 | 0); fr(c, 5); if (R() < .8) fr(c - 1, 4); fr(c - 3, 2); if (R() < .6) o.push(T(CX, CY, 90, 4)); return o;
    },
    steps(R) {
      const o = [], r = 2 + (R() * 2 | 0), n = 3 + (R() * 3 | 0), h = TH(r), s = R() < .5 ? 1 : -1;
      for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++) o.push(T(CX + s * ((k - (n - 1) / 2) * 62 + (j - 1) * 24), CY + (j - 1) * h * .8 + (k % 2 ? 12 : -12), s * 12, r));
      for (let k = 0; k < n - 1; k++) o.push(T(CX + s * (k - (n - 2) / 2) * 62, CY, 90, 3));
      return o;
    },
  };
  const EASY = ['bricks', 'columns', 'mask', 'pile', 'cross'];

  /* ---------- rules, shared by the level maker and the test player ---------- */
  function newState(lv) {
    return { on: lv.trays.map(() => true), cov: lv.trays.map(t => t.over.length), slots: [], max: lv.slots, qi: 0, ships: 0, left: lv.trays.length };
  }
  const cloneState = s => ({ on: [...s.on], cov: [...s.cov], slots: s.slots.map(x => ({ id: x.id, c: x.c, need: x.need })), max: s.max, qi: s.qi, ships: s.ships, left: s.left });
  const iced = (lv, s, id) => (lv.trays[id].ice || 0) > s.ships;
  function canTap(lv, s, id) {
    if (!s.on[id] || s.cov[id] > 0 || iced(lv, s, id)) return false;
    const m = lv.trays[id].link, room = s.max - s.slots.length;
    if (m != null && s.on[m]) return room >= 2 && s.cov[m] === 0 && !iced(lv, s, m);
    return room >= 1;
  }
  function lift(lv, s, id) { s.on[id] = false; s.left--; for (const u of lv.under[id]) s.cov[u]-- }
  function tapSim(lv, s, id) {
    const m = lv.trays[id].link, ids = m != null && s.on[m] ? [id, m] : [id];
    for (const i of ids) { lift(lv, s, i); s.slots.push({ id: i, c: lv.trays[i].c, need: lv.trays[i].r * 2 }) }
    return ids;
  }
  function flow(lv, s, out) {
    while (s.qi < lv.cups.length) {
      const c = lv.cups[s.qi], k = s.slots.findIndex(x => x.c === c); if (k < 0) break;
      s.qi++; if (--s.slots[k].need === 0) { const d = s.slots.splice(k, 1)[0]; s.ships++; if (out) out.push(d.c) }
    }
  }
  function firstNeed(lv, s, c, look) {
    let skip = 0; for (const x of s.slots) if (x.c === c) skip += x.need;
    for (let i = s.qi, e = Math.min(lv.cups.length, s.qi + look); i < e; i++) if (lv.cups[i] === c && skip-- <= 0) return i - s.qi;
    return look + 14;
  }
  /* A casual player: wants trays the belt needs soon, likes uncovering things, sometimes misjudges. */
  function botRun(lv, R, noise = 6, from) {
    const s = from ? cloneState(from) : newState(lv), look = 30; flow(lv, s);
    for (; ;) {
      if (s.qi >= lv.cups.length) return true;
      const need = lv.cups[s.qi]; let best = -1, bv = -1e9;
      const seen = {};
      for (let id = 0; id < lv.trays.length; id++) {
        if (!canTap(lv, s, id)) continue;
        const t = lv.trays[id], f = seen[t.c] ?? (seen[t.c] = firstNeed(lv, s, t.c, look));
        let v = -f + (R() - .5) * noise * 2; if (t.c === need) v += 30;
        for (const u of lv.under[id]) { v += .6; if (s.cov[u] === 1 && !lv.trays[u].mys && lv.trays[u].c === need) v += 9 }
        if (t.link != null && s.on[t.link]) v -= 5;
        if (v > bv) { bv = v; best = id }
      }
      if (best < 0) return false;
      tapSim(lv, s, best); flow(lv, s);
    }
  }
  function winRate(lv, seed, runs) { const R = mulberry(seed); let w = 0; for (let i = 0; i < runs; i++) if (botRun(lv, R)) w++; return w / runs }
  function checkSolution(lv) {
    const s = newState(lv), ord = []; flow(lv, s, ord);
    for (const id of lv.sol) { if (!s.on[id]) continue; if (!canTap(lv, s, id)) return { ok: false, at: id, ships: s.ships }; tapSim(lv, s, id); flow(lv, s, ord) }
    return { ok: s.qi === lv.cups.length && s.left === 0 && s.slots.length === 0, ord };
  }

  /* Play a made-up perfect shift with K spots and write down the cups it used: that is the belt, so a solution always exists. */
  function writeBelt(lv, R, K, run) {
    const s = newState(lv); s.max = K; const cups = [], sol = [], orders = [], n = lv.trays.length;
    let want = K;
    for (let guard = 0; guard < 4000 && (s.left || s.slots.length); guard++) {
      while (s.slots.length < want) {
        const c = []; for (let i = 0; i < n; i++) if (canTap(lv, s, i)) c.push(i);
        if (!c.length) break;
        const fresh = c.filter(i => !s.slots.some(x => x.c === lv.trays[i].c)), from = fresh.length && R() < .9 ? fresh : c;
        sol.push(...tapSim(lv, s, pick(from, R)));
      }
      if (!s.slots.length) return null;
      const cols = [...new Set(s.slots.map(x => x.c))], c = pick(cols, R);
      let k = 1 + (R() * run | 0);
      while (k-- > 0) {
        const i = s.slots.findIndex(x => x.c === c); if (i < 0) break; cups.push(c);
        if (--s.slots[i].need === 0) { s.slots.splice(i, 1); s.ships++; orders.push(c); want = R() < .75 ? K : Math.max(1, K - 1); break }
      }
    }
    if (s.left || s.slots.length) return null;
    lv.cups = cups; lv.sol = sol; lv.orders = orders; return lv;
  }

  /* ---------- what each day asks for ---------- */
  const DRINK_DAY = [1, 1, 1, 2, 4, 7, 11, 16];
  const MECH = { mys: 6, stack: 9, ice: 13, link: 18 };
  function plan(n, mode) {
    if (mode === 'daily') return { kind: 'daily', trays: 27, K: 4, run: 4, colors: 6, pool: 8, target: .6, mys: 4, stack: 1, ice: 2, link: 1 };
    if (mode === 'chill') return { kind: 'chill', trays: 14 + n * 7 % 13, K: 3, run: 5, colors: 4 + n % 3, pool: 8, target: .95, mys: n % 3 ? 0 : 3, stack: n % 2, ice: 0, link: 0, slots: 6 };
    const kind = n % 10 === 0 ? 'critic' : n % 5 === 0 ? 'rush' : 'day', hard = kind !== 'day';
    const pool = DRINK_DAY.filter(d => d <= n).length, late = Math.min(1, n / 40);
    let K = n <= 2 ? 2 : n <= 8 ? 3 : n <= 16 ? 3 + n % 2 : 4; if (hard) K = Math.min(5, K + 1);
    return {
      kind, pool, K, run: n <= 3 ? 5 : n <= 12 ? 4 : 3,
      trays: Math.round(6 + 33 * (1 - Math.exp(-(n - 1) / 17)) + (hard ? 3 : 0) + (n > 6 ? (n * 5 % 7) - 3 : 0)),
      colors: Math.min(pool, 3 + Math.floor(n / 4) + (hard ? 1 : 0), 5 + Math.floor(n / 12)),
      target: n <= 3 ? 1 : n <= 8 ? (hard ? .8 : .95) : kind === 'critic' ? .36 - late * .08 : kind === 'rush' ? .46 - late * .08 : .84 - late * .2 - (n % 4 === 3 ? .08 : 0),
      mys: n >= MECH.mys && (n === MECH.mys || n % 3 === 0 || hard) ? 2 + Math.min(6, n / 8 | 0) : 0,
      stack: n >= MECH.stack && (n === MECH.stack || n % 4 === 1) ? 1 + (n > 20 ? 1 : 0) : 0,
      ice: n >= MECH.ice && (n === MECH.ice || n % 4 === 3 || kind === 'critic') ? 1 + Math.min(3, n / 14 | 0) : 0,
      link: n >= MECH.link && (n === MECH.link || n % 5 === 2 || kind === 'critic') ? 1 + (n > 30 ? 1 : 0) : 0,
    };
  }

  function candidate(pl, R, n, mode) {
    // pick the layout whose size is closest to what the day wants
    let best = null, bd = 1e9; const names = n <= 4 && mode === 'main' ? EASY : Object.keys(LAY), want = pl.trays - pl.stack * 3;
    for (let k = 0; k < 14; k++) { const name = pick(names, R), o = LAY[name](R).filter(inBounds), d = Math.abs(o.length - want) + R() * 2; if (o.length >= 4 && d < bd) { bd = d; best = { name, o } } }
    const trays = best.o.map((t, id) => ({ id, x: Math.round(t.x * 10) / 10, y: Math.round(t.y * 10) / 10, a: t.a, r: t.r, over: [] }));
    const stacks = [];
    for (const [x, y] of shuf([[28, 236], [332, 236], [28, 36], [332, 36]], R)) {
      if (stacks.length >= pl.stack) break;
      const t0 = { x, y, a: 0, r: 2 }; if (trays.some(t => overlap(t, t0, -3))) continue;
      const cnt = 3 + (R() * 3 | 0), ids = []; for (let i = 0; i < cnt; i++) { const id = trays.length; trays.push({ id, x, y, a: 0, r: 2, over: [], stk: stacks.length }); ids.push(id) }
      stacks.push({ x, y, ids });
    }
    for (let i = 0; i < trays.length; i++) for (let j = i + 1; j < trays.length; j++) if (trays[i].stk != null && trays[i].stk === trays[j].stk ? j === i + 1 : overlap(trays[i], trays[j])) trays[i].over.push(j);
    const under = trays.map(() => []); trays.forEach(t => t.over.forEach(j => under[j].push(t.id)));
    // flavours, dealt evenly
    const pool = shuf([...Array(pl.pool).keys()], R).slice(0, Math.max(2, Math.min(pl.colors, Math.ceil(trays.length / 2))));
    if (mode === 'main') { const nu = DRINK_DAY.indexOf(n); if (n > 1 && nu >= 0 && !pool.includes(nu)) pool[0] = nu }
    let deal = []; while (deal.length < trays.length) deal = deal.concat(shuf(pool, R)); deal = shuf(deal.slice(0, trays.length), R);
    trays.forEach((t, i) => t.c = deal[i]);
    const cov = shuf(trays.filter(t => t.over.length && t.stk == null), R); cov.slice(0, Math.min(pl.mys, cov.length * .5 | 0)).forEach(t => t.mys = 1);
    const plain = () => shuf(trays.filter(t => t.stk == null && !t.ice && t.link == null), R);
    plain().slice(0, pl.ice).forEach((t, i) => t.ice = 2 + (R() * Math.min(4, trays.length / 6) | 0) + i);
    for (let k = 0; k < pl.link; k++) {
      const a = plain(); let done = false;
      for (const t of a) { const m = a.find(u => u !== t && u.c !== t.c && Math.hypot(u.x - t.x, u.y - t.y) < 74 && !t.over.includes(u.id) && !u.over.includes(t.id)); if (m) { t.link = m.id; m.link = t.id; done = true; break } }
      if (!done) break;
    }
    return { trays, under, stacks, name: best.name, slots: pl.slots || SLOTS };
  }

  const memo = new Map();
  function makeLevel(n, mode = 'main', date = '') {
    const key = mode + ':' + (mode === 'daily' ? date : n); if (memo.has(key)) return memo.get(key);
    const pl = plan(n, mode), R = mulberry(hash('brewberry-' + GENV + '-' + key));
    let best = null, bd = 9;
    for (let t = 0, good = 0; t < 120 && good < (mode === 'chill' ? 4 : 14); t++) {
      const q = t > 60 ? { ...pl, link: 0, ice: 0 } : pl;
      const c = candidate(q, R, n, mode), lv = writeBelt(c, R, pl.K, pl.run); if (!lv) continue;
      if (!checkSolution(lv).ok) continue;
      good++;
      const w = winRate(lv, hash(key + t), 24), d = Math.abs(w - pl.target) + (w < .08 ? .3 : 0);
      if (d < bd) { bd = d; best = lv; best.win = w } if (bd < .03) break;
    }
    const lv = best; lv.n = n; lv.mode = mode; lv.date = date; lv.kind = pl.kind; lv.key = key;
    const beans = new Set(), nb = mode === 'chill' ? 2 : pl.kind === 'day' ? 3 : 5; while (beans.size < Math.min(nb, lv.cups.length)) beans.add(4 + (R() * (lv.cups.length - 4) | 0)); lv.beans = [...beans];
    memo.set(key, lv); if (memo.size > 12) memo.delete(memo.keys().next().value);
    return lv;
  }

  /* ---------- helpers for the power-ups ---------- */
  /* Express lane: move the cups that finish every tray already on the counter to the front of the belt. */
  function expressLane(cups, qi, slots) {
    const need = {}; slots.forEach(s => need[s.c] = (need[s.c] || 0) + s.need);
    const front = [], rest = []; for (let i = qi; i < cups.length; i++) { const c = cups[i]; if (need[c] > 0) { need[c]--; front.push(c) } else rest.push(c) }
    return cups.slice(0, qi).concat(front, rest);
  }
  /* Remix: trade colours between same-size trays so the ones you can reach are the ones the belt wants next. */
  function remix(lv, s) {
    const out = lv.trays.map(t => t.c), open = [], order = [], skip = {};
    s.slots.forEach(x => skip[x.c] = (skip[x.c] || 0) + x.need);
    for (let i = s.qi; i < lv.cups.length; i++) { const c = lv.cups[i]; if (skip[c] > 0) { skip[c]--; continue } if (!order.includes(c)) order.push(c) }
    for (const t of lv.trays) if (s.on[t.id] && s.cov[t.id] === 0 && !iced(lv, s, t.id)) open.push(t);
    const used = new Set(); let moved = 0;
    for (const c of order) {
      const have = open.find(t => !used.has(t.id) && out[t.id] === c); if (have) { used.add(have.id); continue }
      const src = lv.trays.find(u => s.on[u.id] && !used.has(u.id) && out[u.id] === c && open.some(t => !used.has(t.id) && t.r === u.r)); if (!src) continue;
      const dst = open.find(t => !used.has(t.id) && t.r === src.r); out[src.id] = out[dst.id]; out[dst.id] = c; used.add(dst.id); moved++;
    }
    return { colors: out, moved };
  }

  /* Hint: try every open tray, let the casual player finish the day from there a few times, suggest the best first move. */
  function hint(lv, s0) {
    const s = cloneState(s0), done = s.slots.filter(x => x.need <= 0).length; s.slots = s.slots.filter(x => x.need > 0); s.ships += done; flow(lv, s);
    let best = -1, bv = -1;
    for (let id = 0; id < lv.trays.length; id++) {
      if (!canTap(lv, s, id)) continue;
      const a = cloneState(s); tapSim(lv, a, id); flow(lv, a);
      const R = mulberry(id * 97 + s.qi), f = firstNeed(lv, s, lv.trays[id].c, 40); let w = 0; for (let i = 0; i < 16; i++) if (botRun(lv, R, 4, a)) w++;
      const v = w - f * .02; if (v > bv) { bv = v; best = id }
    }
    return best;
  }

  root.Engine = { hint, cloneState, P, TW, TH, BW, BH, SLOTS, GENV, mulberry, hash, shuf, pick, corners, overlap, newState, canTap, iced, lift, flow, tapSim, botRun, winRate, checkSolution, plan, makeLevel, expressLane, remix, DRINK_DAY, MECH, LAY };
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.Engine;
