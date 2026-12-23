// Zvuky, hudba a karaoke.
const $ = id => document.getElementById(id);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

// --- zvuky ze souborů; dokud soubor chybí, jen to pípne ---
const SOUNDS = { miss: 'zvuky/report.mp3', hit: 'zvuky/zasah.mp3' };
let ctx;
const audio = {};
for (const k in SOUNDS) {
  const a = audio[k] = new Audio();
  a.preload = 'auto';
  a.onerror = () => { a.broken = true; };
  a.src = SOUNDS[k];
}
function play(kind) {
  const a = audio[kind];
  if (a.broken) return sfx(kind);
  a.muted = false; a.currentTime = 0;
  a.play().catch(() => { if (a.broken) sfx(kind); });
}
function unlockAudio() { // mobily pustí zvuk jen po klepnutí
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) { ctx = ctx || new AC(); if (ctx.state !== 'running') ctx.resume(); }
  for (const a of Object.values(audio)) {
    if (a.broken || a.unlocked) continue;
    a.muted = true;
    a.play().then(() => { a.unlocked = true; if (a.muted) { a.pause(); a.currentTime = 0; a.muted = false; } }).catch(() => {});
  }
}

// --- vyrobené zvuky: [tvar vlny, frekvence od, do, délka, hlasitost, šum] ---
const SFX = {
  hit: ['square', 520, 90, .15, .2, 0], miss: ['sawtooth', 240, 70, .5, .2, 0],
  throw: ['sine', 300, 700, .12, .08, 0], splat: ['sine', 180, 50, .22, .25, .5], slap: ['triangle', 700, 120, .09, .15, .7],
  boing: ['sine', 160, 620, .28, .25, 0], moo: ['sawtooth', 170, 95, .55, .12, 0], tick: ['square', 900, 900, .04, .08, 0],
  pop: ['triangle', 900, 1500, .35, .2, .35], boom: ['sawtooth', 110, 30, .6, .3, .6], good: ['triangle', 880, 1320, .12, .12, 0],
};
let noiseBuf;
function sfx(name) {
  if (!ctx) return;
  const [type, f0, f1, len, vol, noise] = SFX[name], t = ctx.currentTime;
  const gain = v => { const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); g.connect(ctx.destination); return g; };
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + len);
  o.connect(gain(vol)); o.start(t); o.stop(t + len);
  if (noise) {
    if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const n = ctx.createBufferSource(); n.buffer = noiseBuf; n.connect(gain(noise * .5)); n.start(t); n.stop(t + len);
  }
}

// --- hudba ---
const TRACKS = [
  { id: 'dechovka', name: 'Dechovka', bpm: 146 },
  { id: 'diskoteka', name: 'Diskotéka', bpm: 136 },
  { id: 'koleda', name: 'Koleda', bpm: 112 },
  { id: 'metal', name: 'Metal', bpm: 140 },
  { id: 'country', name: 'Country', bpm: 138 },
  { id: 'reggae', name: 'Reggae', bpm: 116 },
]; // soubory zvuky/hudba-<id>.mp3
const music = new Audio();
music.loop = true; music.preload = 'auto'; music.volume = .7;
let musicOn = store.get('payne-music') !== 'off';
let mySong = TRACKS.find(t => t.id === store.get('payne-track')) || TRACKS[0];
let song = null;     // co je právě nahrané; v rytmické hře mají všichni stejnou
let preview = false; // ukázka v menu
function loadSong(t) { if (t !== song) { song = t; music.src = `zvuky/hudba-${t.id}.mp3`; } }
function syncMusic() {
  $('music').setAttribute('aria-pressed', musicOn);
  const clock = !!round?.g.rhythm; // tady hudba odměřuje hru, takže se jen ztlumí
  music.muted = clock && !musicOn;
  if (clock || (musicOn && (round || preview))) music.play().catch(() => {}); else music.pause();
}

// Karaoke (texty jsou v js/texty.js): každá slabika je na jednu dobu, řádek má 8 dob, předehra taky 8.
const lyrics = id => { const [r, a, b] = TEXTS[id]; return [...r, ...a, ...r, ...b]; };
let shownLine = '';
function drawLyrics() {
  const beat = music.paused || music.muted ? -99 : (music.currentTime + .1) * song.bpm / 60 - 8;
  const line = beat < -1 ? -1 : Math.min(15, Math.max(0, Math.floor((beat + .5) / 8)));
  const key = song.id + line;
  if (key !== shownLine) {
    shownLine = key;
    let at = 0;
    $('lyrics').replaceChildren(...(line < 0 ? [] : lyrics(song.id)[line].split(' ').flatMap(w => {
      const el = document.createElement('span');
      el.dataset.at = at;
      at += w.split('-').length;
      el.textContent = w.replaceAll('-', '').replace('_', '\u00a0');
      return [el, ' '];
    })));
  }
  for (const el of $('lyrics').children) el.classList.toggle('sung', beat - line * 8 >= el.dataset.at);
}
