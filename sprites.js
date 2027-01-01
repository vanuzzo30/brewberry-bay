/* Brewberry Bay: cup, tray and box sprites, drawn once per size and colour and then stamped. */
const Sprites = (() => {
  const { P, TW, TH } = Engine, O = Art.O, { dk, lt, DRINKS, SYM } = Art;
  const path = {}; for (const k in SYM) path[k] = new Path2D(SYM[k]);
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() };
  const ell = (g, x, y, a, b) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7) };
  const sym = (g, c, x, y, s, fill, line) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = fill; g.fill(path[DRINKS[c].s]); if (line) { g.strokeStyle = line; g.lineWidth = .9; g.stroke(path[DRINKS[c].s]) } g.restore() };
  const fs = (g, f, w = 1.5) => { if (f) { g.fillStyle = f; g.fill() } g.strokeStyle = O; g.lineWidth = w; g.stroke() };
  /* cup: origin is the middle of its base, about 19 wide and 22 tall */
  function cup(g, c, st) {
    const col = DRINKS[c].c; g.lineJoin = g.lineCap = 'round';
    const body = (tw, bw, h, fill = col) => { g.beginPath(); g.moveTo(-tw, -h); g.lineTo(-bw, -1); g.quadraticCurveTo(0, 3, bw, -1); g.lineTo(tw, -h); g.closePath(); fs(g, fill); g.save(); g.clip(); g.fillStyle = 'rgba(42,18,48,.2)'; g.fillRect(tw * .36, -h, tw, h + 4); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-tw * .78, -h, 2.1, h + 4); g.restore() };
    const rim = (w, y, foam = '#f3d6b0', lip = '#fff') => { ell(g, 0, y, w, 4); fs(g, lip); ell(g, 0, y, w - 2.3, 2.5); g.fillStyle = foam; g.fill() };
    const art = y => { g.save(); g.translate(0, y); g.scale(.42, .26); g.fillStyle = '#fff'; g.fill(path.heart); g.restore() };
    switch (st) {
      case 'mug': g.beginPath(); g.ellipse(9, -9, 4.6, 5, 0, 0, 7); g.lineWidth = 4.6; g.strokeStyle = O; g.stroke(); g.lineWidth = 2; g.strokeStyle = col; g.stroke(); body(8.2, 7.4, 16); sym(g, c, -.6, -7, .92, '#fff'); rim(8.9, -16); art(-16); break;
      case 'glass': body(7.4, 5.8, 20, '#fff'); g.save(); g.beginPath(); g.moveTo(-6.4, -15); g.lineTo(-5, -2); g.quadraticCurveTo(0, 1.4, 5, -2); g.lineTo(6.4, -15); g.closePath(); g.fillStyle = col; g.fill(); g.fillStyle = lt(col, .55); g.fillRect(-6.3, -15, 12.6, 4); g.restore(); sym(g, c, 0, -5.6, .78, '#fff'); g.beginPath(); g.moveTo(2, -19); g.lineTo(5.4, -28); g.lineWidth = 3.4; g.strokeStyle = O; g.stroke(); g.lineWidth = 1.7; g.strokeStyle = '#ff6b6b'; g.stroke(); rim(8, -20, '#fff'); break;
      case 'boba': body(8.4, 6.2, 17); for (const [x, y] of [[-3.6, -2], [0, -1], [3.6, -2], [-2, -4.6], [2, -4.6]]) { ell(g, x, y, 1.6, 1.6); g.fillStyle = '#3b2433'; g.fill() } sym(g, c, 0, -10.4, .78, '#fff'); g.beginPath(); g.moveTo(1, -18); g.lineTo(3.4, -29); g.lineWidth = 4.4; g.strokeStyle = O; g.stroke(); g.lineWidth = 2.4; g.strokeStyle = '#ffbf1f'; g.stroke(); g.beginPath(); g.ellipse(0, -17, 9, 6.4, 0, Math.PI, 0); g.closePath(); fs(g, 'rgba(255,255,255,.75)'); break;
      case 'swirl': body(8.6, 6, 16); sym(g, c, -.5, -7, .92, '#fff'); g.beginPath(); g.moveTo(-9, -16); g.quadraticCurveTo(-11, -21, -5.6, -21.6); g.quadraticCurveTo(-6, -25.4, -1, -25.6); g.quadraticCurveTo(0, -29, 2.4, -29.4); g.quadraticCurveTo(2, -26, 4.4, -24.4); g.quadraticCurveTo(7, -22.4, 5.4, -20.8); g.quadraticCurveTo(11, -20, 9, -16); g.quadraticCurveTo(0, -13, -9, -16); g.closePath(); fs(g, '#fffaf2'); ell(g, -2, -24.5, 1.9, 1.9); fs(g, '#e5332f', 1.1); break;
      case 'kitty': g.beginPath(); g.moveTo(-8.6, -15); g.lineTo(-8, -24); g.lineTo(-2.6, -18.6); g.moveTo(8.6, -15); g.lineTo(8, -24); g.lineTo(2.6, -18.6); fs(g, col); body(8.9, 7, 16); rim(9.4, -16); art(-16); g.fillStyle = O; for (const s of [-1, 1]) { ell(g, s * 3.6, -8, 1.25, 1.7); g.fillStyle = O; g.fill() } sym(g, c, 0, -4, .5, '#fff'); break;
      case 'potion': g.beginPath(); g.moveTo(-3.2, -21); g.lineTo(-3.2, -15.4); g.bezierCurveTo(-11, -13, -11, 1, 0, 1); g.bezierCurveTo(11, 1, 11, -13, 3.2, -15.4); g.lineTo(3.2, -21); g.closePath(); fs(g, '#f5fbff'); g.save(); g.clip(); g.fillStyle = col; g.fillRect(-12, -11.4, 24, 14); g.fillStyle = lt(col, .5); g.fillRect(-12, -11.4, 24, 1.8); g.fillStyle = 'rgba(42,18,48,.18)'; g.fillRect(4, -22, 9, 26); g.restore(); sym(g, c, 0, -5.4, .84, '#fff'); rr(g, -4, -25, 8, 4.6, 1.4); fs(g, '#d98b4a'); break;
      case 'cocoa': body(8.6, 6.6, 16); sym(g, c, -.5, -7, .92, '#fff'); rim(9.4, -16, '#8f5a3c'); rr(g, -5, -20.5, 5, 4.4, 1.3); fs(g, '#fff', 1.1); rr(g, .8, -21.4, 5, 4.4, 1.3); fs(g, '#ffe3ee', 1.1); break;
      case 'pumpkin': g.beginPath(); g.moveTo(0, -17.5); g.bezierCurveTo(-13, -19, -12, 2, 0, 1.4); g.bezierCurveTo(12, 2, 13, -19, 0, -17.5); g.closePath(); fs(g, col); g.beginPath(); g.ellipse(0, -8, 4, 9, 0, 0, 7); g.strokeStyle = dk(col, .3); g.lineWidth = 1; g.stroke(); sym(g, c, 0, -7, .8, '#fff'); rr(g, -1.6, -22.5, 3.4, 5.6, 1); fs(g, '#5dbb3f', 1.2); break;
      default: body(8.7, 6, 17); sym(g, c, -.4, -7.4, .98, '#fff'); rim(9.5, -17); art(-17);
    }
  }
  /* tray: drawn upright around its centre, TW by TH(r) */
  function tray(g, c, r, st, mode) {
    const w = TW, h = TH(r), mys = c < 0, col = mys ? '#b3a6c9' : DRINKS[c].c, x = -w / 2, y = -h / 2; g.lineJoin = g.lineCap = 'round';
    const shape = (i = 0) => { if (st === 'cloud') { g.beginPath(); const n = r * 2, s = (h - 6) / n, m = 4, q = (w - 6) / m; g.moveTo(x + 3, y + 3); for (let k = 0; k < m; k++) g.arc(x + 3 + q * (k + .5), y + 3.4, q / 2, Math.PI, 0); for (let k = 0; k < n; k++) g.arc(-x - 3.4, y + 3 + s * (k + .5), s / 2, -Math.PI / 2, Math.PI / 2); for (let k = m - 1; k >= 0; k--) g.arc(x + 3 + q * (k + .5), -y - 3.4, q / 2, 0, Math.PI); for (let k = n - 1; k >= 0; k--) g.arc(x + 3.4, y + 3 + s * (k + .5), s / 2, Math.PI / 2, -Math.PI / 2); g.closePath() } else rr(g, x + i, y + i, w - i * 2, h - i * 2, 8 - i * .5) };
    if (mode === 'side') { shape(); g.fillStyle = dk(col, .45); g.fill(); g.strokeStyle = O; g.lineWidth = 2.2; g.stroke(); return }
    if (mode === 'shade') { shape(); g.fillStyle = 'rgba(42,18,48,.3)'; g.fill(); return }
    shape(); const gr = g.createLinearGradient(x, y, -x, -y); gr.addColorStop(0, lt(col, .18)); gr.addColorStop(1, dk(col, .08)); g.fillStyle = gr; g.fill(); g.save(); g.clip();
    if (st === 'wood') { g.fillStyle = '#d39a62'; g.fillRect(x, y, w, h); g.strokeStyle = '#a8713f'; g.lineWidth = 1; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x + 4 + k * 7, y); g.bezierCurveTo(x + 7 + k * 7, y + h * .3, x + 1 + k * 7, y + h * .7, x + 4 + k * 7, -y); g.stroke() } }
    if (st === 'checker') { g.fillStyle = 'rgba(255,255,255,.34)'; for (let i = 0; i * 7 < w; i++) for (let j = 0; j * 7 < h; j++) if ((i + j) % 2) g.fillRect(x + i * 7, y + j * 7, 7, 7) }
    if (st === 'candy') { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; for (let k = -h; k < w + h; k += 13) { g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + k - h, -y); g.stroke() } }
    if (st === 'gilded') { g.strokeStyle = '#ffd451'; g.lineWidth = 7; shape(); g.stroke() }
    g.restore();
    for (let j = 0; j < r; j++) for (let i = 0; i < 2; i++) {
      const cx = (i - .5) * P, cy = (j - (r - 1) / 2) * P; ell(g, cx, cy, 7.5, 7.5); g.fillStyle = dk(col, .34); g.fill(); ell(g, cx, cy + 1, 6.7, 6.6); g.fillStyle = dk(col, .16); g.fill();
      if (mys) { g.fillStyle = '#fff'; g.font = '11px "Lilita One",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', cx, cy + 1.4) } else sym(g, c, cx, cy + .8, .86, 'rgba(255,255,255,.88)');
    }
    if (st === 'glossy') { g.fillStyle = 'rgba(255,255,255,.34)'; rr(g, x + 4, y + 3.4, w - 8, 7, 3.5); g.fill() }
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 2.6, -y - 9); g.lineTo(x + 2.6, y + 9); g.quadraticCurveTo(x + 2.6, y + 2.6, x + 9, y + 2.6); g.lineTo(-x - 9, y + 2.6); g.stroke();
    shape(); g.strokeStyle = O; g.lineWidth = 2.2; g.stroke();
  }
  function box(g, c) {
    const col = DRINKS[c].c; g.lineJoin = 'round'; g.beginPath(); g.arc(0, -15, 8, Math.PI, 0); g.lineWidth = 5.4; g.strokeStyle = O; g.stroke(); g.lineWidth = 2.4; g.strokeStyle = '#fff'; g.stroke();
    rr(g, -20, -15, 40, 30, 4); fs(g, '#e9b67e', 2.2); g.save(); g.clip(); g.fillStyle = 'rgba(42,18,48,.14)'; g.fillRect(10, -16, 12, 34); g.fillStyle = col; g.fillRect(-21, -15, 42, 8); g.restore(); rr(g, -20, -15, 40, 30, 4); g.lineWidth = 2.2; g.strokeStyle = O; g.stroke(); ell(g, 0, 4, 9, 9); fs(g, '#fff', 1.8); sym(g, c, 0, 4, 1.15, col);
  }
  let k = 3; const bank = new Map();
  function stamp(key, w, h, ox, oy, fn) { let s = bank.get(key); if (!s) { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); const g = cv.getContext('2d'); g.scale(k, k); g.translate(ox, oy); fn(g); s = { cv, w, h, ox, oy }; bank.set(key, s) } return s }
  return {
    rr, ell, sym, fs, path, rawCup: cup, rawTray: tray, rawBox: box,
    scale(v) { v = Math.min(5, Math.max(1.5, v)); if (Math.abs(v - k) > .01) { k = v; bank.clear() } }, reset() { bank.clear() },
    cup: (c, st) => stamp('c' + c + st, 30, 36, 15, 32, g => cup(g, c, st)),
    tray: (c, r, st, mode, dim) => stamp('t' + [c, r, st, mode, dim || 0], TW + 8, TH(r) + 8, TW / 2 + 4, TH(r) / 2 + 4, g => { tray(g, c, r, st, mode); if (dim) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(58,30,62,.47)'; g.fillRect(-60, -80, 120, 160) } }),
    box: c => stamp('b' + c, 46, 46, 23, 27, g => box(g, c)),
    put(g, s, x, y, sc = 1, a = 0, al = 1) { const p = g.globalAlpha; if (al !== 1) g.globalAlpha = p * al; if (a || sc !== 1) { g.save(); g.translate(x, y); if (a) g.rotate(a); g.scale(sc, sc); g.drawImage(s.cv, -s.ox, -s.oy, s.w, s.h); g.restore() } else g.drawImage(s.cv, x - s.ox, y - s.oy, s.w, s.h); g.globalAlpha = p },
  };
})();
