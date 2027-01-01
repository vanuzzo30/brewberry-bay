/* Brewberry Bay: all the SVG drawing. People, hair, hats, pets, window views, the cafe inside and out. */
(function () {
  const O = '#3b2433';
  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const p = hx(a), q = hx(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join('') };
  const dk = (c, t = .22) => mix(c, '#2a1230', t), lt = (c, t = .35) => mix(c, '#ffffff', t);
  const f = n => Math.round(n * 10) / 10;
  let uid = 0; const nid = p => p + (++uid);

  /* ---------- drinks ---------- */
  const DRINKS = [
    { name: 'Strawberry latte', c: '#ff5f9e', s: 'heart' },
    { name: 'Matcha', c: '#5dbb3f', s: 'leaf' },
    { name: 'Blueberry cooler', c: '#2f86f6', s: 'drop' },
    { name: 'Honey macchiato', c: '#ffbf1f', s: 'star' },
    { name: 'Taro milk', c: '#9a5bea', s: 'moon' },
    { name: 'Mocha', c: '#8f5a3c', s: 'bean' },
    { name: 'Cherry fizz', c: '#e5332f', s: 'cherry' },
    { name: 'Mint frappe', c: '#14bfae', s: 'gem' },
  ];
  /* symbols drawn in a -5..5 box, shared by SVG and canvas (Path2D) */
  const SYM = {
    heart: 'M0 4.6C-6.4 .2 -4.8 -4.4 -2.3 -4.4C-.9 -4.4 0 -3.2 0 -2.4C0 -3.2 .9 -4.4 2.3 -4.4C4.8 -4.4 6.4 .2 0 4.6Z',
    leaf: 'M-4 4.4C-5.2 -2 -1 -5 4.6 -4.6C5 1 2 5 -3 3.4L-4 4.4ZM-2.6 3L2 -2',
    drop: 'M0 -5C3.4 -1 4.2 .6 4.2 1.9A4.2 3.5 0 0 1 -4.2 1.9C-4.2 .6 -3.4 -1 0 -5Z',
    star: 'M0 -5L1.5 -1.7L5 -1.4L2.3 .9L3.2 4.4L0 2.5L-3.2 4.4L-2.3 .9L-5 -1.4L-1.5 -1.7Z',
    moon: 'M2 -4.8A5 5 0 1 0 4.8 2A4.1 4.1 0 0 1 2 -4.8Z',
    bean: 'M-3.6 3.6C-6 1 -4 -3 -.5 -4.3C3 -5.4 5.6 -2.2 4.3 1C3 4.2 -1.2 6 -3.6 3.6ZM-3 3C-1 1.6 -2 0 0 -.6C2 -1.2 1.6 -2.8 3.4 -3.4',
    cherry: 'M-2.6 .2A2.5 2.5 0 1 0 -2.5 .2ZM2.7 .8A2.3 2.3 0 1 0 2.8 .8ZM-2.4 .4C-2 -2 0 -4 2.6 -4.8C2 -3 2.4 -1 2.8 .8C1.6 -1 1.4 -2.4 1.6 -3.4C0 -2.6 -1.4 -1 -2.4 .4Z',
    gem: 'M0 -5L4.4 0L0 5L-4.4 0Z',
  };
  const cupIcon = (c, x = 0, y = 0, s = 1) => {
    const d = DRINKS[c];
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><path d="M-8.5 -8L-6 9Q0 12 6 9L8.5 -8Z" fill="${d.c}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M3.4 -6L2.4 9.6Q4.6 9.6 6 9L8.5 -8Z" fill="${dk(d.c)}" opacity=".55"/><ellipse cx="0" cy="-8" rx="9.3" ry="4" fill="#fff" stroke="${O}" stroke-width="1.8"/><ellipse cx="0" cy="-8" rx="6.6" ry="2.4" fill="#f6dfc0"/><path d="${SYM[d.s]}" transform="translate(-.4 1.8) scale(.82)" fill="#fff" stroke="#fff" stroke-width=".5"/></g>`;
  };

  /* ---------- people ---------- */
  const SKINS = ['#ffe0c7', '#f9cba4', '#eab083', '#d2925f', '#b27545', '#8a5632', '#6a3f26', '#4b2c1c'];
  const arm = (pts, col, skin, long) => {
    const [a, b, c] = pts, d = `M${a}Q${b} ${c}`, m = `M${a}Q${[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]} ${[a[0] * .25 + b[0] * .5 + c[0] * .25, a[1] * .25 + b[1] * .5 + c[1] * .25]}`;
    return `<path d="${d}" stroke="${O}" stroke-width="15.5" stroke-linecap="round" fill="none"/><circle cx="${c[0]}" cy="${c[1]}" r="7.4" fill="${skin}" stroke="${O}" stroke-width="2.2"/><path d="${d}" stroke="${long ? col : skin}" stroke-width="11" stroke-linecap="${long ? 'butt' : 'round'}" fill="none"/>${long ? '' : `<path d="${m}" stroke="${O}" stroke-width="15.5" fill="none"/><path d="${m}" stroke="${col}" stroke-width="12" fill="none"/>`}<circle cx="${a[0]}" cy="${a[1]}" r="5.6" fill="${col}"/>`;
  };
  const TORSO = 'M-29 6L-28 -24C-28 -43 -17 -51 -8 -53L8 -53C17 -51 28 -43 28 -24L29 6Z';
  function topArt(t, skin) {
    const id = nid('tp'), a = t.a, b = t.b || '#ffffff'; let p = '';
    const neck = `<path d="M-8 -54Q0 -42 8 -54L8 -58L-8 -58Z" fill="${skin}"/><path d="M-9 -53Q0 -41 9 -53" fill="none" stroke="${O}" stroke-width="1.8"/>`;
    switch (t.t) {
      case 'stripes': p = [-44, -33, -22, -11, 0].map(y => `<rect x="-32" y="${y}" width="64" height="5.4" fill="${b}"/>`).join('') + neck; break;
      case 'polka': for (let y = -46; y < 6; y += 11) for (let x = -30 + (y % 2 ? 0 : 6); x < 32; x += 12) p += `<circle cx="${x + ((y + 46) / 11 % 2 ? 6 : 0)}" cy="${y}" r="2.6" fill="${b}"/>`; p += neck; break;
      case 'hawaii': for (const [x, y] of [[-20, -32], [18, -36], [-8, -18], [20, -12], [-22, -6], [4, -2], [2, -36]]) p += `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-3.6" rx="2.4" ry="3.4" transform="rotate(${r})" fill="${b}"/>`).join('')}<circle r="1.6" fill="#ffd23f"/></g>`; p += `<path d="M0 -44V6" stroke="${O}" stroke-width="1.4"/><path d="M-9 -54L0 -42L-12 -36L-17 -50ZM9 -54L0 -42L12 -36L17 -50Z" fill="${lt(a, .2)}" stroke="${O}" stroke-width="1.6"/><path d="M-7 -56L0 -43L7 -56Z" fill="${skin}"/>`; break;
      case 'hoodie': p = `<path d="M-19 -52Q0 -26 19 -52L12 -58L-12 -58Z" fill="${dk(a, .15)}" stroke="${O}" stroke-width="1.8"/><path d="M-8 -56Q0 -42 8 -56Z" fill="${skin}"/><path d="M-5 -42V-28M5 -42V-28" stroke="${b}" stroke-width="2.2" stroke-linecap="round"/><path d="M-15 -14H15L18 4H-18Z" fill="${dk(a, .12)}" stroke="${O}" stroke-width="1.4"/>`; break;
      case 'overalls': p = `<path d="M-16 -30H16V-16L29 -8V8H-29V-8L-16 -16Z" fill="${b}" stroke="${O}" stroke-width="1.8"/><path d="M-15 -30L-19 -52M15 -30L19 -52" stroke="${O}" stroke-width="8"/><path d="M-15 -30L-19 -52M15 -30L19 -52" stroke="${b}" stroke-width="5"/><circle cx="-14" cy="-27" r="2.4" fill="#ffd23f"/><circle cx="14" cy="-27" r="2.4" fill="#ffd23f"/><rect x="-8" y="-24" width="16" height="10" rx="2" fill="none" stroke="${dk(b)}" stroke-width="1.5"/>` + neck; break;
      case 'suit': p = `<path d="M-10 -54L0 -16L10 -54Z" fill="#fff" stroke="${O}" stroke-width="1.4"/><path d="M-3 -46H3L4.6 -24L0 -18L-4.6 -24Z" fill="${b}" stroke="${O}" stroke-width="1.3"/><path d="M-10 -55L-18 -44L-12 -38L0 -14L-3 6M10 -55L18 -44L12 -38L0 -14" fill="none" stroke="${O}" stroke-width="1.8"/><path d="M-7 -56L0 -47L7 -56Z" fill="${skin}"/>`; break;
      case 'sailor': p = `<path d="M-22 -50L0 -26L22 -50L9 -56L-9 -56Z" fill="${b}" stroke="${O}" stroke-width="1.8"/><path d="M-17 -49L0 -31L17 -49" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M-8 -56L0 -43L8 -56Z" fill="${skin}"/><path d="M-9 -24L0 -29L9 -24L6 -16L0 -25L-6 -16Z" fill="#e5332f" stroke="${O}" stroke-width="1.4"/>`; break;
      case 'cardigan': p = `<path d="M-9 -54L0 -24L9 -54Z" fill="${b}" stroke="${O}" stroke-width="1.5"/><path d="M0 -24V6" stroke="${O}" stroke-width="1.6"/>${[-17, -8, 1].map(y => `<circle cx="5" cy="${y}" r="2" fill="${b}" stroke="${O}"/>`).join('')}<path d="M-7 -56Q0 -46 7 -56Z" fill="${skin}"/>` + (t.pearls ? [-9, -6, -3, 0, 3, 6, 9].map(x => `<circle cx="${x}" cy="${-51 + (9 - Math.abs(x)) * .7}" r="2" fill="#fff" stroke="${O}" stroke-width=".8"/>`).join('') : ''); break;
      case 'scrubs': p = `<path d="M-9 -54L0 -36L9 -54Z" fill="${skin}" stroke="${O}" stroke-width="1.8"/><rect x="8" y="-30" width="13" height="12" rx="2" fill="${dk(a, .12)}" stroke="${O}" stroke-width="1.3"/><path d="M12 -32V-25" stroke="${b}" stroke-width="2"/>`; break;
      case 'puffer': p = [-38, -25, -12, 1].map(y => `<path d="M-32 ${y}Q0 ${y + 5} 32 ${y}" stroke="${dk(a, .3)}" stroke-width="1.8" fill="none"/>`).join('') + `<path d="M0 -52V8" stroke="${b}" stroke-width="2.4"/><path d="M-13 -58H13V-47H-13Z" fill="${lt(a, .15)}" stroke="${O}" stroke-width="1.8"/>`; break;
      case 'stars': for (const [x, y, s] of [[-17, -34, .8], [14, -38, .6], [-3, -24, 1], [19, -18, .8], [-20, -10, .6], [6, -6, .7]]) p += `<path d="${SYM.star}" transform="translate(${x} ${y}) scale(${s})" fill="${b}"/>`; p += neck; break;
      case 'turtle': p = `<path d="M-10 -60H10V-50Q0 -45 -10 -50Z" fill="${lt(a, .12)}" stroke="${O}" stroke-width="1.8"/>`; break;
      case 'heart': p = `<path d="${SYM.heart}" transform="translate(0 -24) scale(2)" fill="${b}" stroke="${O}" stroke-width=".7"/>` + neck; break;
      case 'scarf': p = `<path d="M-13 -58Q0 -44 13 -58L15 -49Q0 -38 -15 -49Z" fill="${b}" stroke="${O}" stroke-width="1.8"/><path d="M6 -46L12 -18L2 -18L0 -44Z" fill="${b}" stroke="${O}" stroke-width="1.8"/><path d="M3 -23H11" stroke="${O}" stroke-width="1"/>`; break;
      default: p = neck;
    }
    return `<clipPath id="${id}"><path d="${TORSO}"/></clipPath><rect x="-8" y="-64" width="16" height="14" fill="${dk(skin, .12)}" stroke="${O}" stroke-width="2"/><path d="${TORSO}" fill="${a}" stroke="${O}" stroke-width="2.6"/><g clip-path="url(#${id})">${p}<path d="M14 -54C26 -36 20 -12 20 8H34V-54Z" fill="#2a1230" opacity=".13"/></g>`;
  }
  const APRON = {
    plain: () => '', stripes: a => [-16, -8, 0, 8, 16].map(x => `<rect x="${x - 1.7}" y="-46" width="3.4" height="80" fill="${lt(a, .55)}"/>`).join(''),
    gingham: a => [-20, -12, -4, 4, 12].map(x => `<rect x="${x}" y="-46" width="4" height="80" fill="#fff" opacity=".45"/>`).join('') + [-38, -30, -22, -14, -6, 2, 10, 18].map(y => `<rect x="-26" y="${y}" width="52" height="4" fill="#fff" opacity=".45"/>`).join(''),
    polka: a => { let s = ''; for (let y = -38, k = 0; y < 30; y += 7, k++)for (let x = -22 + (k % 2) * 4.5; x < 24; x += 9) s += `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`; return s },
    galaxy: () => { let s = '<circle cx="-8" cy="-10" r="14" fill="#7a3fb8" opacity=".6"/><circle cx="10" cy="-26" r="10" fill="#2f6fd0" opacity=".6"/>'; for (let i = 0; i < 16; i++)s += `<circle cx="${(i * 37 % 42) - 21}" cy="${(i * 23 % 56) - 40}" r="${i % 3 ? .8 : 1.4}" fill="#fff"/>`; return s },
    hearts: a => [[-12, -30], [8, -34], [-2, -18], [14, -12], [-15, -8]].map(([x, y]) => `<path d="${SYM.heart}" transform="translate(${x} ${y}) scale(.7)" fill="${lt(a, .6)}"/>`).join(''),
  };
  function apronArt(ap, legs) {
    const id = nid('ap'), b = legs ? 24 : 7, d = `M-13 -43H13Q14 -26 23 -20L25 ${b}Q0 ${b + 6} -25 ${b}L-23 -20Q-14 -26 -13 -43Z`;
    return `<path d="M-12 -42L-9 -55M12 -42L9 -55" stroke="${O}" stroke-width="6.4"/><path d="M-12 -42L-9 -55M12 -42L9 -55" stroke="${dk(ap.a, .18)}" stroke-width="3.2"/><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${ap.a}" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/><g clip-path="url(#${id})">${(APRON[ap.p] || APRON.plain)(ap.a)}<path d="M9 -44C18 -24 15 0 16 ${b + 8}H30V-44Z" fill="#2a1230" opacity=".12"/></g><path d="M-11 -12H11V-1Q0 4 -11 -1Z" fill="${lt(ap.a, .18)}" stroke="${O}" stroke-width="1.7"/><path d="${SYM[ap.s || 'bean']}" transform="translate(0 -28) scale(1.05)" fill="#fff" stroke="${O}" stroke-width=".9"/>`;
  }
  /* hair is drawn round the head centre (0,0), head is about 25 wide each side */
  const HAIR = {
    bald: [() => '', () => ''],
    short: [h => `<path d="M-27 2C-32 -26 -14 -34 2 -33C22 -33 31 -18 27 2Z" fill="${h}"/>`, h => `<path d="M-26 -1C-30 -27 -12 -35 4 -33C22 -32 29 -19 26 -1C23 -6 22 -11 20 -15C10 -11 -2 -12 -9 -19C-12 -13 -20 -10 -22 -7C-24 -5 -25 -3 -26 -1Z" fill="${h}"/>`],
    spiky: [() => '', h => `<path d="M-26 0L-33 -14L-25 -14L-30 -29L-18 -24L-16 -39L-6 -29L2 -43L8 -29L20 -37L20 -24L32 -27L25 -13L32 -10L26 0C23 -9 18 -14 12 -16L6 -11L0 -17L-7 -11L-12 -16C-19 -13 -24 -8 -26 0Z" fill="${h}"/>`],
    buzz: [() => '', h => `<path d="M-25 -5C-27 -24 -12 -29 0 -29C12 -29 27 -24 25 -5C22 -13 16 -16 0 -17C-16 -16 -22 -13 -25 -5Z" fill="${h}" opacity=".85"/>`],
    bob: [h => `<path d="M-28 20C-36 -2 -31 -34 0 -35C31 -34 36 -2 28 20C20 25 12 22 10 18H-10C-12 22 -20 25 -28 20Z" fill="${h}"/>`, h => `<path d="M-26 4C-30 -27 -14 -34 0 -34C14 -34 30 -27 26 4C23 -4 22 -9 20 -13L-20 -13C-22 -9 -23 -4 -26 4Z" fill="${h}"/><path d="M-10 -14V-22M0 -14V-24M10 -14V-22" stroke="${dk(h)}" stroke-width="1.5"/>`],
    long: [h => `<path d="M-29 44C-38 10 -35 -35 0 -36C35 -35 38 10 29 44C20 48 14 44 12 38H-12C-14 44 -20 48 -29 44Z" fill="${h}"/>`, h => `<path d="M-26 8C-30 -24 -16 -35 1 -35C18 -35 30 -24 26 8C24 -4 20 -12 8 -23C0 -14 -18 -10 -22 -4C-24 0 -25 4 -26 8Z" fill="${h}"/>`],
    wavy: [h => `<path d="M-27 46C-38 40 -28 30 -35 20C-41 10 -31 4 -34 -8C-35 -28 -18 -37 0 -37C18 -37 35 -28 34 -8C31 4 41 10 35 20C28 30 38 40 27 46C18 50 12 40 10 34H-10C-12 40 -18 50 -27 46Z" fill="${h}"/>`, h => `<path d="M-26 6C-32 -22 -15 -36 2 -36C20 -35 31 -22 26 6C25 -6 18 -14 14 -23C6 -12 -8 -14 -14 -8C-20 -4 -24 0 -26 6Z" fill="${h}"/><path d="M14 -23C10 -28 2 -30 -4 -29" stroke="${dk(h)}" stroke-width="1.6" fill="none"/>`],
    pony: [h => `<path d="M18 -26C40 -34 48 -12 40 6C38 16 44 24 34 30C26 24 30 12 28 2Z" fill="${h}"/><path d="M-27 2C-32 -26 -14 -34 2 -33C22 -33 31 -18 27 2Z" fill="${h}"/>`, h => `<path d="M-26 0C-30 -26 -14 -34 1 -34C17 -34 30 -26 26 0C24 -9 19 -15 11 -19C2 -12 -14 -14 -20 -9C-23 -7 -25 -4 -26 0Z" fill="${h}"/><circle cx="24" cy="-24" r="4.6" fill="#ff5f9e"/>`],
    bun: [h => `<circle cx="0" cy="-37" r="12.5" fill="${h}"/><path d="M-27 2C-32 -26 -14 -34 2 -33C22 -33 31 -18 27 2Z" fill="${h}"/>`, h => `<path d="M-26 0C-30 -26 -14 -33 0 -33C14 -33 30 -26 26 0C23 -11 14 -19 0 -19C-14 -19 -23 -11 -26 0Z" fill="${h}"/><path d="M-9 -38Q0 -30 9 -38" stroke="${dk(h)}" stroke-width="1.6" fill="none"/>`],
    pigtails: [h => `<path d="M-26 -14C-44 -20 -50 0 -42 16C-38 24 -32 18 -32 8ZM26 -14C44 -20 50 0 42 16C38 24 32 18 32 8Z" fill="${h}"/><path d="M-27 2C-32 -26 -14 -34 2 -33C22 -33 31 -18 27 2Z" fill="${h}"/>`, h => `<path d="M-26 0C-30 -26 -14 -34 0 -34C14 -34 30 -26 26 0C24 -8 20 -12 16 -15L6 -12L0 -20L-6 -12L-16 -15C-20 -12 -24 -8 -26 0Z" fill="${h}"/><circle cx="-28" cy="-12" r="4.4" fill="#ffbf1f"/><circle cx="28" cy="-12" r="4.4" fill="#ffbf1f"/>`],
    afro: [h => `<path d="M-36 8C-50 2 -48 -18 -38 -24C-38 -40 -20 -50 -8 -46C2 -54 20 -50 26 -42C42 -38 46 -22 40 -14C48 -4 42 8 34 10Z" fill="${h}"/>`, h => `<path d="M-27 2C-31 -14 -28 -28 0 -29C28 -28 31 -14 27 2C25 -6 23 -10 19 -12C15 -9 12 -11 10 -15C6 -12 2 -13 0 -16C-3 -12 -7 -13 -10 -15C-12 -10 -16 -10 -19 -12C-23 -10 -25 -6 -27 2Z" fill="${h}"/>`],
    curly: [h => [[-28, -8, 10], [-30, 8, 9], [-27, 20, 8], [28, -8, 10], [30, 8, 9], [27, 20, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${h}"/>`).join(''), h => `<path d="M-26 -6C-36 -10 -32 -24 -24 -24C-24 -36 -10 -38 -4 -33C2 -41 16 -38 18 -30C28 -32 34 -18 27 -14C31 -8 27 -4 25 -4C23 -12 15 -8 12 -14C8 -9 0 -10 -2 -15C-6 -8 -14 -9 -15 -14C-18 -8 -24 -10 -26 -6Z" fill="${h}"/>`],
    mohawk: [() => '', h => `<path d="M-9 -20C-16 -38 -8 -52 6 -50C2 -44 14 -46 16 -38C10 -38 14 -28 9 -20C4 -24 -4 -24 -9 -20Z" fill="${h}"/><path d="M-25 -6C-27 -16 -22 -23 -15 -25L-12 -19C-18 -16 -22 -12 -25 -6ZM25 -6C27 -16 22 -23 15 -25L12 -19C18 -16 22 -12 25 -6Z" fill="${h}" opacity=".6"/>`],
    quiff: [() => '', h => `<path d="M-26 0C-31 -18 -28 -28 -18 -30C-16 -44 10 -50 26 -36C34 -28 26 -24 24 -20C27 -14 27 -6 26 0C24 -6 22 -11 19 -14C6 -14 -8 -14 -16 -20C-18 -14 -24 -8 -26 0Z" fill="${h}"/><path d="M-14 -30C-4 -38 10 -40 20 -34" stroke="${lt(h, .25)}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`],
    braids: [h => `${[-1, 1].map(s => [4, 15, 26, 36].map((y, i) => `<ellipse cx="${s * (29 + (i % 2))}" cy="${y}" rx="${7 - i * .6}" ry="7" fill="${h}"/>`).join('')).join('')}<path d="M-27 2C-32 -26 -14 -34 2 -33C22 -33 31 -18 27 2Z" fill="${h}"/>`, h => `<path d="M-26 2C-31 -26 -14 -34 0 -34C14 -34 31 -26 26 2C24 -10 12 -14 0 -28C-12 -14 -24 -10 -26 2Z" fill="${h}"/><circle cx="-29" cy="43" r="3.4" fill="#14bfae"/><circle cx="29" cy="43" r="3.4" fill="#14bfae"/>`],
  };
  const HATS = {
    none: () => '',
    visor: c => `<path d="M-27 -14C-26 -24 26 -24 27 -14L26 -8H-26Z" fill="${c || '#2fa7b5'}"/><path d="M-27 -10C-10 -18 24 -16 38 -4C24 -2 -6 -6 -27 -6Z" fill="${dk(c || '#2fa7b5', .12)}"/>`,
    cap: c => `<path d="M-27 -10C-28 -34 -12 -39 0 -39C14 -39 28 -34 27 -10Z" fill="${c || '#ff6b6b'}"/><path d="M-4 -13C14 -18 36 -14 44 -6C30 -4 8 -6 -4 -8Z" fill="${dk(c || '#ff6b6b', .15)}"/><circle cx="0" cy="-39" r="3" fill="#fff"/><path d="${SYM.bean}" transform="translate(-2 -25) scale(1.1)" fill="#fff" stroke-width=".8"/>`,
    beret: c => `<path d="M-30 -14C-40 -32 -10 -46 14 -40C36 -36 38 -20 27 -14C10 -20 -12 -20 -30 -14Z" fill="${c || '#c8324f'}"/><path d="M2 -41Q6 -48 2 -50" fill="none" stroke-width="3"/>`,
    beanie: c => `<path d="M-26 -12C-28 -36 -12 -42 0 -42C12 -42 28 -36 26 -12Z" fill="${c || '#ffbf1f'}"/><path d="M-12 -40V-20M0 -42V-20M12 -40V-20" stroke-width="1.3" fill="none"/><rect x="-28" y="-20" width="56" height="11" rx="5" fill="${lt(c || '#ffbf1f', .3)}"/>`,
    pom: () => `<circle cx="0" cy="-45" r="8" fill="#fff"/><path d="M-26 -12C-28 -36 -12 -42 0 -42C12 -42 28 -36 26 -12Z" fill="#e5332f"/><path d="M-22 -28L-14 -34L-6 -27L2 -34L10 -27L18 -34L23 -28" stroke="#fff" stroke-width="2.4" fill="none"/><rect x="-29" y="-21" width="58" height="12" rx="6" fill="#fff"/>`,
    chef: () => `<path d="M-22 -14V-26C-38 -30 -30 -50 -16 -46C-12 -58 12 -58 16 -46C30 -50 38 -30 22 -26V-14Q0 -20 -22 -14Z" fill="#fff"/><path d="M-10 -24V-34M0 -25V-36M10 -24V-34" stroke="#cfc4d6" stroke-width="2"/>`,
    sunhat: () => `<ellipse cx="0" cy="-15" rx="46" ry="10" fill="#ffdf8c"/><path d="M-22 -17C-22 -40 -12 -43 0 -43C12 -43 22 -40 22 -17Q0 -11 -22 -17Z" fill="#ffe9ab"/><path d="M-22 -23Q0 -16 22 -23V-16Q0 -10 -22 -16Z" fill="#ff5f9e"/>`,
    bucket: c => `<path d="M-20 -36Q0 -43 20 -36L26 -17H-26Z" fill="${c || '#5dbb3f'}"/><path d="M-26 -19H26L35 -6Q0 -14 -35 -6Z" fill="${lt(c || '#5dbb3f', .2)}"/>`,
    captain: () => `<path d="M-27 -16C-40 -34 -20 -45 0 -45C20 -45 40 -34 27 -16Z" fill="#fff"/><path d="M-27 -19Q0 -25 27 -19V-10Q0 -16 -27 -10Z" fill="#23407a"/><path d="M-22 -10Q0 -16 22 -10Q0 -2 -22 -10Z" fill="#1c1c2a"/><path d="M0 -36V-27M-4 -33H4M-5 -30Q0 -24 5 -30" stroke="#ffbf1f" stroke-width="2.2" fill="none"/>`,
    crown: () => `<path d="M-22 -16L-27 -40L-12 -29L0 -46L12 -29L27 -40L22 -16Q0 -22 -22 -16Z" fill="#ffcf33"/><circle cx="0" cy="-26" r="3.4" fill="#e5332f"/><circle cx="-13" cy="-23" r="2.4" fill="#2f86f6"/><circle cx="13" cy="-23" r="2.4" fill="#14bfae"/>`,
    cat: () => `<path d="M-25 -16L-29 -42L-9 -31ZM25 -16L29 -42L9 -31Z" fill="#4b4058"/><path d="M-22 -22L-25 -35L-14 -29ZM22 -22L25 -35L14 -29Z" fill="#ff9dc2"/><path d="M-27 -12C-24 -34 24 -34 27 -12" fill="none" stroke-width="6"/><path d="M-27 -12C-24 -34 24 -34 27 -12" fill="none" stroke="#4b4058" stroke-width="3"/>`,
    phones: () => `<path d="M-29 2C-34 -48 34 -48 29 2" fill="none" stroke-width="8"/><path d="M-29 2C-34 -48 34 -48 29 2" fill="none" stroke="#9a5bea" stroke-width="4"/><rect x="-36" y="-8" width="12" height="20" rx="6" fill="#9a5bea"/><rect x="24" y="-8" width="12" height="20" rx="6" fill="#9a5bea"/>`,
    flowers: () => `<path d="M-26 -12C-22 -32 22 -32 26 -12" stroke="#5dbb3f" stroke-width="5" fill="none"/>${[[-23, -18, '#ff5f9e'], [-12, -27, '#ffbf1f'], [0, -30, '#fff'], [12, -27, '#9a5bea'], [23, -18, '#ff7a59']].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(r => `<circle cx="0" cy="-4.2" r="3.6" transform="rotate(${r})" fill="${c}" stroke-width="1.2"/>`).join('')}<circle r="2.4" fill="#ffd23f" stroke-width="1"/></g>`).join('')}`,
    frog: () => `<path d="M-28 -8C-32 -36 -14 -40 0 -40C14 -40 32 -36 28 -8Q0 -18 -28 -8Z" fill="#74c94f"/><circle cx="-15" cy="-39" r="9" fill="#74c94f"/><circle cx="15" cy="-39" r="9" fill="#74c94f"/><circle cx="-15" cy="-40" r="5.4" fill="#fff"/><circle cx="15" cy="-40" r="5.4" fill="#fff"/><circle cx="-14" cy="-39" r="2.6" fill="${O}" stroke="none"/><circle cx="14" cy="-39" r="2.6" fill="${O}" stroke="none"/><path d="M-10 -25Q0 -19 10 -25" fill="none"/>`,
    tophat: () => `<ellipse cx="0" cy="-17" rx="36" ry="7" fill="#2f2540"/><path d="M-20 -18L-23 -54Q0 -60 23 -54L20 -18Q0 -12 -20 -18Z" fill="#3d3054"/><path d="M-21 -28Q0 -22 21 -28L20 -18Q0 -12 -20 -18Z" fill="#14bfae"/>`,
    witch: () => `<ellipse cx="0" cy="-15" rx="42" ry="8" fill="#4a2d73"/><path d="M-22 -17Q-8 -44 14 -66Q16 -56 24 -52Q14 -46 22 -17Q0 -9 -22 -17Z" fill="#5d3a90"/><path d="M-20 -24Q0 -16 20 -24L22 -17Q0 -9 -22 -17Z" fill="#ff8a2b"/><rect x="-5" y="-22" width="10" height="9" fill="none" stroke="#ffd23f" stroke-width="2.4"/>`,
    helmet: () => `<path d="M-29 -9C-33 -38 -14 -44 0 -44C14 -44 33 -38 29 -9Q0 -17 -29 -9Z" fill="#14bfae"/><path d="M-14 -38C-18 -30 -18 -20 -17 -14M0 -42V-15M14 -38C18 -30 18 -20 17 -14" fill="none" stroke="#fff" stroke-width="4"/>`,
    wrap: c => `<path d="M-31 46C-38 10 -36 -37 0 -38C36 -37 38 10 31 46Q16 54 0 50Q-16 54 -31 46ZM0 -24C-15 -24 -22 -12 -22 2C-22 18 -12 27 0 27C12 27 22 18 22 2C22 -12 15 -24 0 -24Z" fill-rule="evenodd" fill="${c || '#2fa7b5'}"/><path d="M-30 30Q0 44 26 24" fill="none" stroke="${dk(c || '#2fa7b5', .2)}" stroke-width="2"/>`,
    cup: () => `<path d="M-15 -18L-20 -50Q0 -57 20 -50L15 -18Q0 -13 -15 -18Z" fill="#ff5f9e"/><ellipse cx="0" cy="-50" rx="22" ry="6" fill="#fff"/><path d="M-12 -52Q-10 -66 2 -66Q14 -66 12 -52Q0 -47 -12 -52Z" fill="#fff"/><path d="${SYM.heart}" transform="translate(0 -34) scale(1.7)" fill="#fff" stroke-width=".8"/>`,
  };
  const FACE = {
    none: () => '',
    round: () => `<g fill="#ffffff44" stroke-width="2.3"><circle cx="-9" cy="0" r="9.6"/><circle cx="9" cy="0" r="9.6"/><path d="M-18 -2L-25 -4M18 -2L25 -4" fill="none"/></g>`,
    square: () => `<g fill="#ffffff44" stroke="#c8324f" stroke-width="2.8"><rect x="-19" y="-8" width="17" height="15" rx="4"/><rect x="2" y="-8" width="17" height="15" rx="4"/><path d="M-2 -2H2M-19 -3L-25 -5M19 -3L25 -5"/></g>`,
    shades: () => `<path d="M-21 -8H21L20 2C18 9 6 10 3 1L0 -2L-3 1C-6 10 -18 9 -20 2Z" fill="#2b2140"/><path d="M-16 -4L-11 3M7 -4L12 3" stroke="#8c7bd0" stroke-width="2.4"/>`,
    stars: () => `<g fill="#ffd23f" stroke-width=".7"><path d="${SYM.star}" transform="translate(-9.5 0) scale(2.35)"/><path d="${SYM.star}" transform="translate(9.5 0) scale(2.35)"/></g><circle cx="-9" cy="0" r="4.6" fill="#3a2450" stroke="none"/><circle cx="9" cy="0" r="4.6" fill="#3a2450" stroke="none"/>`,
    hearts: () => `<g fill="#ff5f9e" stroke-width=".8"><path d="${SYM.heart}" transform="translate(-9.5 1) scale(2.1)"/><path d="${SYM.heart}" transform="translate(9.5 1) scale(2.1)"/></g><path d="M-14 -3L-10 2M6 -3L10 2" stroke="#fff" stroke-width="2" fill="none"/>`,
    freckles: () => `<g fill="#b5683f" stroke="none">${[[-16, 9], [-12, 11], [-19, 12], [16, 9], [12, 11], [19, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4"/>`).join('')}</g>`,
    mustache: h => `<path d="M0 11C-4 7 -12 8 -17 14C-10 18 -3 17 0 13C3 17 10 18 17 14C12 8 4 7 0 11Z" fill="${h}"/>`,
    curl: h => `<path d="M0 12C-5 8 -12 14 -18 9C-20 6 -23 9 -20 13C-14 19 -4 17 0 13C4 17 14 19 20 13C23 9 20 6 18 9C12 14 5 8 0 12Z" fill="${h}"/>`,
    beard: h => `<path d="M-25 0C-28 30 -12 36 0 36C12 36 28 30 25 0C22 8 18 11 12 11C6 7 -6 7 -12 11C-18 11 -22 8 -25 0ZM-7 17Q0 14 7 17Q0 24 -7 17Z" fill-rule="evenodd" fill="${h}"/>`,
    hoops: () => `<g fill="none" stroke="#ffbf1f" stroke-width="2.6"><circle cx="-27" cy="14" r="5"/><circle cx="27" cy="14" r="5"/></g>`,
    bandana: () => `<path d="M-24 8Q0 2 24 8Q20 26 0 32Q-20 26 -24 8Z" fill="#e5332f"/>${[[-10, 14], [2, 12], [12, 16], [-3, 22], [7, 23]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff" stroke="none"/>`).join('')}`,
    monocle: () => `<circle cx="9" cy="0" r="10" fill="#ffffff44" stroke="#e0a021" stroke-width="2.8"/><path d="M18 5Q24 20 18 34" stroke="#e0a021" stroke-width="1.6" fill="none"/>`,
  };
  const MOUTH = {
    smile: '<path d="M-7 13Q0 19 7 13" fill="none" stroke-width="2.3"/>',
    happy: '<path d="M-9 11Q0 13 9 11Q8 23 0 23Q-8 23 -9 11Z" fill="#8c2340" stroke-width="2"/><path d="M-5 19Q0 15 5 19Q3 22.4 0 22.4Q-3 22.4 -5 19Z" fill="#ff7d93" stroke="none"/>',
    flat: '<path d="M-6 16Q0 13 6 15" fill="none" stroke-width="2.3"/>',
    oops: '<ellipse cx="0" cy="17" rx="4.6" ry="5.4" fill="#8c2340" stroke-width="2"/>',
  };
  function eyes(mood, lash) {
    if (mood === 'happy') return `<path d="M-15 1Q-9 -8 -3 1M3 1Q9 -8 15 1" fill="none" stroke-width="2.8"/>`;
    const py = mood === 'flat' ? -1 : 0;
    return `<g class="blink"><ellipse cx="-8.6" cy="-1" rx="7.4" ry="9" fill="#fff" stroke-width="1.9"/><ellipse cx="8.6" cy="-1" rx="7.4" ry="9" fill="#fff" stroke-width="1.9"/><g stroke="none" fill="${O}"><ellipse cx="-7" cy="${py}" rx="3.6" ry="4.6"/><ellipse cx="7" cy="${py}" rx="3.6" ry="4.6"/></g><g stroke="none" fill="#fff"><circle cx="-5.8" cy="${py - 2}" r="1.4"/><circle cx="8.2" cy="${py - 2}" r="1.4"/></g>${mood === 'flat' ? `<path d="M-17 -6L-1 -5V-11H-17ZM17 -6L1 -5V-11H17Z" fill="var(--sk)" stroke="none"/><path d="M-16 -5.6H-1.4M16 -5.6H1.4" stroke-width="2"/>` : ''}</g>${lash ? `<path d="M-15 -5L-20 -8M-15.6 -1L-21 -2M15 -5L20 -8M15.6 -1L21 -2" stroke-width="2"/>` : ''}`;
  }
  /* o: skin(index or hex) hair hairc hat hatc face top apron lash mood legs wave hold(drink) */
  function person(o) {
    const sk = typeof o.skin === 'number' ? SKINS[o.skin] : o.skin || SKINS[1], h = o.hairc || '#5a3524', m = o.mood || 'smile', H = HAIR[o.hair] || HAIR.short, covers = ['wrap'].includes(o.hat), low = ['cap', 'beanie', 'pom', 'helmet', 'frog', 'captain', 'bucket', 'chef', 'tophat', 'witch', 'sunhat', 'cup'].includes(o.hat);
    const top = o.top || { t: 'tee', a: '#ff6b6b' }, long = ['hoodie', 'suit', 'cardigan', 'puffer', 'turtle', 'sailor', 'scarf', 'stars'].includes(top.t);
    const sc = o.kid ? .86 : 1, hy = -80;
    const legs = o.legs ? `<path d="M-20 0H20L21 44H3L0 18L-3 44H-21Z" fill="${o.pants || '#3f5f9a'}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-26 52C-27 42 -20 41 -14 42H-2V52ZM26 52C27 42 20 41 14 42H2V52Z" fill="${o.shoes || '#fff'}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>` : '';
    const up = o.wave || m === 'happy' && !o.hold;
    const aL = m === 'oops' ? arm([[-24, -38], [-44, -40], [-26, -62]], top.a, sk, long) : arm([[-24, -38], [-38, -18], [-21, -3]], top.a, sk, long);
    const aR = m === 'oops' ? arm([[24, -38], [44, -40], [26, -62]], top.a, sk, long) : up ? `<g class="${o.wave ? 'wave' : ''}">${arm([[24, -38], [44, -42], [42, -70]], top.a, sk, long)}</g>` : o.hold != null ? arm([[24, -38], [36, -14], [30, -24]], top.a, sk, long) : arm([[24, -38], [38, -18], [21, -3]], top.a, sk, long);
    const brow = m === 'oops' ? 'M-15 -14Q-9 -19 -4 -15M15 -14Q9 -19 4 -15' : m === 'flat' ? 'M-16 -13L-4 -11M16 -13L4 -11' : m === 'happy' ? 'M-15 -15Q-9 -20 -4 -16M15 -15Q9 -20 4 -16' : 'M-15 -13Q-9 -17 -4 -13M15 -13Q9 -17 4 -13';
    const hh = covers ? ['', ''] : [H[0](h), H[1](h)];
    return `<g class="person" style="--sk:${sk}" transform="scale(${sc})">${legs}<g transform="translate(0 ${hy})" stroke="${O}" stroke-width="2.3" stroke-linejoin="round">${hh[0]}</g>${topArt(top, sk)}${o.apron ? apronArt(o.apron, o.legs) : ''}${aL}${o.back ? '' : aR}
    <g class="head"><g transform="translate(0 ${hy})" stroke="${O}" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">${covers ? '' : `<circle cx="-25.5" cy="3" r="5.6" fill="${sk}"/><circle cx="25.5" cy="3" r="5.6" fill="${sk}"/>`}<path d="M0 -28C17 -28 26 -17 26 0C26 17 15 28 0 28C-15 28 -26 17 -26 0C-26 -17 -17 -28 0 -28Z" fill="${sk}"/><path d="M10 25C22 18 26 4 22 -12C17 8 14 18 2 26.6Z" fill="${dk(sk, .2)}" stroke="none" opacity=".45"/><g stroke="none" fill="#ff5a6e" opacity=".28"><ellipse cx="-17" cy="10" rx="5" ry="3.4"/><ellipse cx="17" cy="10" rx="5" ry="3.4"/></g>${o.face === 'beard' ? FACE.beard(h) : ''}${MOUTH[m]}${o.face && ['mustache', 'curl'].includes(o.face) ? FACE[o.face](h) : ''}<path d="M-1.5 5Q3.5 5 1.5 9" fill="none" stroke-width="1.9"/>${eyes(m, o.lash)}<path d="${brow}" fill="none" stroke="${dk(h, .35)}" stroke-width="2.8"/>${low ? `<g>${H[1](h)}</g>` : hh[1]}${o.face && !['beard', 'mustache', 'curl'].includes(o.face) ? (FACE[o.face] || FACE.none)(h) : ''}${(HATS[o.hat] || HATS.none)(o.hatc)}</g></g></g>`;
  }

  /* ---------- regulars ---------- */
  const PEOPLE = [
    { id: 'juniper', name: 'Juniper', fav: 1, day: 1, bio: 'Studies botany at the corner table. Has named every plant in the window.', o: { skin: 1, hair: 'bun', hairc: '#7a4326', face: 'round', top: { t: 'hoodie', a: '#4f9f6e', b: '#fff' }, lash: 1 } },
    { id: 'marlow', name: 'Captain Marlow', fav: 5, day: 1, bio: 'Retired from the ferry, still announces every arrival.', o: { skin: 1, hair: 'short', hairc: '#e8e4ea', face: 'beard', hat: 'captain', top: { t: 'suit', a: '#2c4a86', b: '#e5332f' } } },
    { id: 'bea', name: 'Bea', fav: 0, day: 1, bio: 'Seven and three quarters. Orders strawberry, extra strawberry.', o: { skin: 2, hair: 'pigtails', hairc: '#c8612a', kid: 1, face: 'freckles', top: { t: 'overalls', a: '#ffd23f', b: '#4a7fd0' }, lash: 1 } },
    { id: 'otis', name: 'Otis', fav: 3, day: 1, bio: 'Plays ukulele on the pier and tips in compliments and cash.', o: { skin: 5, hair: 'afro', hairc: '#2c1c1a', top: { t: 'hawaii', a: '#2fa7b5', b: '#ffe08a' } } },
    { id: 'pearl', name: 'Pearl', fav: 4, day: 3, bio: 'Has won the bay bake-off eleven times and will mention it.', o: { skin: 0, hair: 'bun', hairc: '#d9d3e2', face: 'square', top: { t: 'cardigan', a: '#a884d8', b: '#fff', pearls: 1 }, lash: 1 } },
    { id: 'dash', name: 'Dash', fav: 2, day: 5, bio: 'Bike courier. Fastest delivery in town, slowest at choosing a drink.', o: { skin: 3, hair: 'short', hairc: '#33221e', hat: 'helmet', top: { t: 'stripes', a: '#ff8a2b', b: '#fff' } } },
    { id: 'coral', name: 'Coral', fav: 7, day: 7, bio: 'Surf instructor. Leaves sand on everything.', o: { skin: 2, hair: 'wavy', hairc: '#f2c14e', face: 'shades', top: { t: 'hawaii', a: '#ff6f8f', b: '#fff' } } },
    { id: 'finch', name: 'Professor Finch', fav: 5, day: 9, bio: 'Writing a very long book about very small boats.', o: { skin: 1, hair: 'bald', hairc: '#8a8192', face: 'curl', hat: 'tophat', top: { t: 'suit', a: '#7a5a46', b: '#14bfae' } } },
    { id: 'noor', name: 'Noor', fav: 6, day: 11, bio: 'Paints the harbor every day. It is never the same blue twice.', o: { skin: 3, hair: 'bald', hat: 'wrap', hatc: '#e0567f', top: { t: 'turtle', a: '#3a3a5c' }, lash: 1 } },
    { id: 'gus', name: 'Gus', fav: 3, day: 13, bio: 'Fishes at dawn. The one that got away was huge, apparently.', o: { skin: 1, hair: 'short', hairc: '#b5532a', face: 'beard', hat: 'beanie', hatc: '#f2b705', top: { t: 'puffer', a: '#ffcb3d', b: '#3b2433' } } },
    { id: 'winnie', name: 'Winnie', fav: 1, day: 15, bio: 'Night shift nurse. Your first customer and your last one.', o: { skin: 6, hair: 'bob', hairc: '#221722', top: { t: 'scrubs', a: '#4fb8c4', b: '#fff' }, lash: 1 } },
    { id: 'ziggy', name: 'Ziggy', fav: 2, day: 17, bio: 'Drums on the counter until the order is up.', o: { skin: 0, hair: 'mohawk', hairc: '#ff4f8b', face: 'hoops', top: { t: 'stars', a: '#2b2140', b: '#ffd23f' } } },
    { id: 'mabel', name: 'Mabel', fav: 0, day: 19, bio: 'Florist next door. Trades tulips for lattes.', o: { skin: 4, hair: 'curly', hairc: '#4a2a1e', hat: 'flowers', top: { t: 'polka', a: '#ff9dc2', b: '#fff' }, lash: 1 } },
    { id: 'hugo', name: 'Hugo', fav: 7, day: 22, bio: 'Wears the frog hat. Will explain the frog hat.', o: { skin: 2, hair: 'short', hairc: '#3c2620', hat: 'frog', kid: 1, top: { t: 'stripes', a: '#74c94f', b: '#fff' } } },
    { id: 'ravi', name: 'Ravi', fav: 3, day: 25, bio: 'Runs the bakery. Secretly thinks your muffins are better.', o: { skin: 4, hair: 'quiff', hairc: '#1e1620', face: 'mustache', top: { t: 'scarf', a: '#fff', b: '#e5332f' } } },
    { id: 'celeste', name: 'Celeste', fav: 4, day: 28, bio: 'Looks after the lighthouse telescope. Knows when the comet is due.', o: { skin: 5, hair: 'long', hairc: '#2b2050', face: 'stars', top: { t: 'stars', a: '#4a2d73', b: '#fff' } } },
    { id: 'kit', name: 'Kit', fav: 6, day: 32, bio: 'Skates in, spins once, orders cherry, skates out.', o: { skin: 1, hair: 'spiky', hairc: '#14bfae', hat: 'phones', top: { t: 'hoodie', a: '#ff6b6b', b: '#fff' } } },
    { id: 'ines', name: 'Ines', fav: 7, day: 36, bio: 'Judges surf contests and crossword puzzles, both strictly.', o: { skin: 3, hair: 'braids', hairc: '#1f1519', hat: 'bucket', hatc: '#ffbf1f', top: { t: 'sailor', a: '#fff', b: '#2c4a86' }, lash: 1 } },
  ];
  const CRITIC = { id: 'crumb', name: 'Madame Crumb', fav: 5, day: 10, bio: 'The bay\'s toughest food critic. Visits every tenth day, pays triple.', o: { skin: 0, hair: 'bob', hairc: '#2b2140', hat: 'beret', hatc: '#7a1f3d', face: 'monocle', top: { t: 'scarf', a: '#3a2a4a', b: '#ffbf1f' }, lash: 1 } };

  /* ---------- pets, standing on 0,0 and about 40 tall ---------- */
  const g0 = `stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const ee = (x, y, d = 4.6) => `<g class="blink" stroke="none"><circle cx="${x - d}" cy="${y}" r="2.2" fill="${O}"/><circle cx="${x + d}" cy="${y}" r="2.2" fill="${O}"/><circle cx="${x - d + .7}" cy="${y - .8}" r=".8" fill="#fff"/><circle cx="${x + d + .7}" cy="${y - .8}" r=".8" fill="#fff"/></g>`;
  const PETS = {
    none: () => '',
    cat: () => `<g ${g0}><path class="tail" d="M12 -4C26 -4 26 -18 20 -24" fill="none" stroke-width="8"/><path class="tail" d="M12 -4C26 -4 26 -18 20 -24" fill="none" stroke="#ff9f43" stroke-width="4.4"/><path d="M-13 0C-16 -14 -8 -20 0 -20C8 -20 16 -14 13 0Z" fill="#ff9f43"/><path d="M-5 0C-6 -9 6 -9 5 0Z" fill="#fff3e0"/><path d="M-14 -24L-15 -39L-6 -34H6L15 -39L14 -24C14 -15 7 -13 0 -13C-7 -13 -14 -15 -14 -24Z" fill="#ffad5c"/><path d="M-3 -33V-29M0 -34V-29M3 -33V-29" stroke="#d9772b"/>${ee(0, -24)}<path d="M-1.5 -20.5H1.5L0 -19ZM0 -19Q-2 -16.5 -4 -18M0 -19Q2 -16.5 4 -18" fill="#ff5f9e" stroke-width="1.2"/></g>`,
    corgi: () => `<g ${g0}><path d="M-12 0C-15 -14 -8 -19 0 -19C8 -19 15 -14 12 0Z" fill="#e39a4b"/><path d="M-7 0C-9 -14 9 -14 7 0Z" fill="#fff"/><path d="M-13 -28L-18 -44L-6 -36ZM13 -28L18 -44L6 -36Z" fill="#e39a4b"/><path d="M-13 -31L-15 -39L-9 -35ZM13 -31L15 -39L9 -35Z" fill="#ffc9b0" stroke="none"/><path d="M-15 -24C-15 -36 -8 -38 0 -38C8 -38 15 -36 15 -24C15 -14 7 -11 0 -11C-7 -11 -15 -14 -15 -24Z" fill="#eda75a"/><path d="M0 -38C-3 -30 -8 -24 -7 -18C-5 -12 5 -12 7 -18C8 -24 3 -30 0 -38Z" fill="#fff" stroke="none"/>${ee(0, -25, 6.4)}<ellipse cx="0" cy="-20" rx="3" ry="2.2" fill="${O}"/><path d="M-4 -16Q0 -12 4 -16" fill="none" stroke-width="1.6"/><path d="M-2 -14.6Q0 -8 2 -14.6Z" fill="#ff7d93" stroke-width="1.2"/></g>`,
    parrot: () => `<g ${g0}><path d="M8 -6L18 10L6 4Z" fill="#2f86f6"/><path d="M-11 -2C-15 -20 -12 -38 0 -38C12 -38 15 -20 10 -2C5 3 -6 3 -11 -2Z" fill="#e5332f"/><path d="M4 -24C15 -24 16 -8 9 -2C3 -6 1 -16 4 -24Z" fill="#ffbf1f"/><path d="M9 -2C14 -10 14 -18 9 -22" fill="none" stroke="#2f86f6" stroke-width="4"/><ellipse cx="-4" cy="-28" rx="5.4" ry="6" fill="#fff"/><circle cx="-4" cy="-28" r="2.4" fill="${O}" stroke="none"/><path d="M-10 -27C-20 -28 -18 -16 -12 -17C-11 -20 -9 -22 -8 -23Z" fill="#4b4058"/><path d="M0 -38Q2 -46 8 -46Q4 -42 5 -37" fill="#e5332f"/></g>`,
    penguin: () => `<g ${g0}><path d="M-10 1H-2M2 1H10" stroke="#ff8a2b" stroke-width="5"/><path d="M-14 -2C-18 -24 -12 -40 0 -40C12 -40 18 -24 14 -2C8 2 -8 2 -14 -2Z" fill="#3a4a7a"/><path d="M-9 -2C-12 -18 -8 -30 0 -28C8 -30 12 -18 9 -2C4 1 -4 1 -9 -2Z" fill="#fff" stroke="none"/><path d="M-14 -20L-21 -8L-14 -8M14 -20L21 -8L14 -8" fill="#3a4a7a"/>${ee(0, -28, 5)}<path d="M-3.4 -24H3.4L0 -19.4Z" fill="#ffbf1f"/><path d="M-13 -19Q0 -12 13 -19L12 -14Q0 -8 -12 -14Z" fill="#e5332f"/></g>`,
    crab: () => `<g ${g0}><path d="M-14 -4L-22 1M-12 -1L-16 4M14 -4L22 1M12 -1L16 4" stroke-width="3.4"/><path d="M-9 -14L-15 -36Q0 -43 15 -36L9 -14Z" fill="#fff"/><path d="M-13.5 -30L13.5 -30L10.6 -20L-10.6 -20Z" fill="#2fa7b5"/><path d="${SYM.bean}" transform="translate(0 -25) scale(.8)" fill="#fff" stroke-width=".8"/><ellipse cx="0" cy="-37" rx="15.5" ry="4" fill="#f6dfc0"/><path d="M-16 -7C-16 -17 16 -17 16 -7C16 3 -16 3 -16 -7Z" fill="#ff7a59"/><path d="M-16 -9C-28 -10 -28 -22 -20 -24L-20 -18L-15 -22C-12 -16 -14 -12 -16 -9ZM16 -9C28 -10 28 -22 20 -24L20 -18L15 -22C12 -16 14 -12 16 -9Z" fill="#ff7a59"/>${ee(0, -9, 5)}<path d="M-3 -4Q0 -1 3 -4" fill="none" stroke-width="1.6"/></g>`,
    octo: () => `<g ${g0}><path d="M-18 1C-24 -6 -16 -12 -12 -12H12C16 -12 24 -6 18 1C14 4 11 -2 9 -2C6 4 2 4 0 -1C-2 4 -6 4 -9 -2C-11 -2 -14 4 -18 1Z" fill="#9a5bea"/><path d="M-16 -18C-20 -36 -10 -42 0 -42C10 -42 20 -36 16 -18C14 -8 -14 -8 -16 -18Z" fill="#b07cf2"/><circle cx="-9" cy="-34" r="2.4" fill="#d3b2ff" stroke="none"/><circle cx="-3" cy="-37" r="1.6" fill="#d3b2ff" stroke="none"/>${ee(0, -23, 6)}<path d="M-3 -17Q0 -13 3 -17" fill="none" stroke-width="1.6"/><g stroke="none" fill="#ff5f9e" opacity=".45"><circle cx="-11" cy="-18" r="2.6"/><circle cx="11" cy="-18" r="2.6"/></g></g>`,
    otter: () => `<g ${g0}><path d="M-12 0C-15 -16 -9 -22 0 -22C9 -22 15 -16 12 0Z" fill="#8a5f47"/><path d="M-6 0C-8 -14 8 -14 6 0Z" fill="#e8cdb0" stroke="none"/><circle cx="-12" cy="-37" r="3.6" fill="#8a5f47"/><circle cx="12" cy="-37" r="3.6" fill="#8a5f47"/><path d="M-15 -29C-15 -38 -8 -42 0 -42C8 -42 15 -38 15 -29C15 -20 8 -17 0 -17C-8 -17 -15 -20 -15 -29Z" fill="#9c6e53"/><path d="M-9 -24C-9 -31 9 -31 9 -24C9 -18 -9 -18 -9 -24Z" fill="#e8cdb0" stroke="none"/>${ee(0, -32, 6)}<ellipse cx="0" cy="-27" rx="2.8" ry="2" fill="${O}"/><path d="M-3 -22Q0 -20 3 -22" fill="none" stroke-width="1.5"/>${cupIcon(0, 0, -8, .62)}<circle cx="-7" cy="-7" r="3" fill="#8a5f47"/><circle cx="7" cy="-7" r="3" fill="#8a5f47"/></g>`,
  };

  /* ---------- views out of the window: fills x0..x1, sky from top to hor, ground or water to bot ---------- */
  const rng = s => Engine.mulberry(Engine.hash(s));
  const cloud = (x, y, s, c = '#fff', op = .95) => `<g class="cloud" opacity="${op}"><path d="M${f(x - 34 * s)} ${f(y)}C${f(x - 50 * s)} ${f(y - 2 * s)} ${f(x - 44 * s)} ${f(y - 22 * s)} ${f(x - 26 * s)} ${f(y - 18 * s)}C${f(x - 20 * s)} ${f(y - 38 * s)} ${f(x + 10 * s)} ${f(y - 36 * s)} ${f(x + 12 * s)} ${f(y - 20 * s)}C${f(x + 34 * s)} ${f(y - 28 * s)} ${f(x + 48 * s)} ${f(y - 2 * s)} ${f(x + 28 * s)} ${f(y)}Z" fill="${c}"/></g>`;
  const SKY = {
    bay: ['#5fc9f2', '#c9f2f4'], sunset: ['#ff6f7d', '#ffd08a'], night: ['#1b1f55', '#4a4aa0'], snow: ['#8fc4ea', '#eef8ff'],
    blossom: ['#9fdcf5', '#ffe3ee'], rain: ['#5f7392', '#a9bccb'], reef: ['#0f7fb5', '#0a4f86'], moon: ['#150f33', '#3a2366'],
  };
  function view(id, x0, x1, top, hor, bot) {
    const gid = nid('sky'), [a, b] = SKY[id] || SKY.bay, w = x1 - x0, R = rng(id + 'v'); let s = `<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><rect x="${x0}" y="${top}" width="${w}" height="${hor - top + 2}" fill="url(#${gid})"/>`;
    const H = hor - top, each = (step, fn) => { let o = ''; for (let x = Math.floor(x0 / step) * step, i = 0; x < x1 + step; x += step, i++)o += fn(x, Math.abs(Math.round(x / step)), i); return o };
    const sea = (c1, c2, c3) => `<rect x="${x0}" y="${hor}" width="${w}" height="${bot - hor}" fill="${c1}"/>` + [0, 1, 2].map(k => `<path class="wv${k % 2}" d="M${x0 - 60} ${f(hor + 8 + k * (bot - hor) * .28)}${each(40, () => 'q10 -5 20 0t20 0').replace(/undefined/g, '')}V${bot}H${x0 - 60}Z" fill="${k % 2 ? c3 : c2}" opacity="${.55 + k * .15}"/>`).join('');
    const hills = (c, h, st, seed) => { const r = rng(seed); return `<path d="M${x0 - 40} ${hor + 2}${each(st, x => `Q${f(x + st * .5)} ${f(hor - h * (.55 + r() * .9))} ${x + st} ${f(hor - h * .25)}`)}V${hor + 2}Z" fill="${c}"/>` };
    const light = (x, k, lit) => `<g transform="translate(${x} ${hor}) scale(${k})"><path d="M-26 2Q0 -14 30 2Z" fill="#6f7f8f"/><path d="M-9 -8L-6 -62H6L9 -8Z" fill="#fff" stroke="${O}" stroke-width="1.6"/><path d="M-8.2 -22L-7.4 -36H7.4L8.2 -22Z" fill="#e5332f"/><path d="M-6.6 -50L-6 -62H6L6.6 -50Z" fill="#e5332f"/><rect x="-6" y="-72" width="12" height="10" fill="#ffe08a" stroke="${O}" stroke-width="1.6"/><path d="M-9 -72L0 -82L9 -72Z" fill="#e5332f" stroke="${O}" stroke-width="1.6"/>${lit ? '<path d="M-6 -67L-120 -84V-46ZM6 -67L120 -84V-46Z" fill="#ffe9a0" opacity=".28"/>' : ''}</g>`;
    const boat = (x, y, k, c) => `<g class="boat"><g transform="translate(${x} ${y}) scale(${k})" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"><path d="M-2 -4V-36" stroke-width="2.4"/><path d="M0 -36L20 -8H0Z" fill="#fff"/><path d="M-4 -32L-17 -8H-4Z" fill="${c}"/><path d="M-22 -5H24L16 6H-15Z" fill="#8f5a3c"/></g></g>`;
    switch (id) {
      case 'sunset': s += `<circle cx="270" cy="${f(hor - 8)}" r="${f(Math.min(46, H * .42))}" fill="#fff0b8"/>` + each(150, (x, i) => cloud(x + 30, top + H * (.25 + i % 3 * .14), .7 + i % 2 * .3, i % 2 ? '#ffb3a0' : '#ff9aa0', .8)) + hills('#b0587e', H * .3, 110, 'a') + sea('#e8708a', '#c9568a', '#ffb36b') + `<path d="M230 ${hor + 4}H310M240 ${hor + 14}H300M250 ${hor + 24}H290" stroke="#fff0b8" stroke-width="4" stroke-linecap="round" opacity=".8"/>` + each(260, x => boat(x + 120, hor + 8, .8, '#5d2f63')); break;
      case 'night': for (let i = 0; i < w / 14; i++)s += `<circle cx="${f(x0 + R() * w)}" cy="${f(top + R() * H * .8)}" r="${f(.6 + R() * 1.3)}" fill="#fff" class="${i % 4 ? '' : 'tw'}"/>`; s += `<circle cx="300" cy="${f(top + H * .32)}" r="19" fill="#fff6d0"/><circle cx="308" cy="${f(top + H * .28)}" r="16" fill="#23286a"/>` + hills('#2b2f74', H * .3, 120, 'n') + each(330, x => light(x + 150, .8, 1)) + sea('#232a6b', '#2c3a8a', '#1d2358') + each(34, (x, i) => `<rect x="${x}" y="${f(hor + 3)}" width="2.4" height="${6 + i % 3 * 4}" fill="#ffd27a" opacity=".7"/>`); break;
      case 'snow': s += each(170, (x, i) => cloud(x, top + H * (.2 + i % 2 * .15), .8, '#fff', .8)) + hills('#b9d6ee', H * .6, 130, 's') + hills('#dcecf9', H * .32, 90, 't') + each(46, (x, i) => { const h = 26 + i % 3 * 10; return `<path d="M${x} ${hor - h}L${x + 11} ${hor + 2}H${x - 11}Z" fill="#3f7f74"/><path d="M${x} ${hor - h}L${x + 5} ${f(hor - h * .6)}H${x - 5}Z" fill="#fff"/>` }) + `<rect x="${x0}" y="${hor}" width="${w}" height="${bot - hor}" fill="#f4faff"/><path d="M${x0} ${hor + 10}${each(80, () => 'q20 -8 40 0t40 0')}V${bot}H${x0}Z" fill="#dcebf7"/>` + each(190, x => `<g transform="translate(${x + 110} ${hor + 2})" stroke="${O}" stroke-width="1.5"><rect x="-17" y="-20" width="34" height="20" fill="#c65a4a"/><path d="M-22 -18L0 -38L22 -18Z" fill="#fff"/><rect x="-5" y="-12" width="10" height="12" fill="#ffd27a"/></g>`); for (let i = 0; i < w / 16; i++)s += `<circle class="flake" style="animation-delay:-${f(R() * 9)}s" cx="${f(x0 + R() * w)}" cy="${f(top + R() * (bot - top))}" r="${f(1.2 + R() * 1.6)}" fill="#fff"/>`; break;
      case 'blossom': s += each(180, (x, i) => cloud(x, top + H * .25, .7, '#fff', .9)) + hills('#a8d9c0', H * .4, 120, 'b') + sea('#7fcfe0', '#98dbe6', '#6cc2d8') + each(150, (x, i) => `<g transform="translate(${x + 40} ${hor + 6})"><path d="M-4 4Q-2 -30 -14 -46M-2 -22Q8 -34 16 -40" stroke="#6a3f4a" stroke-width="6" fill="none" stroke-linecap="round"/>${[[-20, -56, 17], [0, -62, 18], [18, -50, 15], [-2, -46, 14]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#ff9fc0"/><circle cx="${a - 4}" cy="${b - 5}" r="${f(r * .6)}" fill="#ffc9dc"/>`).join('')}</g>`); for (let i = 0; i < w / 26; i++)s += `<ellipse class="flake" style="animation-delay:-${f(R() * 9)}s" cx="${f(x0 + R() * w)}" cy="${f(top + R() * (bot - top))}" rx="3" ry="2" fill="#ff8fb5"/>`; break;
      case 'rain': s += each(44, (x, i) => { const h = H * (.35 + (i * 37 % 10) / 18); return `<rect x="${x}" y="${f(hor - h)}" width="38" height="${f(h + 2)}" fill="${i % 2 ? '#4d5d78' : '#5d6d88'}"/>${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => (i * 7 + r * 3 + c * 5) % 4 ? '' : `<rect x="${x + 6 + c * 10}" y="${f(hor - h + 8 + r * 12)}" width="6" height="7" fill="#ffd98a"/>`).join('')).join('')}` }) + `<rect x="${x0}" y="${hor}" width="${w}" height="${bot - hor}" fill="#3e4c63"/>` + each(60, (x, i) => `<path d="M${x} ${hor + 8}h${20 + i % 3 * 8}" stroke="#ffd98a" stroke-width="2.4" opacity=".5"/>`); for (let i = 0; i < w / 12; i++)s += `<path class="drop" style="animation-delay:-${f(R() * 1.2)}s" d="M${f(x0 + R() * w)} ${f(top + R() * H)}l-3 11" stroke="#dcebf7" stroke-width="1.5" opacity=".7"/>`; break;
      case 'reef': s += each(70, x => `<path d="M${x} ${top}L${x + 24} ${top}L${x - 20} ${bot}H${x - 60}Z" fill="#7fe0ff" opacity=".1"/>`) + hills('#0d5f95', H * .5, 90, 'r') + `<rect x="${x0}" y="${hor}" width="${w}" height="${bot - hor}" fill="#f2d9a0"/>` + each(62, (x, i) => i % 3 === 0 ? `<path d="M${x} ${hor + 3}V${hor - 30}M${x} ${hor - 12}L${x - 11} ${hor - 24}M${x} ${hor - 16}L${x + 11} ${hor - 30}" stroke="#ff6f8f" stroke-width="6" stroke-linecap="round" fill="none"/>` : i % 3 === 1 ? `<path class="sway" d="M${x} ${hor + 3}Q${x - 9} ${hor - 18} ${x} ${hor - 34}T${x - 2} ${hor - 62}" stroke="#3fbf7f" stroke-width="6" stroke-linecap="round" fill="none"/>` : `<path d="M${x - 13} ${hor + 3}Q${x - 12} ${hor - 18} ${x} ${hor - 18}Q${x + 12} ${hor - 18} ${x + 13} ${hor + 3}Z" fill="#ffbf1f"/>`) + each(120, (x, i) => `<g class="boat"><g transform="translate(${x + 30} ${f(top + H * (.28 + i % 3 * .17))}) scale(${i % 2 ? -1 : 1} 1)"><path d="M-12 0Q0 -11 12 0Q0 11 -12 0ZM-10 0L-20 -7V7Z" fill="${['#ff8a2b', '#ffe14d', '#ff7db0'][i % 3]}" stroke="${O}" stroke-width="1.5"/><circle cx="6" cy="-2" r="1.6" fill="${O}"/></g></g>`); for (let i = 0; i < w / 30; i++)s += `<circle class="bub" style="animation-delay:-${f(R() * 6)}s" cx="${f(x0 + R() * w)}" cy="${f(hor - R() * H)}" r="${f(1.6 + R() * 2.6)}" fill="none" stroke="#dff8ff" stroke-width="1.2"/>`; break;
      case 'moon': for (let i = 0; i < w / 9; i++)s += `<circle cx="${f(x0 + R() * w)}" cy="${f(top + R() * H)}" r="${f(.5 + R() * 1.4)}" fill="#fff" class="${i % 5 ? '' : 'tw'}"/>`; s += `<circle cx="285" cy="${f(top + H * .42)}" r="${f(Math.min(32, H * .3))}" fill="#3f9be8"/><path d="M262 ${f(top + H * .38)}q12 -14 26 -6t22 4q-4 18 -18 12t-30 -10Z" fill="#6fd08a"/>` + `<g class="boat"><g transform="translate(150 ${f(top + H * .36)}) rotate(24)" stroke="${O}" stroke-width="1.6"><path d="M-7 12L0 26L7 12Z" fill="#ffbf1f"/><path d="M-8 12C-10 -6 -4 -18 0 -22C4 -18 10 -6 8 12Z" fill="#fff"/><circle cy="-4" r="3.6" fill="#2f86f6"/><path d="M-8 4L-15 14L-8 12ZM8 4L15 14L8 12Z" fill="#e5332f"/></g></g><rect x="${x0}" y="${hor}" width="${w}" height="${bot - hor}" fill="#b9b2cf"/><path d="M${x0} ${hor + 4}${each(90, () => 'q22 -12 45 0t45 0')}V${bot}H${x0}Z" fill="#a49cbf"/>` + each(74, (x, i) => `<ellipse cx="${x}" cy="${f(hor + 9 + i % 3 * 6)}" rx="${10 + i % 2 * 5}" ry="3.4" fill="#8a82a8"/>`); break;
      default: s += `<circle cx="312" cy="${f(top + H * .3)}" r="17" fill="#fff3b0"/>` + each(150, (x, i) => cloud(x + 20, top + H * (.3 + i % 3 * .12), .75 + i % 2 * .3)) + hills('#7ed0a8', H * .3, 130, 'h') + hills('#5dbd94', H * .17, 90, 'j') + each(380, x => light(x + 190, .78)) + sea('#25a3c9', '#35b6d6', '#1f93bd') + each(230, (x, i) => boat(x + 90, hor + 9, .8, i % 2 ? '#ff6b6b' : '#ffbf1f'));
    }
    return s;
  }

  /* ---------- cafe themes ---------- */
  const WALLS = {
    mint: ['#bfeadd', () => ''],
    stripe: ['#ffd9e4', () => `<rect width="20" height="40" fill="#ffc2d4"/>`, 40, 40],
    tile: ['#f2fbfc', () => `<path d="M0 0H24V24H0Z" fill="none" stroke="#9fd3da" stroke-width="2"/><path d="M0 0H24" stroke="#fff" stroke-width="2"/>`, 24, 24],
    wood: ['#d9975e', () => `<path d="M0 0V60M22 0V60" stroke="#b0733f" stroke-width="2"/><path d="M8 12q5 8 0 18M30 34q5 8 0 16" stroke="#c08148" stroke-width="2" fill="none"/>`, 44, 60],
    brick: ['#c9604e', () => `<path d="M0 0H36M0 14H36M9 0V14M27 14V28M0 28H36" stroke="#e9a894" stroke-width="2" fill="none"/>`, 36, 28],
    lemon: ['#ffe98f', () => `<g transform="translate(14 14) rotate(-20)"><ellipse rx="8" ry="6" fill="#ffc933"/><path d="M7 -4q6 -5 9 0q-5 4 -9 0" fill="#5dbb3f"/></g><g transform="translate(40 40) rotate(30)"><ellipse rx="8" ry="6" fill="#ffc933"/><path d="M7 -4q6 -5 9 0q-5 4 -9 0" fill="#5dbb3f"/></g>`, 56, 56],
    scallop: ['#58b7c6', () => `<path d="M0 0a16 16 0 0 0 32 0M-16 16a16 16 0 0 0 32 0M16 16a16 16 0 0 0 32 0" fill="none" stroke="#8fd8e0" stroke-width="2.6"/>`, 32, 32],
    jungle: ['#2f7d62', () => `<path d="M6 40Q10 12 34 6Q34 30 6 40ZM40 58Q34 34 54 24Q62 44 40 58Z" fill="#46a07c"/><path d="M6 40Q18 22 34 6M40 58Q46 42 54 24" stroke="#236350" stroke-width="2" fill="none"/>`, 64, 64],
    cosmos: ['#35245f', () => `<path d="${SYM.star}" transform="translate(14 16)" fill="#ffd23f"/><path d="${SYM.moon}" transform="translate(42 38) scale(1.3)" fill="#ff9dc2"/><circle cx="40" cy="10" r="1.6" fill="#fff"/><circle cx="12" cy="44" r="1.6" fill="#fff"/>`, 56, 56],
  };
  const COUNTERS = {
    seaside: { top: '#f2c078', front: '#1f9fb0', trim: '#ffffff', plate: '#fff6e0', mat: '#ffe2a8', belt: '#4a4660', acc: '#ff6b6b', s1: '#ff6b6b', s2: '#ffffff' },
    berry: { top: '#ffc9dc', front: '#d6407e', trim: '#ffe9f1', plate: '#fff1f6', mat: '#ffc4da', belt: '#55305a', acc: '#ffbf1f', s1: '#d6407e', s2: '#ffe3ee' },
    walnut: { top: '#a96a3f', front: '#6f3f28', trim: '#e9b872', plate: '#fbeeda', mat: '#eccfa4', belt: '#3b2a2e', acc: '#5dbb3f', s1: '#5b8c4a', s2: '#fdf3df' },
    matcha: { top: '#e9f2c9', front: '#6a9f43', trim: '#fdfbe6', plate: '#fbfbe8', mat: '#d9e8ac', belt: '#3e4a35', acc: '#ff8a5c', s1: '#6a9f43', s2: '#fdfbe6' },
    diner: { top: '#eef3f7', front: '#d9302c', trim: '#ffffff', plate: '#f7fbfc', mat: '#c9edea', belt: '#2b2b3a', acc: '#14bfae', s1: '#d9302c', s2: '#ffffff' },
    grape: { top: '#dcc6ff', front: '#6f3fc4', trim: '#f4ecff', plate: '#f8f2ff', mat: '#dcc8ff', belt: '#33254f', acc: '#ffcf33', s1: '#6f3fc4', s2: '#f4ecff' },
    sunny: { top: '#ffe38a', front: '#ff8a2b', trim: '#fff8dc', plate: '#fffae6', mat: '#ffd98c', belt: '#5a3c34', acc: '#2f86f6', s1: '#ff8a2b', s2: '#fff8dc' },
    gold: { top: '#fff0b0', front: '#2c2540', trim: '#ffcf33', plate: '#fffaf0', mat: '#f7dd8c', belt: '#1f1a30', acc: '#ffcf33', s1: '#2c2540', s2: '#ffcf33' },
  };
  const wallPat = (id, pid) => { const [c, fn, w = 40, h = 40] = WALLS[id] || WALLS.mint; return `<pattern id="${pid}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><rect width="${w}" height="${h}" fill="${c}"/>${fn()}</pattern>` };
  const plant = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="${O}" stroke-width="2" stroke-linejoin="round"><path class="sway" d="M0 -20Q-22 -30 -24 -52Q-6 -48 0 -20Q-4 -50 8 -64Q18 -46 0 -20Q14 -44 30 -42Q26 -24 0 -20Z" fill="#4fae5b"/><path d="M-13 -22H13L10 0H-10Z" fill="#ff8a5c"/><path d="M-15 -25H15V-18H-15Z" fill="#ffa27c"/></g>`;
  const jar = (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${O}" stroke-width="1.8"><rect x="-10" y="-24" width="20" height="24" rx="4" fill="#ffffffcc"/><path d="M-8 -14H8V-3Q8 -1.6 6 -1.6H-6Q-8 -1.6 -8 -3Z" fill="${c}" stroke="none"/><rect x="-8" y="-30" width="16" height="7" rx="2" fill="#d98b4a"/></g>`;

  /* inside: wall with windows, shelves, counter. cy is where the counter top starts. */
  function interior(eq, x0, x1, cy, H, o = {}) {
    const t = COUNTERS[eq.counter] || COUNTERS.seaside, pid = nid('wp'), wt = Math.min(44, cy - 150), wb = cy - 20, wins = [[126, 388]];
    for (let x = 430; x < x1; x += 300) wins.push([x + 20, x + 250]); for (let x = -30; x > x0; x -= 300) wins.push([x - 250, x - 20]);
    const hole = ([a, b]) => `M${a} ${wb}V${wt + 26}Q${a} ${wt} ${a + 30} ${wt}H${b - 30}Q${b} ${wt} ${b} ${wt + 26}V${wb}Z`;
    let s = `<defs>${wallPat(eq.wall, pid)}</defs>${view(eq.view, x0, x1, wt - 6, cy - 52, cy)}`;
    s += `<path d="M${x0} ${-40}H${x1}V${cy}H${x0}Z${wins.map(hole).join('')}" fill="url(#${pid})" fill-rule="evenodd"/><path d="M${x0} ${-40}H${x1}V4H${x0}Z" fill="#2a1230" opacity=".07"/>`;
    s += wins.map(w => `<path d="${hole(w)}" fill="none" stroke="${O}" stroke-width="10"/><path d="${hole(w)}" fill="none" stroke="${t.trim}" stroke-width="6"/>${[1, 2].map(i => { const x = w[0] + (w[1] - w[0]) * i / 3; return `<path d="M${f(x)} ${wt}V${wb}" stroke="${O}" stroke-width="6.5"/><path d="M${f(x)} ${wt}V${wb}" stroke="${t.trim}" stroke-width="3"/>` }).join('')}`).join('');
    // shelf beside the window, behind the barista
    s += `<g><rect x="6" y="${cy - 104}" width="106" height="7" rx="2" fill="${t.top}" stroke="${O}" stroke-width="2"/>${jar(22, cy - 104, '#8f5a3c')}${jar(96, cy - 104, '#5dbb3f')}</g>`;
    for (let x = 470; x < x1; x += 300) s += `<g><rect x="${x - 66}" y="${cy - 88}" width="0" height="0"/></g>` + plant(x - 48, cy, 1);
    for (let x = -50; x > x0; x -= 300) s += plant(x + 32, cy, .95);
    s += `<g id="people"></g>`;
    // counter top, front
    s += `<rect x="${x0}" y="${cy - 2}" width="${x1 - x0}" height="14" fill="${t.top}"/><path d="M${x0} ${cy - 2}H${x1}M${x0} ${cy + 12}H${x1}" stroke="${O}" stroke-width="2.4"/><path d="M${x0} ${cy + 2}H${x1}" stroke="#fff" stroke-width="2" opacity=".55"/>`;
    s += `<rect x="${x0}" y="${cy + 12}" width="${x1 - x0}" height="${H - cy + 60}" fill="${t.front}"/>`;
    for (let x = Math.floor(x0 / 40) * 40; x < x1; x += 40) s += `<path d="M${x} ${cy + 13}V${H + 60}" stroke="${dk(t.front, .3)}" stroke-width="2" opacity=".5"/><path d="M${x + 2.5} ${cy + 13}V${H + 60}" stroke="#fff" stroke-width="1.5" opacity=".13"/>`;
    return s;
  }

  /* outside: the cafe front, used on the title screen. Ground line at gy. */
  function exterior(eq, name, x0, x1, H, gy, o = {}) {
    const t = COUNTERS[eq.counter] || COUNTERS.seaside, pid = nid('wp'), inv = { ...eq }, top = 0, hor = gy - 86;
    const L = 52, R = 348, bt = gy - 236, aw = bt + 92;
    let s = `<defs>${wallPat(eq.wall, pid)}</defs>${view(eq.view, x0, x1, -60, hor, H + 40)}`;
    // boardwalk
    s += `<rect x="${x0}" y="${gy - 6}" width="${x1 - x0}" height="${H - gy + 60}" fill="#dca06a"/><path d="M${x0} ${gy - 6}H${x1}" stroke="${O}" stroke-width="3"/>`;
    for (let k = 1, y = gy + 8; y < H + 50; k++, y += 12 + k * 4) s += `<path d="M${x0} ${y}H${x1}" stroke="#b9794a" stroke-width="2.4"/>`;
    for (let x = Math.floor(x0 / 90) * 90; x < x1; x += 90) s += `<rect x="${x - 5}" y="${gy - 40}" width="10" height="42" rx="3" fill="#fff" stroke="${O}" stroke-width="2.2"/>`;
    s += `<path d="M${x0} ${gy - 30}H${x1}M${x0} ${gy - 16}H${x1}" stroke="${O}" stroke-width="7"/><path d="M${x0} ${gy - 30}H${x1}M${x0} ${gy - 16}H${x1}" stroke="#fff" stroke-width="3.4"/>`;
    // building
    s += `<ellipse cx="205" cy="${gy + 6}" rx="176" ry="11" fill="#2a1230" opacity=".22"/><path d="M${L} ${gy + 2}V${bt + 34}H${R}V${gy + 2}Z" fill="url(#${pid})" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M${R - 34} ${bt + 34}H${R}V${gy + 2}H${R - 20}Z" fill="#2a1230" opacity=".1"/>`;
    s += `<path d="M${L - 12} ${bt + 38}L${L + 6} ${bt}H${R - 6}L${R + 12} ${bt + 38}Z" fill="${t.front}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`;
    // window with pastry shelf
    s += `<path d="M${L + 20} ${gy - 46}V${aw + 12}H${L + 166}V${gy - 46}Z" fill="#ffe9b8" stroke="${O}" stroke-width="4"/><path d="M${L + 24} ${aw + 40}L${L + 74} ${aw + 14}H${L + 104}L${L + 24} ${aw + 62}Z" fill="#fff" opacity=".5"/><rect x="${L + 22}" y="${gy - 72}" width="142" height="5" fill="${t.top}" stroke="${O}" stroke-width="1.6"/>${[0, 1, 2, 3, 4, 5].map(i => cupIcon(i % 8, L + 38 + i * 22, gy - 83, .95)).join('')}<rect x="${L + 12}" y="${gy - 48}" width="162" height="11" rx="3" fill="${t.trim}" stroke="${O}" stroke-width="2.6"/>`;
    // door
    s += `<path d="M${R - 92} ${gy + 1}V${aw + 14}H${R - 26}V${gy + 1}Z" fill="${t.acc}" stroke="${O}" stroke-width="4"/><path d="M${R - 82} ${gy - 46}V${aw + 24}H${R - 36}V${gy - 46}Z" fill="#ffe9b8" stroke="${O}" stroke-width="2.6"/><circle cx="${R - 36}" cy="${gy - 32}" r="3.6" fill="#ffcf33" stroke="${O}" stroke-width="1.8"/><g transform="translate(${R - 59} ${aw + 50}) rotate(-5)"><rect x="-17" y="-8" width="34" height="16" rx="3" fill="#fff" stroke="${O}" stroke-width="2"/><text y="4.6" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="12" fill="#d9302c">Open</text></g>`;
    // awning
    const n = 11, aww = (R - L + 24) / n; for (let i = 0; i < n; i++) { const x = L - 12 + i * aww, c = i % 2 ? t.s2 : t.s1; s += `<path d="M${f(x + (L + 4 + i * (R - L - 8) / n - x))} ${aw - 26}H${f(L + 4 + (i + 1) * (R - L - 8) / n)}L${f(x + aww)} ${aw + 6}a${f(aww / 2)} 9 0 0 1 ${f(-aww)} 0Z" fill="${c}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` } s += `<path d="M${L - 12} ${aw + 15}H${R + 12}V${aw + 22}H${L - 12}Z" fill="#2a1230" opacity=".12"/>`;
    // sign
    const nm = esc(name), fs = Math.min(38, 490 / Math.max(8, name.length));
    s += `<g transform="translate(200 ${bt + 16})"><path d="M-138 -30H138Q150 -30 150 -18V22Q150 34 138 34H-138Q-150 34 -150 22V-18Q-150 -30 -138 -30Z" fill="#fff6e0" stroke="${O}" stroke-width="4"/><path d="M-136 -23H136Q143 -23 143 -16V20Q143 27 136 27H-136Q-143 27 -143 20V-16Q-143 -23 -136 -23Z" fill="none" stroke="${t.acc}" stroke-width="3"/><text y="${f(2 + fs * .34)}" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="${f(fs)}" fill="${O}">${nm}</text></g>`;
    // giant cup on the roof with steam
    s += `<g transform="translate(200 ${bt - 20})"><g class="steam"><path d="M-12 -66q-9 -10 0 -20t0 -20M10 -66q-9 -10 0 -20t0 -20" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85"/></g><path d="M34 -42q24 -2 20 18t-28 14" fill="none" stroke="${O}" stroke-width="12"/><path d="M34 -42q24 -2 20 18t-28 14" fill="none" stroke="#fff" stroke-width="5.4"/><path d="M-38 -50H38Q36 -4 20 4H-20Q-36 -4 -38 -50Z" fill="${t.acc}" stroke="${O}" stroke-width="4"/><path d="M14 -48H37Q35 -6 20 3H8Q16 -14 14 -48Z" fill="#2a1230" opacity=".16"/><ellipse cy="-50" rx="38" ry="10" fill="#fff" stroke="${O}" stroke-width="4"/><ellipse cy="-50" rx="28" ry="6" fill="#8f5a3c"/><path d="${SYM.heart}" transform="translate(-2 -22) scale(2.5)" fill="#fff"/></g>`;
    s += plant(L - 8, gy + 8, 1.15) + plant(R + 14, gy + 8, 1.1);
    return s;
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const baristaLook = (eq, x = {}) => ({ skin: +eq.skin, hair: eq.hair, hairc: HAIRC[eq.hairc] || HAIRC.cocoa, hat: eq.hat, face: eq.face, top: TOPS[eq.top] || TOPS.coral, apron: APRONS[eq.apron] || APRONS.teal, lash: eq.lash, ...x });
  const HAIRC = { cocoa: '#5a3524', ink: '#2a2030', honey: '#e0a040', copper: '#c8612a', silver: '#d9d3e2', berry: '#c8326f', ocean: '#2f86f6', mint: '#3fcfae', lilac: '#b08cf0', bubble: '#ff8fc0', ember: '#ff5a36' };
  const TOPS = {
    coral: { t: 'tee', a: '#ff7f6b' }, navy: { t: 'tee', a: '#33508f' }, breton: { t: 'stripes', a: '#ffffff', b: '#2c4a86' }, dots: { t: 'polka', a: '#ff9dc2', b: '#ffffff' }, aloha: { t: 'hawaii', a: '#14a0b8', b: '#ffe08a' },
    hoodie: { t: 'hoodie', a: '#9a5bea', b: '#ffffff' }, denim: { t: 'overalls', a: '#ffd23f', b: '#4a7fd0' }, sailor: { t: 'sailor', a: '#ffffff', b: '#2c4a86' }, roll: { t: 'turtle', a: '#2f6f5f' }, star: { t: 'stars', a: '#3a2a6a', b: '#ffd23f' }, suit: { t: 'suit', a: '#3a3a5c', b: '#e5332f' }, heart: { t: 'heart', a: '#ffffff', b: '#ff5f9e' }, scarf: { t: 'scarf', a: '#f2f6ff', b: '#e5332f' },
  };
  const APRONS = {
    teal: { a: '#1f9fb0', p: 'plain' }, rose: { a: '#e0567f', p: 'plain', s: 'heart' }, sage: { a: '#6a9f43', p: 'plain', s: 'leaf' }, candy: { a: '#ff5f9e', p: 'stripes', s: 'heart' }, picnic: { a: '#e5332f', p: 'gingham', s: 'cherry' }, dotty: { a: '#2f86f6', p: 'polka', s: 'drop' }, sweet: { a: '#c04fd0', p: 'hearts', s: 'heart' }, galaxy: { a: '#2b1f55', p: 'galaxy', s: 'star' }, gold: { a: '#f0b021', p: 'stripes', s: 'star' },
  };
  window.Art = { O, mix, dk, lt, f, esc, DRINKS, SYM, cupIcon, SKINS, HAIR, HATS, FACE, person, PEOPLE, CRITIC, PETS, view, SKY, WALLS, COUNTERS, wallPat, interior, exterior, plant, baristaLook, HAIRC, TOPS, APRONS };
})();
