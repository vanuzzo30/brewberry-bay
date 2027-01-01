/* Brewberry Bay: everything you can own, earn and save. */
const KEY = 'brewberry-v1';
const SEAS = { winter: [[11, 0, 1], 'Dec to Feb'], spring: [[2, 3, 4], 'Mar to May'], summer: [[5, 6, 7], 'Jun to Aug'], autumn: [[8, 9, 10], 'Sep to Nov'] };
const inSeason = s => SEAS[s][0].includes(new Date().getMonth());
const free = (id, name) => ({ id, name, price: 0 }), buy = (id, name, price, season) => ({ id, name, price, season }), earn = (id, name, stat, goal, text) => ({ id, name, unlock: [stat, goal, text] });
const CATS = {
  skin: { n: 'Skin', g: 'look', items: Art.SKINS.map((c, i) => free(String(i), 'Tone ' + (i + 1))) },
  hair: { n: 'Hair', g: 'look', items: [free('short', 'Short crop'), free('bob', 'Bob'), free('pony', 'Side pony'), free('afro', 'Afro'), free('curly', 'Curls'), free('bald', 'No hair'), free('buzz', 'Buzz cut'), buy('long', 'Long and straight', 120), buy('bun', 'Top bun', 120), buy('quiff', 'Quiff', 150), buy('pigtails', 'Pigtails', 150), buy('wavy', 'Beach waves', 180), buy('braids', 'Braids', 200), buy('spiky', 'Spikes', 220), earn('mohawk', 'Mohawk', 'reg:ziggy', 20, 'Serve Ziggy 20 times')] },
  hairc: { n: 'Hair color', g: 'look', items: [free('cocoa', 'Cocoa'), free('ink', 'Ink'), free('honey', 'Honey'), free('copper', 'Copper'), free('silver', 'Silver'), buy('berry', 'Berry', 120), buy('ocean', 'Ocean', 120), buy('mint', 'Mint', 140), buy('lilac', 'Lilac', 140), buy('bubble', 'Bubblegum', 160), buy('ember', 'Ember', 160)] },
  face: { n: 'Face', g: 'look', items: [free('none', 'Nothing'), free('freckles', 'Freckles'), free('round', 'Round glasses'), buy('square', 'Red frames', 140), buy('hoops', 'Gold hoops', 160), buy('mustache', 'Mustache', 160), buy('beard', 'Full beard', 180), buy('shades', 'Sunglasses', 260), buy('hearts', 'Heart glasses', 380), earn('curl', 'Curly mustache', 'reg:finch', 20, 'Serve Professor Finch 20 times'), earn('stars', 'Star glasses', 'reg:celeste', 20, 'Serve Celeste 20 times'), earn('monocle', 'Critic\'s monocle', 'critics', 3, 'Impress the critic 3 times')] },
  hat: { n: 'Hats', g: 'look', items: [free('none', 'No hat'), free('visor', 'Barista visor'), buy('cap', 'Bean cap', 180), buy('beret', 'Beret', 240), buy('beanie', 'Beanie', 240), buy('cat', 'Cat ears', 420), buy('sunhat', 'Sun hat', 460), buy('chef', 'Chef hat', 520), buy('tophat', 'Top hat', 800), buy('cup', 'Latte hat', 950), buy('pom', 'Cozy pom hat', 350, 'winter'), buy('flowers', 'Flower crown', 350, 'spring'), buy('witch', 'Witch hat', 350, 'autumn'), earn('captain', 'Captain\'s hat', 'reg:marlow', 20, 'Serve Captain Marlow 20 times'), earn('frog', 'Frog hat', 'reg:hugo', 20, 'Serve Hugo 20 times'), earn('bucket', 'Bucket hat', 'reg:ines', 20, 'Serve Ines 20 times'), earn('phones', 'Headphones', 'reg:kit', 20, 'Serve Kit 20 times'), earn('crown', 'Coffee crown', 'perfect', 40, 'Earn 3 stars on 40 days')] },
  top: { n: 'Tops', g: 'look', items: [free('coral', 'Coral tee'), free('navy', 'Navy tee'), buy('breton', 'Breton stripes', 180), buy('dots', 'Pink polka', 200), buy('heart', 'Heart tee', 220), buy('hoodie', 'Grape hoodie', 300), buy('denim', 'Denim overalls', 340), buy('roll', 'Roll neck', 340), buy('sailor', 'Sailor top', 480), buy('scarf', 'Scarf and shirt', 480), buy('star', 'Starry sweater', 620), buy('suit', 'Sharp suit', 900), earn('aloha', 'Aloha shirt', 'reg:otis', 20, 'Serve Otis 20 times')] },
  apron: { n: 'Aprons', g: 'look', items: [free('teal', 'Bay teal'), free('rose', 'Rose'), buy('sage', 'Sage', 120), buy('dotty', 'Blueberry dots', 260), buy('candy', 'Candy stripe', 300), buy('picnic', 'Cherry picnic', 340), buy('sweet', 'Sweethearts', 420), buy('galaxy', 'Galaxy', 850), earn('gold', 'Gold star apron', 'clean', 25, 'Finish 25 days without power-ups')] },
  view: { n: 'Window view', g: 'cafe', items: [free('bay', 'Brewberry Bay'), buy('sunset', 'Sunset harbor', 450), buy('night', 'Lighthouse night', 700), buy('rain', 'Rainy city', 800), buy('reef', 'Coral reef', 1400), earn('moon', 'Moon base', 'days', 50, 'Finish 50 days'), buy('snow', 'Snowy village', 500, 'winter'), buy('blossom', 'Blossom shore', 500, 'spring')] },
  wall: { n: 'Walls', g: 'cafe', items: [free('mint', 'Mint paint'), buy('stripe', 'Candy stripe', 220), buy('tile', 'Sea tile', 260), buy('wood', 'Cabin wood', 300), buy('brick', 'Red brick', 340), buy('lemon', 'Lemon grove', 460), buy('scallop', 'Mermaid scales', 560), buy('jungle', 'Jungle leaf', 640), earn('cosmos', 'Cosmos', 'stars', 100, 'Collect 100 stars')] },
  counter: { n: 'Counter', g: 'cafe', items: [free('seaside', 'Seaside pine'), buy('berry', 'Berry bliss', 380), buy('walnut', 'Dark walnut', 420), buy('matcha', 'Matcha bar', 460), buy('sunny', 'Sunny side', 520), buy('diner', 'Retro diner', 700), buy('grape', 'Grape soda', 760), earn('gold', 'Critic\'s gold', 'critics', 5, 'Impress the critic 5 times')] },
  pet: { n: 'Pets', g: 'cafe', items: [free('none', 'No pet'), buy('cat', 'Marmalade the cat', 400), buy('corgi', 'Biscuit the corgi', 650), buy('parrot', 'Pico the parrot', 800), buy('octo', 'Inky the octopus', 1100), earn('crab', 'Shelly the cup crab', 'days', 10, 'Finish 10 days'), earn('penguin', 'Waddles the penguin', 'chill', 15, 'Finish 15 chill shifts'), earn('otter', 'Pebble the otter', 'streakBest', 7, 'Reach a 7-day daily streak')] },
  cup: { n: 'Cups', g: 'cafe', items: [free('paper', 'Paper cup'), buy('mug', 'Diner mug', 300), buy('glass', 'Tall glass', 420), buy('boba', 'Boba cup', 550), buy('swirl', 'Whipped swirl', 620), buy('kitty', 'Kitty cup', 900), buy('potion', 'Potion flask', 1200), buy('cocoa', 'Marshmallow cocoa', 400, 'winter'), buy('pumpkin', 'Pumpkin cup', 400, 'autumn')] },
  tray: { n: 'Trays', g: 'cafe', items: [free('classic', 'Classic carrier'), buy('glossy', 'Gummy gloss', 280), buy('wood', 'Wooden tray', 340), buy('checker', 'Checkerboard', 420), buy('candy', 'Candy cane', 480), buy('cloud', 'Cloud', 600), earn('gilded', 'Gilded', 'served', 1000, 'Serve 1,000 orders')] },
  fx: { n: 'Serve effect', g: 'cafe', items: [free('spark', 'Sparkle'), buy('hearts', 'Hearts', 220), buy('bubbles', 'Bubbles', 260), buy('confetti', 'Confetti', 320), buy('petals', 'Petals', 360), buy('beans', 'Bean burst', 400), earn('fireworks', 'Fireworks', 'comboBest', 15, 'Reach a 15-order combo')] },
  music: { n: 'Music', g: 'cafe', items: [free('bossa', 'Boardwalk bossa'), free('off', 'No music'), buy('uke', 'Ukulele sunshine', 350), buy('lofi', 'Rainy lo-fi', 500), buy('waltz', 'Harbor waltz', 650)] },
};
const itemOf = (cat, id) => CATS[cat].items.find(x => x.id === id) || CATS[cat].items[0];
const TOOLS = {
  rewind: { n: 'Rewind', d: 'Take back your last tray.', day: 2 },
  hint: { n: 'Hint', d: 'Points to the smartest next tray.', day: 1, price: 25 },
  spot: { n: 'Spot', d: 'Adds one more space on the counter for this shift, up to two.', day: 2, price: 60 },
  lane: { n: 'Express', d: 'Pulls the cups your counter trays need to the front of the belt.', day: 3, price: 90 },
  remix: { n: 'Remix', d: 'Trades tray colors so the ones you can reach match what is coming.', day: 4, price: 70 },
  tongs: { n: 'Tongs', d: 'Grab any tray you can see, even one that is stuck underneath.', day: 5, price: 60 },
};
const BADGES = [
  ['d1', 'Open for business', 'Finish your first day', 'days', 1, 30], ['d10', 'Regular hours', 'Finish 10 days', 'days', 10, 80], ['d30', 'Local favorite', 'Finish 30 days', 'days', 30, 200], ['d75', 'Bay landmark', 'Finish 75 days', 'days', 75, 500],
  ['r1', 'Rush survivor', 'Clear a rush hour', 'rush', 1, 50], ['r10', 'Cool under pressure', 'Clear 10 rush hours', 'rush', 10, 200], ['c1', 'Two thumbs up', 'Impress Madame Crumb', 'critics', 1, 100],
  ['s50', 'Star service', 'Collect 50 stars', 'stars', 50, 150], ['p10', 'Perfectionist', 'Earn 3 stars on 10 days', 'perfect', 10, 150],
  ['o100', 'Order up', 'Serve 100 orders', 'served', 100, 60], ['o500', 'Counter legend', 'Serve 500 orders', 'served', 500, 200], ['f200', 'Piping hot', 'Serve 200 orders with full hearts', 'fresh', 200, 150],
  ['k5', 'Triple shot', 'Reach a 5-order combo', 'comboBest', 5, 50], ['k10', 'Caffeine rush', 'Reach a 10-order combo', 'comboBest', 10, 120],
  ['n1', 'Hands only', 'Finish a day without power-ups', 'clean', 1, 30], ['n10', 'Pure skill', 'Finish 10 days without power-ups', 'clean', 10, 150],
  ['b50', 'Bean counter', 'Collect 50 golden beans', 'beans', 50, 80], ['y1', 'Daily grind', 'Finish a daily special', 'dailies', 1, 40], ['y7', 'Seven-day blend', 'Reach a 7-day daily streak', 'streakBest', 7, 200],
  ['z10', 'Slow sipper', 'Finish 10 chill shifts', 'chill', 10, 60], ['g3', 'Good company', 'Reach silver with 3 regulars', 'silver', 3, 150], ['w15', 'Wardrobe change', 'Own 15 items from the shop', 'bought', 15, 150],
];
const RANKS = ['Trainee', 'Cup stacker', 'Milk steamer', 'Bean sorter', 'Foam artist', 'Latte lover', 'Shift lead', 'Roast master', 'Flavor wizard', 'Counter captain', 'Espresso ace', 'Boardwalk star', 'Brew boss', 'Café owner', 'Pride of the pier', 'Bay celebrity', 'Golden ladle', 'Coffee royalty', 'Living legend', 'Brewberry icon'];
const rankNeed = r => Math.round(150 * Math.pow(r, 1.5));
const rankOf = xp => { let r = 0; while (xp >= rankNeed(r + 1) && r < 98) r++; return r };
const rankName = r => RANKS[Math.min(r, RANKS.length - 1)];
const GIFTS = [30, 35, 45, 60, 75, 90, 160];
const REG = [[5, 'Bronze', '#c98352', 20], [20, 'Silver', '#aeb8c9', 60], [60, 'Gold', '#ffc22e', 200]];
const regLevel = n => REG.filter(r => n >= r[0]).length;

/* ---------- save ---------- */
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const yKey = () => { const d = new Date(); return dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)) };
const freshStats = () => ({ days: 0, rush: 0, critics: 0, stars: 0, perfect: 0, served: 0, fresh: 0, cups: 0, clean: 0, comboBest: 0, beans: 0, dailies: 0, streakBest: 0, chill: 0 });
const freshEq = () => ({ skin: '1', hair: 'pony', hairc: 'cocoa', face: 'none', hat: 'visor', top: 'coral', apron: 'teal', view: 'bay', wall: 'mint', counter: 'seaside', pet: 'none', cup: 'paper', tray: 'classic', fx: 'spark', music: 'bossa' });
const freshSave = () => ({ v: 1, t: 0, name: 'Brewberry Bay', coins: 150, xp: 0, day: 1, chillN: 1, stats: freshStats(), own: [], eq: freshEq(), inv: { hint: 3, spot: 2, lane: 2, remix: 2, tongs: 2 }, reg: {}, met: ['juniper', 'marlow', 'bea', 'otis'], dayStars: {}, badges: [], newBadge: 0, runs: {}, daily: { last: '', streak: 0 }, login: { last: '', day: 0 }, seen: {}, sfx: true, music: true, buzz: true });
let S = freshSave(), bootFresh = true;
const CL = { ref: null, ready: false, busy: false, dirty: false, t: 0, state: 'device' };
function adopt(o) {
  const b = freshSave(); S = Object.assign(b, o || {});
  S.stats = Object.assign(freshStats(), S.stats); S.eq = Object.assign(freshEq(), S.eq); S.inv = Object.assign(freshSave().inv, S.inv); for (const k of ['reg', 'dayStars', 'runs', 'seen']) S[k] = S[k] || {};
  for (const c in CATS) if (!CATS[c].items.some(i => i.id === S.eq[c])) S.eq[c] = freshEq()[c];
}
function store() { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) { } }
function save(now) { S.t = Date.now(); store(); if (CL.ready) { clearTimeout(CL.t); CL.t = setTimeout(push, now ? 0 : 900) } }
async function push() {
  if (!CL.ready) return; if (CL.busy) { CL.dirty = true; return } CL.busy = true; CL.dirty = false;
  try { await CL.ref.set({ s: JSON.stringify(S), t: S.t || Date.now() }); CL.state = 'cloud' } catch (e) { CL.state = 'error' }
  CL.busy = false; if (CL.dirty) push();
}
const flush = () => { if (CL.ready && S.t) { clearTimeout(CL.t); push() } };
document.addEventListener('visibilitychange', () => { if (document.hidden) flush() }); addEventListener('pagehide', flush);
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
async function cloudInit(onLoad) {
  try {
    if (!(window.claude && window.claude.use)) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const ref = db.doc('data/users/' + id + '/save'); let snap = null;
    for (let k = 0; k < 4; k++) { snap = await within(ref.get(), 10000); if (!snap.metadata || !snap.metadata.fromCache) break; await new Promise(r => setTimeout(r, 2000)) }
    if (snap.metadata && snap.metadata.fromCache) return;
    CL.ref = ref;
    if (snap.exists) { let far = null; try { far = JSON.parse(snap.data().s) } catch (e) { } if (far && far.v && (bootFresh && !S.t || (far.t || 0) > (S.t || 0))) { adopt(far); store(); onLoad() } }
    CL.ready = true; CL.state = 'cloud'; if (S.t) push();
  } catch (e) { CL.state = 'device' }
}

/* ---------- owning and earning ---------- */
const statOf = k => k.startsWith('reg:') ? S.reg[k.slice(4)] || 0 : k === 'silver' ? Object.values(S.reg).filter(n => regLevel(n) >= 2).length : k === 'bought' ? S.own.length : S.stats[k] || 0;
const owns = (cat, it) => it.price === 0 || S.own.includes(cat + ':' + it.id);
const toolOpen = k => S.day >= TOOLS[k].day;
const streakNow = () => S.daily.last === dayKey() || S.daily.last === yKey() ? S.daily.streak : 0;
/* checks every earned item and badge, hands them over, and returns what is new */
function claim() {
  const got = [];
  for (const c in CATS) for (const it of CATS[c].items) if (it.unlock && !owns(c, it) && statOf(it.unlock[0]) >= it.unlock[1]) { S.own.push(c + ':' + it.id); got.push({ k: 'item', cat: c, it }) }
  for (const [id, n, d, k, goal, rw] of BADGES) if (!S.badges.includes(id) && statOf(k) >= goal) { S.badges.push(id); S.coins += rw; S.newBadge++; got.push({ k: 'badge', n, d, rw }) }
  return got;
}
