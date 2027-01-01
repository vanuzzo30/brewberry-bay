/* Brewberry Bay: title screen, shops, cards and everything you tap outside the pile. */
const UI = (() => {
  const { esc, DRINKS, cupIcon, person, baristaLook, PEOPLE, CRITIC } = Art, E = Engine;
  const use = (id, c = '') => `<svg class="${c}"><use href="#${id}"/></svg>`, coin = () => use('coin');
  const num = n => Math.round(n).toLocaleString('en-US');
  let tt = 0; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2000) };
  const live = m => { $('#live').textContent = m };
  const pop = e => { if (!e) return; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop') };

  /* ---------- cards ---------- */
  let onShut = null;
  function card(html, o = {}) { const c = $('#card'); c.className = 'card ' + (o.cls || ''); c.innerHTML = html; c.scrollTop = 0; $('#ov').classList.add('on'); $('#ov').dataset.stay = o.stay ? '1' : ''; onShut = o.shut || null; const b = c.querySelector('.go') || c.querySelector('button'); if (b && !o.nofocus) b.focus({ preventScroll: true }) }
  function shut() { $('#ov').classList.remove('on'); const f = onShut; onShut = null; if (document.activeElement) document.activeElement.blur(); f && f() }
  $('#ov').addEventListener('click', e => { if (e.target.id === 'ov' && !e.target.dataset.stay || e.target.closest('[data-x]')) { sfx.tap(); shut() } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('#ov').classList.contains('on')) { if (!$('#ov').dataset.stay) shut() } else if (!$('#shop').hidden) shopClose() } });

  /* ---------- thumbnails ---------- */
  const look = x => baristaLook({ ...S.eq, ...x });
  const svg = (vb, s, a = '') => `<svg viewBox="${vb}" preserveAspectRatio="${a || 'xMidYMid meet'}">${s}</svg>`;
  const later = []; const canvasThumb = fn => { const id = 'th' + (later.length + Math.random()).toString(36).slice(2); later.push([id, fn]); return `<canvas id="${id}"></canvas>` };
  function paintLater() { for (const [id, fn] of later.splice(0)) { const c = document.getElementById(id); if (!c) continue; const r = c.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); c.width = (r.width || 90) * d; c.height = (r.height || 74) * d; const g = c.getContext('2d'); g.scale(d, d); g.translate((r.width || 90) / 2, (r.height || 74) / 2); fn(g, r.width || 90, r.height || 74) } }
  const FXI = { spark: ['star', '#ffcf33'], hearts: ['heart', '#ff5f9e'], bubbles: ['drop', '#7fd6f5'], confetti: ['gem', '#9a5bea'], petals: ['leaf', '#ff9fc0'], beans: ['bean', '#8f5a3c'], fireworks: ['star', '#e5332f'] };
  function thumb(cat, id) {
    switch (cat) {
      case 'skin': return svg('-20 -14 40 28', `<circle r="11" fill="${Art.SKINS[+id]}" stroke="${Art.O}" stroke-width="2"/>`);
      case 'hairc': return svg('-20 -14 40 28', `<path d="M-11 6C-14 -14 14 -14 11 6Q6 2 4 -3Q-4 2 -11 6Z" fill="${Art.HAIRC[id]}" stroke="${Art.O}" stroke-width="2" stroke-linejoin="round"/>`);
      case 'hair': return svg('-52 -134 104 92', person(look({ hair: id, hat: 'none' })));
      case 'face': return svg('-44 -116 88 74', person(look({ face: id, hat: 'none' })));
      case 'hat': return svg('-54 -152 108 110', person(look({ hat: id })));
      case 'top': return svg('-44 -64 88 72', person({ ...look({ top: id }), apron: null }));
      case 'apron': return svg('-44 -64 88 72', person(look({ apron: id })));
      case 'view': return svg('60 0 300 190', Art.view(id, 0, 400, 0, 130, 195), 'xMidYMid slice');
      case 'wall': return svg('0 0 120 90', `<defs>${Art.wallPat(id, 'w' + id)}</defs><rect width="120" height="90" fill="url(#w${id})"/>`, 'xMidYMid slice');
      case 'counter': { const t = Art.COUNTERS[id]; return svg('0 0 120 90', `<rect width="120" height="90" fill="${t.front}"/>${[20, 40, 60, 80, 100].map(x => `<path d="M${x} 30V90" stroke="#0002" stroke-width="2"/>`).join('')}<rect y="14" width="120" height="14" fill="${t.top}" stroke="${Art.O}" stroke-width="2.4"/><rect x="22" y="42" width="76" height="40" rx="9" fill="${t.plate}" stroke="${Art.O}" stroke-width="2.4"/><rect x="28" y="48" width="64" height="28" rx="5" fill="none" stroke="${t.mat}" stroke-width="3"/><circle cx="102" cy="42" r="9" fill="${t.acc}" stroke="${Art.O}" stroke-width="2.4"/>`, 'xMidYMid slice') }
      case 'pet': return id === 'none' ? svg('-20 -14 40 28', `<path d="M-7 0H7" stroke="#a3909e" stroke-width="3" stroke-linecap="round"/>`) : svg('-32 -50 64 58', Art.PETS[id]());
      case 'cup': return canvasThumb((g, w, h) => { const k = h / 46; g.scale(k, k);[[1, -14], [0, 0], [3, 14]].forEach(([c, x], i) => { g.save(); g.translate(x, i === 1 ? 17 : 13); Sprites.rawCup(g, c, id); g.restore() }) });
      case 'tray': return canvasThumb((g, w, h) => { const k = h / 84; g.scale(k, k); g.rotate(-Math.PI / 2 + .12); g.save(); g.translate(-3, 1); Sprites.rawTray(g, 2, 3, id, 'side'); g.restore(); Sprites.rawTray(g, 2, 3, id, 'top') });
      case 'fx': { const [s, c] = FXI[id]; return svg('-24 -17 48 34', [[-12, -4, 1, -15], [1, 2, 1.7, 8], [14, -5, .9, 25], [-9, 9, .7, 30], [13, 9, .7, -10]].map(([x, y, k, r]) => `<path d="${Art.SYM[s]}" transform="translate(${x} ${y}) rotate(${r}) scale(${k})" fill="${c}" stroke="${Art.O}" stroke-width="1" stroke-linejoin="round"/>`).join('')) }
      case 'music': return svg('-6 -1 36 26', id === 'off' ? `<path d="M7 12H17" stroke="#a3909e" stroke-width="3" stroke-linecap="round"/>` : `<g fill="#9a5bea" stroke="${Art.O}" stroke-width="1.8" stroke-linejoin="round"><path d="M9.800 17.500V6l10-2v11.500" fill="none" stroke-width="2.600"/><circle cx="7" cy="17.500" r="3"/><circle cx="17" cy="15.500" r="3"/></g>`);
    }
    return '';
  }
  const face = (p, m) => svg('-46 -140 92 110', person({ ...p.o, mood: m || 'smile' }));

  /* ---------- title screen ---------- */
  let homeWho = null;
  function home() {
    Game.stop(); $('#hud').hidden = true; $('#home').hidden = false; $('#scene').innerHTML = ''; const c = $('#cv'); c.getContext('2d').clearRect(0, 0, c.width, c.height); drawFront(); homeHud(); musicCheck();
  }
  function drawFront() {
    Game.measure(); const { W, H, ox } = Game.size(), gy = Math.round(H - 322 + Math.max(0, (H - 720) * -.12)), f = $('#front'); f.setAttribute('viewBox', `${-ox} 0 ${W} ${H}`);
    homeWho = homeWho || PEOPLE.find(p => p.id === S.met[Math.random() * S.met.length | 0]) || PEOPLE[0];
    f.innerHTML = Art.exterior(S.eq, S.name || 'Brewberry Bay', Math.floor(-ox) - 4, Math.ceil(W - ox) + 4, H, gy) + `<ellipse cx="104" cy="${gy + 56}" rx="36" ry="6" fill="#2a1230" opacity=".22"/><g transform="translate(104 ${gy + 4})">${person(baristaLook(S.eq, { mood: 'smile', wave: 1, legs: 1 }))}</g><ellipse cx="312" cy="${gy + 54}" rx="34" ry="6" fill="#2a1230" opacity=".22"/><g transform="translate(312 ${gy + 2})">${person({ ...homeWho.o, mood: 'happy', hold: 1, legs: 1, pants: '#54476e', shoes: '#ffcf33' })}</g>${S.eq.pet === 'none' ? '' : `<ellipse cx="206" cy="${gy + 57}" rx="24" ry="5" fill="#2a1230" opacity=".22"/><g transform="translate(206 ${gy + 56}) scale(1.15)">${Art.PETS[S.eq.pet]()}</g>`}`;
  }
  const savedRun = m => { const r = S.runs[m]; if (!r || r.gv !== E.GENV || !r.snap) return null; if (m === 'main' && r.n !== S.day) return null; if (m === 'daily' && r.date !== dayKey()) return null; return r };
  function homeHud() {
    const r = rankOf(S.xp), a = rankNeed(r), b = rankNeed(r + 1); $('#rankn').textContent = `Rank ${r + 1} · ${rankName(r)}`; $('#rankbar').style.width = clamp((S.xp - a) / (b - a) * 100, 3, 100) + '%';
    $('#coinn').textContent = num(S.coins); const run = savedRun('main'), n = run ? run.n : S.day, k = E.plan(n, 'main').kind; $('#playb b').textContent = run ? 'Back to work' : 'Open shop'; $('#playb span').textContent = `Day ${n}` + (k === 'rush' ? ' · Rush hour, double pay' : k === 'critic' ? ' · Critic visit, triple pay' : '');
    const done = S.daily.last === dayKey(); $('#dailyb small').textContent = done ? `Done, streak ${S.daily.streak}` : streakNow() ? `Streak ${streakNow()}` : 'New every day'; $('#badgeb .dot').classList.toggle('on', S.newBadge > 0);
  }

  /* ---------- starting a shift ---------- */
  const KIND = { day: '', rush: 'Rush hour', critic: 'Critic visit', daily: '', chill: '' };
  const MECHS = {
    mys: ['Mystery trays', 'A gray tray hides its flavor until nothing is on top of it.'],
    stack: ['Tray stacks', 'A dock holds several trays in one place. The number shows how many are left.'],
    ice: ['Frozen trays', 'The number is how many trays you must ship before the ice melts.'],
    link: ['Tied trays', 'A ribbon ties two trays together. They move at the same time and need two empty spots.'],
  };
  function go(mode, n, date, fresh) {
    const run = fresh ? null : savedRun(mode), r = run && (mode !== 'main' || run.n === n || n == null) ? run : null; if (r) { n = r.n; date = r.date }
    $('#home').hidden = true; $('#hud').hidden = false; tut = 0; quiet();
    const G = Game.start(mode, n, date, r && r.snap), lv = G.lv, p = $('#pill'); p.className = lv.kind; $('#lvn').textContent = mode === 'daily' ? 'Daily special' : mode === 'chill' ? 'Chill shift' : `Day ${n}`; $('#lvk').textContent = KIND[lv.kind]; hud(); tools(); $('#grab').classList.remove('on');
    const news = [];
    if (mode === 'main' && n === S.day && !r) {
      E.DRINK_DAY.forEach((d, i) => { if (d === n && n > 1) news.push([svg('-14 -16 28 32', cupIcon(i)), DRINKS[i].name, 'A new flavor joins the menu.']) });
      for (const k in TOOLS) if (TOOLS[k].day === n && n > 1) news.push([`<svg viewBox="-4 -4 32 32" style="fill:none;stroke:currentColor;stroke-width:2.300;stroke-linecap:round;stroke-linejoin:round"><use href="#i-${k}" width="24" height="24"/></svg>`, TOOLS[k].n, TOOLS[k].d]);
    }
    for (const k in MECHS) if (!S.seen[k] && (k === 'stack' ? lv.stacks.length : lv.trays.some(t => k === 'link' ? t.link != null : t[k]))) { S.seen[k] = 1; news.push([mechPic(k), ...MECHS[k]]) }
    if (mode === 'chill' && !S.seen.chill) { S.seen.chill = 1; news.push([svg('-14 -16 28 32', cupIcon(7)), 'Chill shift', 'Six counter spots and endless rewinds. No pressure, smaller pay.']) }
    if (lv.kind === 'rush' && !S.seen.rush) { S.seen.rush = 1; news.push([face(PEOPLE[5], 'happy'), 'Rush hour', 'A tougher pile, every fifth day. Everything pays double.']) }
    if (lv.kind === 'critic' && !S.seen.critic) { S.seen.critic = 1; news.push([face(CRITIC, 'flat'), 'Madame Crumb is here', 'The food critic drops in every tenth day. It is a hard shift with triple pay.']) }
    save(); if (news.length) card(`<h2>New today</h2>${news.map(([t, a, b]) => `<div class="got"><div class="th">${t}</div><div><b>${esc(a)}</b><span>${esc(b)}</span></div></div>`).join('')}<div class="acts"><button class="btn go" data-x>Start the shift</button></div>`, { stay: 1 }), paintLater();
    if (mode === 'main' && n === 1 && (!r || !r.snap.qi && r.snap.left === lv.trays.length)) { tut = 1; setTimeout(() => tutor(), 900) } musicCheck();
  }
  const mechPic = k => canvasThumb((g, w, h) => { const z = h / 78; g.scale(z, z); g.rotate(.12); if (k === 'link') { for (const [x, c] of [[-22, 2], [22, 0]]) { g.save(); g.translate(x, 0); g.scale(.82, .82); Sprites.rawTray(g, c, 2, S.eq.tray, 'top'); g.restore() } g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = Art.O; g.beginPath(); g.moveTo(-16, 0); g.lineTo(16, 0); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#e5332f'; g.stroke(); return } Sprites.rawTray(g, k === 'mys' ? -1 : k === 'ice' ? 7 : 3, 3, S.eq.tray, 'top'); if (k === 'ice') { g.fillStyle = 'rgba(190,236,255,.72)'; Sprites.rr(g, -24, -33, 48, 66, 9); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke() } if (k !== 'mys') { g.beginPath(); g.arc(k === 'ice' ? 0 : 17, k === 'ice' ? 0 : -24, 12, 0, 7); g.fillStyle = k === 'ice' ? '#2f86f6' : Art.O; g.fill(); g.strokeStyle = Art.O; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.font = '15px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('3', k === 'ice' ? 0 : 17, k === 'ice' ? 1 : -23) } });

  /* ---------- first day coaching ---------- */
  let tut = 0, sayT = 0;
  const TALK = ['', 'Morning! Cups roll along the belt to the glowing spot. Tap the tray that matches the front cup.', 'Nice! Matching cups hop in by themselves, and a full tray ships on its own.', 'Only trays with nothing on top can move. Clear those to reach the rest.', 'The tickets show who is waiting. Serve them while their hearts are full and they tip more.', 'The counter has five spots. Fill it with the wrong flavors and you get stuck, so look ahead. You have got this!'];
  function speak(m, ms) { const s = $('#say'); s.textContent = m; s.classList.add('on'); clearTimeout(sayT); if (ms) sayT = setTimeout(quiet, ms) }
  function quiet() { $('#say').classList.remove('on'); clearTimeout(sayT) }
  $('#say').onclick = quiet;
  function tutor() { if (!Game.G || Game.G.mode !== 'main' || Game.G.n !== 1 || !tut) return; if (!TALK[tut]) { tut = 0; quiet(); return } speak(TALK[tut], tut === 5 ? 7000 : 0); if (tut < 4) point() }
  function point() { const G = Game.G; if (!G || G.phase !== 'play') return; const id = E.hint(G.lv, G.s); if (id >= 0) G.hintId = id }
  function onTap() { if (tut) { tut++; setTimeout(tutor, tut === 2 ? 700 : 900) } }
  setInterval(() => { const G = Game.G; if (G && G.phase === 'play' && G.mode === 'main' && G.n <= 3 && G.idle > 8 && G.hintId < 0 && !$('.ov.on') && !G.fly.length) point() }, 1000);

  /* ---------- in-shift controls ---------- */
  function hud() { const G = Game.G; if (!G) return; const e = $('#tipn'), v = num(G.tally.tips); if (e.textContent !== v) { e.textContent = v; pop(e.parentNode) } }
  function tools() {
    const G = Game.G; if (!G) return; $('#grab').classList.toggle('on', G.tongs);
    $('#tools').innerHTML = Object.keys(TOOLS).map(k => { const open = toolOpen(k) || G.mode !== 'main', n = k === 'rewind' ? G.rewinds : S.inv[k]; return `<button data-t="${k}" class="${open ? '' : 'off'}" aria-label="${TOOLS[k].n}${open ? '' : ', opens on day ' + TOOLS[k].day}"><svg><use href="#i-${open ? k : 'lock'}"/></svg><small>${open ? TOOLS[k].n : 'Day ' + TOOLS[k].day}</small>${open ? (k === 'rewind' && n > 20 ? '' : `<em class="${n ? '' : 'z'}">${n || (k === 'rewind' ? 0 : '+')}</em>`) : ''}</button>` }).join('');
  }
  const WHY = { rewind: 'Nothing to take back yet', hint: 'No tray can move right now', spot: 'Two extra spots is the most the counter can hold', lane: 'Put a tray on the counter first', remix: 'The trays you can reach are already the right ones', tongs: 'Free up a counter spot first' };
  $('#tools').addEventListener('click', e => {
    const b = e.target.closest('button'), G = Game.G; if (!b || !G || G.phase !== 'play') return; const k = b.dataset.t; if (b.classList.contains('off')) { toast(`${TOOLS[k].n} opens on day ${TOOLS[k].day}`); return }
    if (k === 'rewind') { if (!G.rewinds) { toast('No rewinds left this shift'); return } if (!Game.use(k)) toast(WHY[k]); tools(); hud(); return }
    if (!S.inv[k]) { sell(k); return } if (k === 'tongs' && G.tongs) { G.tongs = false; tools(); return }
    if (!Game.use(k)) { toast(WHY[k]); return } if (k !== 'tongs') S.inv[k]--; save(); tools();
  });
  $('#grabx').onclick = () => { if (Game.G) { Game.G.tongs = false; tools() } };
  function sell(k) {
    const t = TOOLS[k], bulk = Math.round(t.price * 2.5 / 5) * 5;
    card(`<h2>${t.n}</h2><p>${t.d} You are out of these. Every shift can be finished without one.</p><div class="row"><span>You have</span><b>${coin()}${num(S.coins)}</b></div><div class="acts"><button class="btn go" id="b1" ${S.coins < t.price ? 'disabled' : ''}>Buy 1 ${coin()}${t.price}</button><button class="btn" id="b3" ${S.coins < bulk ? 'disabled' : ''}>Buy 3 ${coin()}${bulk}</button><button class="btn" data-x>Keep going</button></div>`);
    const b = (n, p) => () => { if (S.coins < p) return; S.coins -= p; S.inv[k] += n; sfx.buy(); save(); shut(); tools() }; $('#b1').onclick = b(1, t.price); $('#b3').onclick = b(3, bulk);
  }
  function jam() {
    const G = Game.G, c = G.lv.cups[G.s.qi], can = G.s.max < G.lv.slots + 2, have = S.inv.spot, price = TOOLS.spot.price;
    setTimeout(() => {
      if (!Game.G || Game.G.phase !== 'jam') return;
      card(`<div class="hero">${svg('-120 -128 240 110', `<rect x="-200" y="-140" width="400" height="200" fill="#ffd9c9"/><g transform="translate(-34 0)">${person(look({}).top ? { ...look({}), mood: 'oops' } : {})}</g><g transform="translate(56 -60)">${cupIcon(c, 0, 0, 2.3)}</g>`, 'xMidYMid slice')}</div><h2>The counter is jammed</h2><p>The next cup is ${esc(DRINKS[c].name.toLowerCase())} and there is nowhere to put it. This pile can always be beaten, and a restart deals the same cups and trays.</p><div class="acts">${G.rewinds && G.hist.length ? `<button class="btn go" id="jr">Rewind last tray (${G.mode === 'chill' ? 'free' : G.rewinds + ' left'})</button>` : ''}${can ? `<button class="btn" id="js" ${have || S.coins >= price ? '' : 'disabled'}>Add a counter spot ${have ? `(${have} left)` : coin() + price}</button>` : ''}<button class="btn" id="ja">Restart this shift</button></div>`, { stay: 1 });
      const a = $('#jr'), b = $('#js'); if (a) a.onclick = () => { shut(); Game.resume(); Game.use('rewind'); tools(); hud() }; if (b) b.onclick = () => { if (S.inv.spot) S.inv.spot--; else if (S.coins >= price) S.coins -= price; else return; shut(); Game.resume(); Game.use('spot'); save(); tools() };
      $('#ja').onclick = () => { shut(); restart() };
    }, 500);
  }
  function restart() { const G = Game.G; if (G.mode !== 'main' || G.n === S.day) delete S.runs[G.mode]; go(G.mode, G.n, G.date, true) }

  /* ---------- end of a shift ---------- */
  const PAY = { day: 20, rush: 20, critic: 20, daily: 40, chill: 12 }, MULT = { rush: 2, critic: 3 };
  function won(r) {
    const main = r.mode === 'main', replay = main && r.n < S.day, mult = MULT[r.kind] || 1, st = S.stats, old = rankOf(S.xp);
    if (r.mode === 'daily' && S.daily.last !== dayKey()) { S.daily.streak = S.daily.last === yKey() ? S.daily.streak + 1 : 1; S.daily.last = dayKey(); st.dailies++; st.streakBest = Math.max(st.streakBest, S.daily.streak) }
    const base = PAY[r.kind] + (r.mode === 'daily' ? 10 * Math.min(7, S.daily.streak) : 0), cut = replay ? .3 : r.mode === 'chill' ? .6 : 1, tips = r.tips * mult * cut, beans = r.beans * 3 * mult * cut, pay = base * mult * (replay ? .3 : 1), skill = !r.used && r.mode !== 'chill' ? Math.round(15 * mult * cut) : 0, total = Math.round(pay + tips + beans) + skill, xp = Math.round((r.served * 6 + r.fresh * 4 + r.stars * 25) * (replay ? .3 : 1));
    S.coins += total; S.xp += xp; st.served += r.served; st.fresh += r.fresh; st.cups += r.cups; st.beans += r.beans; st.comboBest = Math.max(st.comboBest, r.combo); if (r.mode === 'chill') { st.chill++; S.chillN++ } if (!r.used && r.mode !== 'chill') st.clean++;
    if (main) { const was = S.dayStars[r.n] || 0; if (r.stars > was) { S.dayStars[r.n] = r.stars; st.stars += r.stars - was; if (r.stars === 3) st.perfect++ } if (!replay) { st.days++; if (r.kind === 'rush') st.rush++; if (r.kind === 'critic') st.critics++; S.day++ } }
    if (!replay) delete S.runs[r.mode]; const gifts = [];
    for (const id in r.who) { const a = S.reg[id] || 0, b = S.reg[id] = a + r.who[id], p = id === 'crumb' ? CRITIC : PEOPLE.find(q => q.id === id); for (const [n, nm, , rw] of REG) if (a < n && b >= n) { S.coins += rw; gifts.push([face(p, 'happy'), `${p.name}: ${nm} regular`, `${n} orders served. A thank-you gift of ${rw} coins.`]) } }
    for (const p of PEOPLE) if (S.day >= p.day && !S.met.includes(p.id)) { S.met.push(p.id); gifts.push([face(p), `New customer: ${p.name}`, p.bio]) } if (r.kind === 'critic' && !S.met.includes('crumb')) { /* the critic only visits on critic days */ }
    const nr = rankOf(S.xp); if (nr > old) { const k = ['hint', 'lane', 'remix', 'tongs', 'spot'][nr % 5], c = 40 + nr * 10; S.inv[k] += 1; S.coins += c; gifts.unshift([svg('0 0 24 24', `<use href="#star" style="fill:#ffcf33"/>`), `Rank up: ${rankName(nr)}`, `${c} coins and a free ${TOOLS[k].n}.`]) }
    for (const g of claim()) gifts.push(g.k === 'item' ? [thumb(g.cat, g.it.id), `Unlocked: ${g.it.name}`, `Waiting in the ${CATS[g.cat].g === 'look' ? 'closet' : 'café shop'}.`] : [`<svg viewBox="-3 -3 30 30" style="fill:#ffcf33;stroke:${Art.O};stroke-width:2;stroke-linejoin:round"><use href="#i-badge" width="24" height="24"/></svg>`, `Badge: ${g.n}`, `${g.d}. ${g.rw} coins.`]);
    save(true); sfx.win(); Game.barista('happy'); homeWho = null;
    const title = r.mode === 'daily' ? 'Daily special done' : r.mode === 'chill' ? 'Shift over' : r.kind === 'critic' ? 'The critic approves' : r.kind === 'rush' ? 'Rush hour cleared' : `Day ${r.n} done`;
    const tip = r.mode === 'chill' ? 'Nice and easy.' : r.stars === 3 ? 'Flawless service.' : `Quicker service keeps hearts full. Earn ${Math.ceil(r.total * 3 * (r.stars === 2 ? .85 : .6))} hearts for the next star.`;
    card(`<h2>${title}</h2><div class="stars">${[1, 2, 3].map(i => `<svg class="${i <= r.stars ? 'on' : ''}" style="animation-delay:${.15 + i * .28}s"><use href="#star"/></svg>`).join('')}</div><p>${tip}</p><div class="row"><span>Customer hearts</span><b><svg viewBox="-6 -6 12 12"><path d="${Art.SYM.heart}" fill="#ff4f6d" stroke="${Art.O}" stroke-width="1"/></svg>${r.hearts} / ${r.total * 3}</b></div><div class="row"><span>Shift pay${mult > 1 ? ` ×${mult}` : ''}</span><b>${coin()}${num(pay)}</b></div><div class="row"><span>Tips${mult > 1 ? ` ×${mult}` : ''}</span><b>${coin()}${num(tips)}</b></div>${r.beans ? `<div class="row"><span>Golden beans (${r.beans})</span><b>${coin()}${num(beans)}</b></div>` : ''}${skill ? `<div class="row"><span>No power-ups used</span><b>${coin()}${skill}</b></div>` : ''}<div class="row"><span>Best combo</span><b>${r.combo}</b></div>${gifts.map(([t, a, b]) => `<div class="got"><div class="th">${t}</div><div><b>${esc(a)}</b><span>${esc(b)}</span></div></div>`).join('')}<div class="acts"><button class="btn go" id="wn">${main ? (replay ? 'Back to day ' + S.day : 'Open day ' + S.day) : r.mode === 'chill' ? 'Another chill shift' : 'Back to the bay'}</button>${r.mode !== 'daily' ? `<button class="btn" id="wh">Title screen</button>` : ''}${main && r.stars < 3 ? `<button class="btn" id="wr">Replay for more stars</button>` : ''}</div>`, { stay: 1, cls: 'won' }); paintLater();
    for (let i = 0; i < r.stars; i++) setTimeout(() => sfx.star(i), 430 + i * 280); setTimeout(sfx.coin, 1500);
    $('#wn').onclick = () => { sfx.tap(); shut(); if (main) go('main', S.day); else if (r.mode === 'chill') go('chill', S.chillN); else home() }; if ($('#wh')) $('#wh').onclick = () => { shut(); home() }; if ($('#wr')) $('#wr').onclick = () => { shut(); go('main', r.n, '', true) };
  }

  /* ---------- closet and cafe shop ---------- */
  let side = 'look', cat = 'hair', trial = null, hadGame = false;
  function shop(s) { side = s; cat = Object.keys(CATS).find(c => CATS[c].g === s && c !== 'skin') || 'hair'; if (s === 'look') cat = 'hat'; if (s === 'cafe') cat = 'view'; trial = null; $('#shop').hidden = false; drawShop() }
  function shopClose() { $('#shop').hidden = true; trial = null; if (!$('#home').hidden) { drawFront(); homeHud() } musicCheck(); save(true) }
  const eqNow = () => trial && trial.cat ? { ...S.eq, [trial.cat]: trial.id } : S.eq;
  function drawShop() {
    $('#shopn').textContent = num(S.coins); $('#side').innerHTML = [['look', 'Closet'], ['cafe', 'Café']].map(([k, n]) => `<button data-s="${k}" class="${k === side ? 'on' : ''}">${n}</button>`).join('');
    $('#tabs').innerHTML = Object.entries(CATS).filter(([, c]) => c.g === side).map(([k, c]) => `<button role="tab" aria-selected="${k === cat}" data-c="${k}" class="${k === cat ? 'on' : ''}">${c.n}</button>`).join('');
    const on = $('#tabs .on'), tb = $('#tabs'); tb.scrollLeft = on.offsetLeft - tb.offsetWidth / 2 + on.offsetWidth / 2; drawItems(); preview();
  }
  function drawItems() {
    $('#items').innerHTML = CATS[cat].items.map(it => { const own = owns(cat, it), eq = S.eq[cat] === it.id, t = trial && trial.id === it.id, away = it.season && !inSeason(it.season); return `<button class="it ${eq ? 'eq' : ''} ${t ? 'try' : ''}" data-i="${it.id}" aria-label="${esc(it.name)}${eq ? ', wearing now' : own ? ', owned' : it.price ? ', ' + it.price + ' coins' : ''}"><div class="th">${thumb(cat, it.id)}</div><div class="nm">${esc(it.name)}</div><div class="pr ${own || it.unlock || away ? 'q' : ''}">${eq ? 'In use' : own ? 'Owned' : it.unlock ? use('i-lock', 'lk') + 'Earn it' : away ? 'Back in ' + it.season : coin() + num(it.price)}</div></button>` }).join(''); paintLater(); deal();
  }
  function deal() {
    const d = $('#deal'); if (!trial) { d.innerHTML = side === 'look' ? 'Tap anything to try it on.' : 'Tap anything to see it in the café.'; return }
    const it = itemOf(cat, trial.id); if (it.unlock) { const [k, goal, tx] = it.unlock, v = Math.min(goal, statOf(k)); d.innerHTML = `<b>${esc(it.name)}</b>${esc(tx)} (${v} of ${num(goal)})<div class="bar"><em style="width:${v / goal * 100}%"></em></div>`; return }
    if (it.season && !inSeason(it.season)) { d.innerHTML = `<b>${esc(it.name)}</b>Seasonal, on sale ${SEAS[it.season][1]}.`; return }
    const short = it.price - S.coins; d.innerHTML = `<div><span><b>${esc(it.name)}</b>${short > 0 ? `${num(short)} more coins to go` : 'Looks good on you'.replace('on you', side === 'look' ? 'on you' : 'in here')}</span><button class="btn go sm" id="buyb" ${short > 0 ? 'disabled' : ''}>Buy ${coin()}${num(it.price)}</button></div>`;
    $('#buyb').onclick = () => { if (S.coins < it.price || owns(cat, it)) return; S.coins -= it.price; S.own.push(cat + ':' + it.id); S.eq[cat] = it.id; trial = null; sfx.buy(); const g = claim(); save(true); drawShop(); pop($('#pv .coins')); toast(g.length ? (g[0].k === 'badge' ? 'New badge: ' + g[0].n : 'Unlocked: ' + g[0].it.name) : `${it.name} is yours`); if (cat === 'music') musicPlay(it.id) };
  }
  function preview() {
    const eq = eqNow(), s = $('#pvs'), c = $('#pvc'), box = $('#pv').getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1); c.width = box.width * d; c.height = box.height * d; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    if (side === 'look') { const h = 190, w = h * box.width / box.height, x0 = -w / 2; s.setAttribute('viewBox', `${x0} -152 ${w} ${h}`); s.innerHTML = `<defs>${Art.wallPat(eq.wall, 'pvw')}</defs><rect x="${x0}" y="-160" width="${w}" height="240" fill="url(#pvw)"/><circle cy="-62" r="82" fill="#fff" opacity=".55"/><g transform="translate(0 14)">${person(baristaLook(eq, { mood: trial ? 'happy' : 'smile', wave: 1 }))}</g><rect x="${x0}" y="14" width="${w}" height="50" fill="${Art.COUNTERS[eq.counter].top}" stroke="${Art.O}" stroke-width="3"/>${eq.pet === 'none' ? '' : `<g transform="translate(74 15)">${Art.PETS[eq.pet]()}</g>`}<path d="M${x0} 14H${x0 + w}" stroke="${Art.O}" stroke-width="3"/>`; return }
    const w = Math.max(400, 238 * box.width / box.height), k = box.width / w, h = box.height / k, x0 = 200 - w / 2, cy = 186; s.setAttribute('viewBox', `${x0} 36 ${w} ${h}`); s.innerHTML = Art.interior(eq, Math.floor(x0) - 2, Math.ceil(x0 + w) + 2, cy, 300);
    $('#pvs #people').innerHTML = `<g transform="translate(64 ${cy + 5}) scale(.9)">${person(baristaLook(eq))}</g><g transform="translate(122 ${cy}) scale(.95)">${Art.PETS[eq.pet]()}</g><g transform="translate(215 ${cy + 5}) scale(.86)">${person(PEOPLE[0].o)}</g><g transform="translate(305 ${cy + 5}) scale(.86)">${person({ ...PEOPLE[3].o, mood: 'happy' })}</g>`;
    g.scale(k * d, k * d); g.translate(w / 2 - 200, -36); const th = Art.COUNTERS[eq.counter]; Sprites.rr(g, 14, 212, 372, 58, 16); g.fillStyle = th.plate; g.fill(); g.strokeStyle = Art.O; g.lineWidth = 3; g.stroke();
    [0, 1, 2, 3, 5].forEach((q, i) => { g.save(); g.translate(52 + i * 74, 240); g.rotate(-Math.PI / 2); g.save(); g.translate(-4, 0); Sprites.rawTray(g, q, 3, eq.tray, 'side'); g.restore(); Sprites.rawTray(g, q, 3, eq.tray, 'top'); g.restore(); if (i % 2 === 0) for (const [x, y] of [[-19, -9.5], [0, -9.5], [19, -9.5], [-19, 9.5], [0, 9.5], [19, 9.5]]) { g.save(); g.translate(52 + i * 74 + x, 244 + y); g.scale(.9, .9); Sprites.rawCup(g, q, eq.cup); g.restore() } });
    if (cat === 'fx') { const [sy, col] = FXI[eq.fx]; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; g.save(); g.translate(305 + Math.cos(a) * (34 + i % 3 * 9), 120 + Math.sin(a) * (34 + i % 3 * 9)); g.rotate(a); g.scale(1.3, 1.3); g.fillStyle = eq.fx === 'confetti' || eq.fx === 'fireworks' ? DRINKS[i % 8].c : col; g.fill(Sprites.path[sy]); g.strokeStyle = Art.O; g.lineWidth = .8; g.stroke(Sprites.path[sy]); g.restore() } }
  }
  $('#shop').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if (b.id === 'shopx') { sfx.tap(); shopClose(); return } if (b.dataset.s) { sfx.tap(); shop(b.dataset.s); return } if (b.dataset.c) { sfx.tap(); if (cat === 'music') musicPlay(S.eq.music); cat = b.dataset.c; trial = null; drawShop(); return }
    if (b.dataset.i) { const it = itemOf(cat, b.dataset.i), top = $('#items').scrollTop; if (owns(cat, it)) { S.eq[cat] = it.id; trial = null; save(); sfx.pack(); if (cat === 'music') musicPlay(it.id) } else { trial = { cat, id: it.id }; sfx.tap(); if (cat === 'music') musicPlay(it.id, true) } drawItems(); preview(); $('#items').scrollTop = top; $(`#items [data-i="${it.id}"]`)?.focus({ preventScroll: true }) }
  });
  const musicCheck = () => { if (started && !mus && S.music) musicPlay(S.eq.music) };

  /* ---------- regulars, badges, day book, settings, gifts ---------- */
  function regulars() {
    const list = [...PEOPLE, CRITIC];
    card(`<h2>Regulars</h2><p>Serve people often and they become regulars. Silver regulars bring something for your closet.</p><div class="people">${list.map(p => { const n = S.reg[p.id] || 0, met = p.id === 'crumb' ? S.day >= 10 || n : S.met.includes(p.id), l = regLevel(n), nx = REG[l], item = Object.entries(CATS).flatMap(([c, v]) => v.items.filter(i => i.unlock && i.unlock[0] === 'reg:' + p.id).map(i => i.name))[0]; return met ? `<div class="pc"><div class="th">${face(p, l > 1 ? 'happy' : 'smile')}</div><div><b>${esc(p.name)}<span class="md">${REG.slice(0, l).map(r => `<svg style="fill:${r[2]}"><use href="#star"/></svg>`).join('')}</span></b><p>${esc(p.bio)}</p><small>Loves ${esc(DRINKS[p.fav].name.toLowerCase())}. ${nx ? `${n} of ${nx[0]} to ${nx[1].toLowerCase()}${item && l < 2 ? `, ${item.toLowerCase()} at silver` : ''}` : `${n} orders, gold forever`}</small><div class="bar"><em style="width:${nx ? n / nx[0] * 100 : 100}%"></em></div></div></div>` : `<div class="pc new"><div class="th">${face(p)}</div><div><b>Someone new</b><p>Arrives after day ${p.day - 1}.</p></div></div>` }).join('')}</div><div class="acts"><button class="btn go" data-x>Close</button></div>`, { cls: 'wide' });
  }
  function badges() {
    S.newBadge = 0; save(); homeHud(); const ok = BADGES.filter(b => S.badges.includes(b[0])).length;
    card(`<h2>Badges</h2><p>${ok} of ${BADGES.length} earned. Each one pays out the moment you earn it.</p>${BADGES.map(([id, n, d, k, goal, rw]) => { const y = S.badges.includes(id), v = Math.min(goal, statOf(k)); return `<div class="bd ${y ? 'ok' : ''}"><i>${use(y ? 'i-check' : 'i-badge')}</i><div><b>${esc(n)}</b><span>${esc(d)}${y ? '' : ` (${v} of ${goal})`}</span>${y ? '' : `<div class="bar"><em style="width:${v / goal * 100}%"></em></div>`}</div><em>${coin()}${rw}</em></div>` }).join('')}<div class="acts"><button class="btn go" data-x>Close</button></div>`, { cls: 'tall' });
  }
  function book() {
    const r = rankOf(S.xp), b = rankNeed(r + 1), past = []; for (let i = S.day - 1; i > 0; i--)past.push(i);
    card(`<h2>${esc(rankName(r))}</h2><p>Rank ${r + 1}. ${num(b - S.xp)} more experience to ${esc(rankName(r + 1))}. Full hearts and stars count the most.</p><div class="bar" style="height:12px"><em style="width:${clamp((S.xp - rankNeed(r)) / (b - rankNeed(r)) * 100, 2, 100)}%"></em></div><h3>Day book</h3><p>${past.length ? 'Replay any day for missing stars. Replays pay 30%.' : 'Finished days show up here so you can replay them for more stars.'}</p><div class="book">${past.map(n => `<button data-d="${n}" aria-label="Replay day ${n}">${n}<span>${[1, 2, 3].map(i => `<svg class="${i <= (S.dayStars[n] || 0) ? 'on' : ''}"><use href="#star"/></svg>`).join('')}</span></button>`).join('')}</div><div class="acts"><button class="btn go" data-x>Close</button></div>`, { cls: 'tall' });
    $('#card .book').onclick = e => { const d = e.target.closest('[data-d]'); if (d) { shut(); go('main', +d.dataset.d, '', true) } };
  }
  let arm = 0;
  function settings() {
    const s = S.stats, G = Game.G, where = { cloud: 'Progress saves to your Claude account and follows you to other devices.', error: 'Your account could not be reached just now, so progress is saved in this browser and will sync later.', device: 'Progress is saved in this browser.' }[CL.state];
    card(`<h2>${G ? 'Paused' : 'Settings'}</h2><label class="fld" for="nm"><span>Name on the sign</span><input id="nm" maxlength="18" value="${esc(S.name)}" autocomplete="off"></label><div class="row"><span>Sound effects</span><button class="tg" id="ts" aria-pressed="${S.sfx}" aria-label="Sound effects"></button></div><div class="row"><span>Music</span><button class="tg" id="tm" aria-pressed="${S.music}" aria-label="Music"></button></div>${G ? '' : `<h3>Your career</h3>${[['Days finished', s.days], ['Orders served', s.served], ['Cups poured', s.cups], ['Stars', s.stars], ['Best combo', s.comboBest], ['Best daily streak', s.streakBest]].map(([a, b]) => `<div class="row"><span>${a}</span><b>${num(b)}</b></div>`).join('')}`}<p style="margin-top:12px;font-size:15px">${where}</p><div class="acts"><button class="btn go" data-x>${G ? 'Keep playing' : 'Done'}</button>${G ? `<button class="btn" id="tr">Restart this shift</button>` : `${window.claude ? '<claude-share></claude-share>' : ''}<button class="btn" id="tz">Erase all progress</button>`}</div>`, { nofocus: 1, shut: () => { if (!Game.G) { drawFront(); homeHud() } } });
    $('#nm').oninput = e => { S.name = e.target.value.trim().slice(0, 18) || 'Brewberry Bay'; save() };
    $('#ts').onclick = e => { S.sfx = !S.sfx; e.currentTarget.setAttribute('aria-pressed', S.sfx); save(); sfx.tap() }; $('#tm').onclick = e => { S.music = !S.music; e.currentTarget.setAttribute('aria-pressed', S.music); save(); S.music ? musicPlay(S.eq.music) : musicStop() };
    if ($('#tr')) $('#tr').onclick = () => { shut(); restart() };
    if ($('#tz')) $('#tz').onclick = e => { if (Date.now() - arm > 3500) { arm = Date.now(); e.currentTarget.textContent = 'Tap again to erase everything'; return } S = freshSave(); S.login = { last: dayKey(), day: 1 }; save(true); shut(); home(); toast('A brand new café') };
  }
  function gift() {
    const td = dayKey(); if (S.login.last === td || !$('#hud').hidden) return; const d = S.login.last === yKey() ? S.login.day % 7 + 1 : 1, extra = d === 7 ? 'spot' : d % 2 ? null : 'hint';
    card(`<h2>${S.login.last ? 'Welcome back' : 'Welcome to the bay'}</h2><p>${S.login.last ? 'Tips from the jar, plus a little more each day in a row.' : 'The café is yours now. Here is something to get you started, and there is more each day you visit.'}</p><div class="days">${GIFTS.map((g, i) => `<div class="${i + 1 < d ? 'got1' : i + 1 === d ? 'now' : ''}">Day ${i + 1}${coin()}${g}</div>`).join('')}</div><div class="acts"><button class="btn go" id="gb">Collect ${coin()}${GIFTS[d - 1]}${extra ? ` and 1 ${extra === 'spot' ? 'extra spot' : 'hint'}` : ''}</button></div>`, { stay: 1 });
    $('#gb').onclick = () => { if (S.login.last !== td) { S.login = { last: td, day: d }; S.coins += GIFTS[d - 1]; if (extra) S.inv[extra]++; save(true); sfx.coin() } shut(); homeHud(); pop($('#home .coins')) };
  }

  /* ---------- wiring ---------- */
  const on = (id, fn) => $(id).onclick = () => { sfx.tap(); fn() };
  on('#playb', () => { const r = savedRun('main'); go('main', r ? r.n : S.day) }); on('#chillb', () => go('chill', S.chillN)); on('#closetb', () => shop('look')); on('#cafeb', () => shop('cafe')); on('#regb', regulars); on('#badgeb', badges); on('#rankb', book); on('#gearb', settings); on('#gearh', settings);
  on('#dailyb', () => { if (S.daily.last === dayKey()) { const n = new Date(), m = Math.ceil((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 6e4); card(`<h2>Today's special is done</h2><p>Your streak is ${S.daily.streak} ${S.daily.streak === 1 ? 'day' : 'days'}. The next one opens in ${Math.floor(m / 60)}h ${m % 60}m. Seven days in a row brings Pebble the otter home.</p><div class="acts"><button class="btn go" data-x>Close</button></div>`) } else go('daily', 0, dayKey()) });
  on('#backb', () => { Game.keep(); quiet(); home() });
  function onResize() { if (!$('#home').hidden) drawFront(); if (!$('#shop').hidden) preview() }
  function boot(d) {
    let o = d && d.v ? d : null; if (!o) try { o = JSON.parse(localStorage.getItem(KEY) || 'null') } catch (e) { } bootFresh = !o; adopt(o); if (!o) S.t = 0;
    home(); document.fonts && document.fonts.ready.then(() => { Sprites.reset(); if (!$('#home').hidden) drawFront() });
    Promise.race([cloudInit(() => { if (Game.G) { Game.stop(); shut() } home(); toast('Progress loaded from your account') }), new Promise(r => setTimeout(r, 4000))]).then(() => { claim(); homeHud(); if (!$('.ov.on') && $('#shop').hidden) gift() });
  }
  return { toast, live, hud, tools, jam, won, onTap, onResize, go, home, shop, gift, boot, card, shut, speak };
})();
window.claude?.hot?.snapshot?.(() => S);
window.claude?.hot?.ready ? window.claude.hot.ready(UI.boot) : UI.boot(window.claude?.hot?.data ?? {});
