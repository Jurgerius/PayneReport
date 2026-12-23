// Společné jádro: kolo, skóre, hráči, síť a menu. Jednotlivé hry jsou v js/hry/.
//
// Hra = addGame({ id, name, desc, icon, seconds, label, init, frame, ... }):
//   init(rnd, n)        svět ze seedu, všem hráčům vyjde stejný (n = počet hráčů)
//   frame(t, now)       každý snímek; t = ms od začátku kola
//   down/move(p, t)     klepnutí a pohyb; p = {x, y} na ploše 400 × 436
//   scores()            Map hráč -> body; když chybí, sčítají se round.pts
//   valid(k, t)         kontrola cizích zásahů, onClaim(k, col) jejich vykreslení
//   onAct(a, col)       cizí jednorázová akce poslaná přes act(...)
const GAMES = [];
const addGame = g => GAMES.push(g);
const W = 400, H = 436, ME = 'me';
const isNum = Number.isFinite;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

const COLORS = [['Červený', '#e94f37'], ['Modrý', '#2f7de1'], ['Zelený', '#35a853'], ['Fialový', '#9b4fd1'],
  ['Růžový', '#ff6fb5'], ['Bílý', '#f7f7f2'], ['Tyrkysový', '#20c5c0'], ['Černý', '#33393b']];
const colorOf = c => COLORS[c] || COLORS[0];

// --- fotky ---
const PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100">
<rect width="100" height="100" fill="#f3bd8e"/><path d="M0 0h100v30Q75 14 50 24T0 34z" fill="#5a3420"/>
<g fill="#fff" stroke="#16282b" stroke-width="3"><circle cx="33" cy="47" r="10"/><circle cx="67" cy="47" r="10"/></g>
<circle cx="35" cy="49" r="4"/><circle cx="65" cy="49" r="4"/><path d="M46 60q4 5 8 0" fill="none" stroke="#a8693c" stroke-width="3"/>
<path d="M30 72q20 18 40 0z" fill="#8f1d18" stroke="#16282b" stroke-width="3"/></svg>`);
const loadImage = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const isCut = src => /\.(png|webp)$/.test(src); // výřez s průhledným pozadím
const photos = [];
let placeholder = null;
(async () => {
  placeholder = await loadImage(PLACEHOLDER);
  for (let n = 1; n <= 20; n++) {
    const found = (await Promise.all(['jpg', 'jpeg', 'png', 'webp'].map(e => loadImage(`fotky/${n}.${e}`)))).find(Boolean);
    if (!found) break;
    photos.push(found);
  }
})();
const faceImage = f => photos.length ? photos[Math.floor(f * photos.length)] : placeholder;

// --- kreslení ---
const stage = $('stage'), g2 = stage.getContext('2d');
function fitStage() {
  const w = Math.round(stage.clientWidth * Math.min(2, devicePixelRatio || 1));
  if (!w) return;
  if (stage.width !== w) { stage.width = w; stage.height = Math.round(w * H / W); }
  g2.setTransform(stage.width / W, 0, 0, stage.height / H, 0, 0);
}
// hlava se středem v (x, y); o = { rot, sx, sy }
function drawHead(face, x, y, h, o = {}) {
  const img = faceImage(face);
  if (!img) return;
  g2.save();
  g2.translate(x, y);
  g2.rotate(o.rot || 0);
  g2.scale(o.sx || 1, o.sy || 1);
  if (isCut(img.src)) {
    const w = h * img.naturalWidth / img.naturalHeight;
    g2.drawImage(img, -w / 2, -h / 2, w, h);
  } else {
    const w = h * .8, s = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s;
    g2.beginPath(); g2.ellipse(0, 0, w / 2, h / 2, 0, 0, 7);
    g2.save(); g2.clip(); g2.drawImage(img, -iw / 2, -ih / 2, iw, ih); g2.restore();
    g2.lineWidth = 3; g2.strokeStyle = '#16282b'; g2.stroke();
  }
  g2.restore();
}
function shape(fill, path, line = 3) {
  g2.beginPath(); path(g2);
  if (fill) { g2.fillStyle = fill; g2.fill(); }
  if (line) { g2.lineWidth = line; g2.strokeStyle = '#16282b'; g2.lineJoin = 'round'; g2.stroke(); }
}
const circle = (x, y, r, fill, line = 3) => shape(fill, c => c.arc(x, y, r, 0, 7), line);
const box = (x, y, w, h, r, fill, line = 3) => shape(fill, c => c.roundRect(x, y, w, h, r), line);
function text(s, x, y, size, fill = '#fff', align = 'center') {
  g2.font = `bold ${size}px "Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif`;
  g2.textAlign = align; g2.textBaseline = 'middle'; g2.lineJoin = 'round';
  g2.lineWidth = size / 5; g2.strokeStyle = '#16282b'; g2.strokeText(s, x, y);
  g2.fillStyle = fill; g2.fillText(s, x, y);
}
function poop(x, y, s, color) { // tři patra a špička, světlý lesk
  const X = k => x + k * s, Y = k => y + k * s;
  const tier = (w, top, h) => shape(color, c => c.roundRect(X(-w), Y(top), 2 * w * s, h * s, h * s / 2), 2.5);
  tier(20, 2, 12);
  tier(14, -6, 11);
  shape(color, c => { c.moveTo(X(-9), Y(-4)); c.quadraticCurveTo(X(-12), Y(-12), X(-3), Y(-14)); c.quadraticCurveTo(X(3), Y(-16), X(2), Y(-23)); c.quadraticCurveTo(X(12), Y(-16), X(9), Y(-4)); c.closePath(); }, 2.5);
  g2.globalAlpha *= .55;
  shape('#fff', c => { c.roundRect(X(-14), Y(5), 9 * s, 3 * s, 1.5 * s); c.roundRect(X(-9), Y(-3), 6 * s, 2.6 * s, 1.3 * s); }, 0);
  g2.globalAlpha /= .55;
}
let floats = [], bits = [];
const say = (s, x, y, fill = '#fff', size = 26) => floats.push({ s, x: clamp(x, 60, W - 60), y, fill, size, at: performance.now() });
function burst(x, y, colors, n = 14, v = .25) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 7, k = v * (.4 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - .1, r: 3 + Math.random() * 5, c: colors[i % colors.length], at: performance.now() }); }
}
function drawEffects(now) {
  bits = bits.filter(b => now - b.at < 900);
  for (const b of bits) { const d = now - b.at; circle(b.x + b.vx * d, b.y + b.vy * d + .0005 * d * d, b.r, b.c, 1.5); }
  floats = floats.filter(f => now - f.at < 800);
  for (const f of floats) { const d = (now - f.at) / 800; g2.globalAlpha = Math.min(1, 2 - 2 * d); text(f.s, f.x, f.y - 34 * d, f.size, f.fill); g2.globalAlpha = 1; }
}

// --- kolo ---
let round = null; // { id, game, seed, n, song, start, g, world, pts, missed, claims, colors, peers }
const doneRounds = new Set(); // dohraná i opuštěná kola, ať mě síť nevtáhne zpátky
let raf = 0, myColor = 0, room = null, lastPublish = 0, gameIndex = 0, tonight = 0, results = null;
gameIndex = Math.max(0, +store.get('payne-game') || 0);

const elapsed = () => performance.now() - round.start;
const length = () => round.g.seconds * 1000;
const others = () => room ? room.peers().filter(p => !p.sameTab && p.kind === 'viewer' && validCol(p.presence.col)) : [];
const validCol = c => Number.isInteger(c) && c >= 0 && c < COLORS.length;
const label = who => who === ME ? room?.peers().find(p => p.sameTab)?.peer || '' : who;
const colOf = who => who === ME ? myColor : round.colors.get(who);

function winner(k) { // kdo trefil cíl k první
  let w = null;
  for (const [who, m] of round.claims) {
    const t = m.get(k);
    if (t !== undefined && (!w || t < w.t || (t === w.t && label(who) < label(w.who)))) w = { who, t };
  }
  return w;
}
function claim(k, t) { round.claims.get(ME).set(k, Math.round(t)); publish(); drawScores(); }
function addPts(n) { if (elapsed() > length()) return; round.pts += n; publish(); drawScores(); }
let lastMiss = 0;
function report(x, y) { // utekl nebo ses netrefil
  round.missed++;
  if (x !== undefined) say('Report!', x, y, '#ff6a55');
  if (performance.now() - lastMiss > 700) { lastMiss = performance.now(); play('miss'); }
  drawScores();
}
function scores() {
  if (round.g.scores) return round.g.scores();
  return new Map([[ME, round.pts], ...round.peers]);
}
function frame() {
  if (!round) return;
  const t = elapsed(), now = performance.now(), g = round.g;
  $('count').hidden = t >= 0;
  if (t < 0) $('count').textContent = Math.ceil(-t / 1000);
  $('time').textContent = clamp(Math.ceil((length() - t) / 1000), 0, g.seconds);
  if (!g.dom) { fitStage(); g2.clearRect(0, 0, W, H); }
  g.frame(t, now);
  if (!g.dom) drawEffects(now);
  if (t >= length() + (others().length ? 400 : 0)) return finish();
  if (round.fin && now - round.fin > 900 && others().every(p => p.presence.round?.id !== round.id || p.presence.fin)) return finish();
  if (now - lastPublish > 500) publish();
  raf = requestAnimationFrame(frame);
}
function begin(r) {
  const running = !!round;
  if (round?.g.clear) round.g.clear();
  const g = GAMES[r.game];
  round = { ...r, g, pts: 0, missed: 0, claims: new Map([[ME, new Map()]]), colors: new Map(), peers: new Map() };
  round.world = g.init(rng(r.seed), r.n);
  floats = []; bits = []; preview = false; lastAct = null;
  document.body.className = 'playing' + (g.dom ? ' dom' : '') + (g.whip ? ' haswhip' : '');
  $('label').textContent = g.label;
  loadSong(g.rhythm ? TRACKS[r.song] : mySong);
  syncMusic();
  readPeers();
  drawScores();
  publish();
  if (!running) { scrollTo(0, 0); raf = requestAnimationFrame(frame); }
}
function start() {
  unlockAudio();
  if (round) return;
  const n = 1 + others().length, seed = Math.floor(Math.random() * 2 ** 32);
  begin({ id: Date.now().toString(36) + '-' + seed.toString(36), game: gameIndex, seed, n, song: TRACKS.indexOf(mySong), start: performance.now() + (n > 1 ? 3000 : 800) });
}
function leave() {
  round.g.clear?.();
  myWhip.show(false);
  doneRounds.add(round.id);
  round = null;
  cancelAnimationFrame(raf);
  document.body.className = '';
  $('count').hidden = true;
  loadSong(mySong);
  syncMusic();
}
function quit() { // zpět do menu uprostřed kola; ostatní hrají dál
  if (!round) return;
  leave();
  results = null;
  $('title').textContent = 'Vyber si hru';
  $('text').textContent = '';
  $('start').textContent = 'Hrát';
  publish();
  drawLobby();
}
function finish() {
  const s = scores(), mine = s.get(ME), g = round.g, missed = round.missed;
  const table = [...s].map(([who, score]) => ({ who, score, color: colOf(who) })).sort((a, b) => b.score - a.score);
  leave();
  const key = g.id === 'bouchani' ? 'payne-best' : 'payne-best-' + g.id, best = +store.get(key) || 0, record = mine > best;
  if (record) store.set(key, mine);
  const multi = table.length > 1;
  if (multi) tonight += table.filter(r => r.score < mine).length; // bod za každého poraženého
  $('title').textContent = multi ? (table[0].score === table[1].score ? 'Remíza!' : table[0].who === ME ? 'Vyhráváš!' : `Vyhrává ${colorOf(table[0].color)[0].toLowerCase()}!`)
    : record ? 'Nový rekord!' : 'Konec hry';
  $('text').textContent = `${g.name}. ${g.label}: ${mine}. Report: ${missed}. Rekord: ${Math.max(best, mine)}.`;
  $('start').textContent = 'Hrát znovu';
  results = multi ? table : null;
  $('start').disabled = true; // ať se poslední klik netrefí do tlačítka
  setTimeout(() => { $('start').disabled = false; }, 600);
  publish();
  drawLobby();
}

// --- výpis hráčů a menu ---
function chip(color, me, score, short) {
  const el = document.createElement('span'), dot = document.createElement('i');
  el.className = 'chip' + (me ? ' me' : '');
  dot.style.setProperty('--c', colorOf(color)[1]);
  el.append(dot, short ? (me ? 'Ty' : '') : colorOf(color)[0] + (me ? ' (ty)' : ''));
  if (score !== undefined) { const b = document.createElement('b'); b.textContent = score; el.append(b); }
  return el;
}
function drawScores() {
  if (!round) return;
  const s = scores();
  $('score').textContent = s.get(ME);
  $('missed').textContent = round.missed;
  $('players').replaceChildren(...(s.size > 1 ? [...s].map(([w, n]) => chip(colOf(w), w === ME, n, s.size > 3)) : []));
}
let lobbyKey = '';
function drawLobby() {
  if (round) return;
  const peers = others(), key = JSON.stringify([myColor, tonight, results?.map(r => [r.color, r.score]), peers.map(p => [p.presence.col, p.presence.tot, !!p.presence.round]), !!room]);
  if (key === lobbyKey) return;
  lobbyKey = key;
  const tot = p => isNum(p.presence.tot) ? p.presence.tot : 0;
  $('list').replaceChildren(...(results ? results.map(r => chip(r.color, r.who === ME, r.score)) : peers.length ? [chip(myColor, true), ...peers.map(p => chip(p.presence.col))] : []));
  $('net').hidden = !room;
  const night = [[myColor, tonight], ...peers.map(p => [p.presence.col, tot(p)])].sort((a, b) => b[1] - a[1]);
  $('net').textContent = !peers.length ? 'Víc hráčů: nasdílej odkaz, a kdo ho otevře, hraje s tebou.'
    : `Hráčů: ${peers.length + 1}. ${peers.some(p => p.presence.round) ? 'Ostatní ještě dohrávají.' : 'Kolo se spustí všem.'}` + (night.some(x => x[1]) ? ' Turnaj: ' + night.map(([c, n]) => `${colorOf(c)[0].toLowerCase()} ${n}`).join(', ') + '.' : '');
}
function pressed(group, i) { [...group.children].forEach((b, j) => b.setAttribute('aria-pressed', i === j)); }
function pickGame(i) {
  gameIndex = i;
  store.set('payne-game', i);
  pressed($('games'), i);
  $('desc').textContent = GAMES[i].desc;
}
function pickSong(t) {
  mySong = t;
  loadSong(t);
  store.set('payne-track', t.id);
  pressed($('tracks'), TRACKS.indexOf(t));
  preview = musicOn = true;
  store.set('payne-music', 'on');
  syncMusic();
}

// --- hra po síti (jen na claude.ai; jinde se hraje sólo) ---
const peerWhips = new Map(), seenAt = new Map(), seenBam = new Map(), seenAct = new Map();
let cursor = null, bams = 0, acts = 0, lastAct = null;
function act(...a) { lastAct = [++acts, ...a.map(v => Math.round(v * 100) / 100)]; publish(); } // ostatní ji uvidí, ale nikde se neukládá
function publish() {
  if (!room) return;
  lastPublish = performance.now();
  room.presence({
    col: myColor, cur: cursor, bam: bams, act: lastAct, tot: tonight,
    round: round && { id: round.id, game: round.game, seed: round.seed, n: round.n, song: round.song, el: Math.round(elapsed()) },
    hits: round ? [...round.claims.get(ME)].flat() : null,
    pts: round ? round.pts : null, fin: round?.fin ? 1 : null,
  }).catch(() => {});
}
function pickColor() {
  const used = others(), self = room.peers().find(p => p.sameTab);
  // při shodě barvy ustoupí ten s vyšším označením
  if (used.some(p => p.presence.col === myColor && (!self || p.peer < self.peer))) {
    const taken = new Set(used.map(p => p.presence.col)), free = COLORS.findIndex((_, i) => !taken.has(i));
    if (free >= 0) { myColor = free; myWhip.color(myColor); publish(); }
  }
}
const validRound = r => r && typeof r.id === 'string' && r.id.length < 40 && isNum(r.seed) && isNum(r.el) && isNum(r.n) && GAMES[r.game] && TRACKS[r.song] && r.el < GAMES[r.game].seconds * 1000;
function readPeers() {
  if (!room) return;
  let changed = false;
  for (const p of others()) {
    const d = p.presence, r = d.round;
    if (validRound(r) && !doneRounds.has(r.id)) {
      const fresh = performance.now() - (seenAt.get(p.peer) || 0) < 60, startAt = performance.now() - r.el;
      if (fresh && (!round || r.id < round.id)) // dva starty naráz: platí dřívější
        return begin({ id: r.id, game: r.game, seed: r.seed, n: clamp(Math.round(r.n), 1, 20), song: r.song, start: startAt });
      if (fresh && round.id === r.id && startAt < round.start) round.start = startAt; // nejmenší zpoždění = nejpřesnější
    }
    if (!round || r?.id !== round.id) continue;
    if (!round.claims.has(p.peer)) { round.claims.set(p.peer, new Map()); round.peers.set(p.peer, 0); seenAct.set(p.peer, d.act?.[0]); changed = true; }
    round.colors.set(p.peer, d.col);
    if (isNum(d.pts) && d.pts !== round.peers.get(p.peer)) { round.peers.set(p.peer, clamp(Math.round(d.pts), -999, 99999)); changed = true; }
    const theirs = round.claims.get(p.peer), hits = Array.isArray(d.hits) ? d.hits : [];
    for (let i = 0; i + 1 < hits.length && i < 1200; i += 2) {
      const k = hits[i], t = hits[i + 1];
      if (!Number.isInteger(k) || !isNum(t) || theirs.has(k) || !round.g.valid?.(k, t)) continue;
      theirs.set(k, t); changed = true;
      round.g.onClaim?.(k, d.col);
    }
    if (Array.isArray(d.act) && d.act.length < 8 && d.act.every(isNum) && d.act[0] !== seenAct.get(p.peer)) {
      seenAct.set(p.peer, d.act[0]);
      round.g.onAct?.(d.act.slice(1), d.col);
    }
  }
  if (changed) drawScores();
}
const area = () => (round?.g.dom ? $('board') : stage).getBoundingClientRect();
function drawPeerWhips() {
  const here = new Set(), b = round?.g.whip ? area() : null;
  for (const p of others()) {
    here.add(p.peer);
    let h = peerWhips.get(p.peer);
    if (!h) peerWhips.set(p.peer, h = makeWhip(true));
    const c = p.presence.cur;
    h.color(p.presence.col);
    const ok = b && p.presence.round?.id === round.id && Array.isArray(c) && isNum(c[0]) && isNum(c[1]) && Math.abs(c[0] - .5) < .7 && Math.abs(c[1] - .5) < .7;
    h.show(!!ok);
    if (ok) h.move(b.left + c[0] * b.width, b.top + c[1] * b.height);
    if (seenBam.has(p.peer) && seenBam.get(p.peer) !== p.presence.bam) h.bam();
    seenBam.set(p.peer, p.presence.bam);
  }
  for (const [id, h] of peerWhips) if (!here.has(id)) { h.remove(); peerWhips.delete(id); }
}
async function connect() {
  const r = await window.claude?.use?.('room').catch(() => null);
  if (!r) return;
  room = r;
  const lost = () => { room = null; peerWhips.forEach(h => h.remove()); peerWhips.clear(); drawLobby(); };
  room.onPeers(ch => {
    if (!room) return;
    const now = performance.now();
    [...ch.updated, ...ch.joined].forEach(p => seenAt.set(p.peer, p.updatedAt && Date.now() - p.updatedAt > 100 ? 0 : now));
    pickColor(); readPeers(); drawPeerWhips(); drawLobby();
  }, lost);
  publish();
  drawLobby();
}

// --- myš a prst ---
let myWhip, hideTimer;
function pointer(e, tap) {
  if (!round) return;
  const b = area(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
  const inside = x > -.05 && x < 1.05 && y > -.05 && y < 1.05, mouse = e.pointerType === 'mouse';
  cursor = [+x.toFixed(3), +y.toFixed(3)];
  if (round.g.whip) {
    myWhip.move(e.clientX, e.clientY);
    clearTimeout(hideTimer);
    myWhip.show(inside && (tap || mouse || e.pressure > 0));
    if (!mouse) hideTimer = setTimeout(() => myWhip.show(false), 450);
    if (tap && inside) { bams++; myWhip.bam(); }
  }
  publish();
  const t = elapsed();
  if (t < 0 || t > length()) return;
  const p = { x: x * W, y: y * H, at: e.timeStamp, mouse };
  if (tap) { if (inside) round.g.down?.(p, t); } else round.g.move?.(p, t);
}
function boot() {
  const button = (html, i, fn) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = html; b.onclick = () => fn(i); return b; };
  $('games').append(...GAMES.map((g, i) => button(`<svg viewBox="0 0 24 24" aria-hidden="true">${g.icon}</svg><span>${g.name}</span>`, i, pickGame)));
  $('tracks').append(...TRACKS.map(t => button(t.name, t, pickSong)));
  pickGame(GAMES[gameIndex] ? gameIndex : 0);
  pressed($('tracks'), TRACKS.indexOf(mySong));
  loadSong(mySong);
  $('text').textContent = 'Sedm způsobů, jak mu jednu vrazit.';
  $('start').onclick = start;
  $('back').onclick = quit;
  $('music').onclick = () => { musicOn = !musicOn; store.set('payne-music', musicOn ? 'on' : 'off'); syncMusic(); };
  myWhip = makeWhip(false);
  myWhip.color(myColor);
  addEventListener('pointermove', e => pointer(e, false));
  addEventListener('pointerdown', e => { unlockAudio(); syncMusic(); pointer(e, true); }, true);
  setInterval(drawLyrics, 50);
  syncMusic();
  drawLobby();
  connect();
}
