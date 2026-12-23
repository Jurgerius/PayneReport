// Fackovačka: obří hlava, švih přes ni je facka. Čím rychlejší, tím víc bodů. Občas uhne.
{
  const X = 200, Y = 225;
  function slap(dir, power, col, y) {
    const w = round.world;
    w.spin += dir * (.006 + power * .0016);
    w.hands.push({ dir, col, y: clamp(y, 120, 330), at: performance.now() });
    burst(X + dir * 60, clamp(y, 120, 330), ['#ffd23f', '#fff'], 4 + power, .3);
    sfx('slap');
  }
  function hand(x, y, dir, color) {
    g2.save(); g2.translate(x, y); g2.scale(dir, 1); g2.rotate(-.2);
    for (let i = 0; i < 4; i++) box(-24 + i * 13, -52 + Math.abs(i - 1.5) * 5, 12, 44, 6, color, 2.5);
    box(-26, -20, 54, 48, 14, color, 2.5);
    box(20, -8, 30, 13, 6, color, 2.5);
    g2.restore();
  }
  addGame({
    id: 'facka', name: 'Fackovačka', seconds: 25, label: 'Body',
    desc: 'Švihni prstem nebo myší přes obličej. Čím rychleji, tím víc bodů. Když uhne, nemávej.',
    icon: '<path d="M7 12V6a1.5 1.5 0 0 1 3 0V4.500a1.5 1.5 0 0 1 3 0V6a1.500 1.500 0 0 1 3 0v3a1.500 1.500 0 0 1 3 0v5a7 7 0 0 1-7 7c-4 0-5-2-8-7 1-2 2-1.500 3-1z"/>',
    init(rnd) {
      const ducks = [];
      for (let at = 2600 + rnd() * 1200; at < 24000; at += 2600 + rnd() * 2200) ducks.push({ at, end: at + 800 + rnd() * 500 });
      return { face: rnd(), ducks, rot: 0, spin: 0, hands: [], prev: null, next: 0, step: 0 };
    },
    duck(t) { const d = round.world.ducks.find(d => t > d.at - 260 && t < d.end + 200); return d ? clamp(Math.min((t - d.at) / 180, (d.end + 180 - t) / 180), 0, 1) : 0; },
    move(p, t) {
      const w = round.world, q = w.prev;
      w.prev = p;
      if (!q || p.at - q.at > 120 || p.at <= q.at || p.at < w.next) return;
      const speed = Math.hypot(p.x - q.x, p.y - q.y) / (p.at - q.at), dir = Math.sign(p.x - q.x);
      if (speed < .5 || (q.x - X) * (p.x - X) > 0 || !dir) return;
      const y = (p.y + q.y) / 2;
      if (Math.abs(y - Y) > 135) return;
      w.next = p.at + 170;
      if (this.duck(t) > .5) { report(X, 110); return; }
      const power = clamp(Math.round(speed * 2.5), 1, 10);
      slap(dir, power, myColor, y);
      say(power > 8 ? `MLASK! +${power}` : `+${power}`, X + dir * 90, y - 70, colorOf(myColor)[1], 20 + power * 2);
      addPts(power);
      act(dir, power, y);
    },
    down(p) { round.world.prev = p; },
    onAct: ([dir, power, y], col) => slap(Math.sign(dir) || 1, clamp(power, 1, 10), col, y || Y),
    frame(t, now) {
      const w = round.world, dt = Math.min(40, now - (w.step || now)), d = this.duck(t);
      w.step = now;
      for (let i = 0; i < dt; i++) { w.spin += -w.rot * .00016 - w.spin * .007; w.rot = clamp(w.rot + w.spin, -1.1, 1.1); }
      shape('#e9695c', c => c.rect(0, 0, W, H), 0);
      for (let i = 0; i < 12; i++) shape('#f2b632', c => { const a = i / 6 * Math.PI + t / 9000; c.moveTo(X, Y); c.arc(X, Y, 420, a, a + Math.PI / 12); c.closePath(); }, 0);
      const y = Y + d * 235, soon = w.ducks.some(k => t > k.at - 260 && t < k.at);
      box(X - 95, y + 105, 190, 260, 50, '#2b6fb3', 4);
      drawHead(w.face, X + Math.sin(w.rot) * 60, y + (soon ? 10 : 0), 280, { rot: w.rot, sx: 1 - Math.min(.18, Math.abs(w.spin) * 9), sy: 1 + Math.min(.08, Math.abs(w.spin) * 4) });
      if (d > .5) text('Uhnul!', X, 190, 34, '#fff');
      w.hands = w.hands.filter(h => now - h.at < 260);
      for (const h of w.hands) { const p = (now - h.at) / 260; g2.globalAlpha = 1 - p * .6; hand(X + h.dir * (-120 + 260 * p), h.y, h.dir, colorOf(h.col)[1]); g2.globalAlpha = 1; }
    },
  });
}
