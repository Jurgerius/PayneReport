// Bouchání: vyskakuje z devíti děr, bod má ten, kdo ho švihne první.
{
  const holes = Array.from({ length: 9 }, () => {
    const el = document.createElement('div');
    el.className = 'hole';
    el.innerHTML = '<div class="clip"><div class="guy"><div class="body"></div><img class="face" alt="" draggable="false"></div></div><div class="fx"></div>';
    $('board').append(el);
    const h = { el, img: el.querySelector('img'), fx: el.querySelector('.fx'), k: -1 };
    h.img.src = PLACEHOLDER;
    el.addEventListener('pointerdown', () => whack(h));
    return h;
  });
  const lower = () => holes.forEach(h => { h.k = -1; h.el.classList.remove('up', 'hit'); });
  function fx(h, s, bad, color) {
    h.fx.textContent = s;
    h.fx.style.color = color || '';
    h.fx.className = 'fx' + (bad ? ' bad' : '');
    void h.fx.offsetWidth;
    h.fx.classList.add('show');
  }
  function bonk(k, color) {
    const p = round.world.pops[k], h = holes[p.hole];
    if (p.bonked) return;
    p.bonked = performance.now();
    if (h.k === k) { h.el.classList.add('hit'); fx(h, 'PRÁSK!', false, color); }
  }
  function whack(h) {
    if (!round?.g.dom || h.k < 0) return;
    const k = h.k, p = round.world.pops[k], t = elapsed();
    if (p.bonked || p.reported || t > p.end + 80) return;
    bonk(k, others().length ? colorOf(myColor)[1] : '');
    play('hit');
    claim(k, t);
  }
  addGame({
    id: 'bouchani', name: 'Bouchání', seconds: 30, label: 'Zásahy', dom: true, whip: true,
    desc: 'Vyskakuje z děr. Švihni ho bičem, než zaleze zpátky.',
    icon: '<ellipse cx="12" cy="18" rx="9" ry="3"/><path d="M7 17V9a5 5 0 0 1 10 0v8M10 9h.01M14 9h.01"/>',
    init(rnd, players) {
      lower();
      const len = this.seconds * 1000, pops = [], freeAt = Array(9).fill(0), speed = Math.min(2.4, 1 + .35 * (players - 1));
      let last = -1;
      for (let at = 200; at < len - 500;) {
        const p = at / len, free = freeAt.map((f, i) => i).filter(i => freeAt[i] <= at && i !== last), r = rnd(), face = rnd();
        if (free.length) {
          const hole = last = free[Math.floor(r * free.length)], end = at + 1250 - 600 * p;
          pops.push({ hole, face, at, end });
          freeAt[hole] = end + 450;
        }
        at += (950 - 450 * p) / speed;
      }
      return { pops };
    },
    clear: lower,
    valid: (k, t) => { const p = round.world.pops[k]; return p && t > p.at - 50 && t < p.end + 100; },
    onClaim: (k, col) => bonk(k, colorOf(col)[1]),
    scores() {
      const s = new Map([...round.claims.keys()].map(w => [w, 0]));
      let missed = 0;
      round.world.pops.forEach((p, k) => { const w = winner(k); if (w) s.set(w.who, s.get(w.who) + 1); else if (p.reported) missed++; });
      round.missed = missed;
      return s;
    },
    frame(t, now) {
      const grace = others().length ? 250 : 0; // chvilka na to, než dorazí cizí zásah
      round.world.pops.forEach((p, k) => {
        const h = holes[p.hole], hold = p.bonked && now - p.bonked <= 260;
        const up = t >= p.at && t < p.end && (!p.bonked || hold);
        if (up && h.k !== k) {
          h.k = k;
          const img = faceImage(p.face);
          if (img) { h.img.src = img.src; h.img.classList.toggle('cut', isCut(img.src)); }
          h.el.classList.remove('hit');
          h.el.classList.add('up');
        } else if (!up && h.k === k && !hold) {
          h.k = -1;
          h.el.classList.remove('up', 'hit');
        }
        if (t >= p.end + grace && !p.reported && !winner(k)) {
          p.reported = true;
          if (t - p.end < 1000) { fx(h, 'Report!', true); play('miss'); }
          drawScores();
        }
      });
    },
  });
}
