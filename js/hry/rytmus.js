// Mlácení do rytmu: noty jedou k terči přesně podle hudby. Všichni v kole mají stejnou písničku.
{
  const HIT_X = 90, LANE = 365, GOOD = 175, GREAT = 85;
  const mult = c => c >= 20 ? 4 : c >= 10 ? 3 : c >= 5 ? 2 : 1;
  function note(x, y, s) {
    shape('#7a5230', c => { c.moveTo(x - 17 * s, y + 13 * s); c.quadraticCurveTo(x - 24 * s, y + 2 * s, x - 12 * s, y); c.quadraticCurveTo(x - 15 * s, y - 9 * s, x - 5 * s, y - 10 * s); c.quadraticCurveTo(x - 2 * s, y - 17 * s, x + 4 * s, y - 21 * s); c.quadraticCurveTo(x + 5 * s, y - 13 * s, x + 7 * s, y - 10 * s); c.quadraticCurveTo(x + 16 * s, y - 8 * s, x + 12 * s, y); c.quadraticCurveTo(x + 24 * s, y + 3 * s, x + 17 * s, y + 13 * s); c.closePath(); }, 2.5);
  }
  addGame({
    id: 'rytmus', name: 'Do rytmu', seconds: 30, label: 'Body', rhythm: true,
    desc: 'Klepni, když hovínko dojede do kroužku. Přesné rány za sebou násobí body až čtyřikrát.',
    icon: '<circle cx="7" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M10 18V6l10-2v12"/>',
    init(rnd) {
      const beat = 60000 / TRACKS[round.song].bpm, notes = [];
      for (let b = 4; b * beat < 29200;) { notes.push({ t: b * beat }); b += b < 20 ? 2 : [2, 1, 1, 2, 1][Math.floor(rnd() * 5)]; }
      return { beat, notes, face: rnd(), off: 0, seek: 0, combo: 0, hit: 0 };
    },
    clock(t, now) { // čas podle hudby; když nehraje, tak podle hodin
      const w = round.world;
      if (t < 0 || music.paused || music.readyState < 3) return t + w.off;
      const drift = music.currentTime * 1000 - t;
      if (Math.abs(drift) > 200) { if (now - w.seek > 1200) { w.seek = now; music.currentTime = Math.max(0, t / 1000 + .03); } }
      else w.off += (drift - w.off) * .08;
      return t + w.off;
    },
    down(p, t) {
      const w = round.world, m = t + w.off;
      const n = w.notes.find(n => !n.done && Math.abs(n.t - m) < GOOD);
      if (!n) { if (w.combo) say('Vedle', 200, 120, '#ff6a55'); w.combo = 0; return sfx('throw'); }
      const great = Math.abs(n.t - m) < GREAT;
      n.done = performance.now();
      w.combo++; w.hit = n.done; w.side = -(w.side || 1);
      const pts = (great ? 3 : 1) * mult(w.combo);
      say(great ? `Přesně! +${pts}` : `+${pts}`, 200, 90, great ? '#ffd23f' : '#fff', great ? 30 : 24);
      burst(200 + w.side * 50, 190, ['#ffd23f', '#fff'], great ? 12 : 5);
      play('hit');
      addPts(pts);
      act(w.side);
    },
    onAct: ([side], col) => burst(200 + Math.sign(side) * 90, 210, [colorOf(col)[1]], 6),
    frame(t, now) {
      const w = round.world, m = this.clock(t, now), phase = ((m / w.beat) % 1 + 1) % 1, k = clamp(1 - (now - w.hit) / 200, 0, 1), pop = Math.max(0, 1 - phase * 3);
      shape(['#5a3a8c', '#7a3a7c', '#8c3a5a', '#3a5a8c'][Math.floor(Math.max(0, m) / w.beat / 4) % 4], c => c.rect(0, 0, W, H), 0);
      for (let i = 0; i < 8; i++) shape(i % 2 ? '#ffffff14' : '#ffffff26', c => { const a = i / 4 * Math.PI + m / 4000; c.moveTo(200, 190); c.arc(200, 190, 420, a, a + .35); c.closePath(); }, 0);
      box(135, 262, 130, 120, 40, '#2b6fb3', 4);
      drawHead(w.face, 200 + k * (w.side || 0) * 22, 190 + pop * 5, 200, { rot: k * (w.side || 0) * .35, sx: 1 + pop * .05, sy: 1 - pop * .05 });
      shape('#16282b', c => c.rect(-5, LANE - 36, W + 10, 72), 3);
      circle(HIT_X, LANE, 29 + pop * 3, '#2a4448', 4);
      shape(null, c => c.arc(HIT_X, LANE, 29 + pop * 3, 0, 7), 0); g2.lineWidth = 4; g2.strokeStyle = '#ffd23f'; g2.stroke();
      for (const n of w.notes) {
        const x = HIT_X + (n.t - m) * .17;
        if (!n.done && !n.lost && m > n.t + GOOD) { n.lost = true; w.combo = 0; if (m < n.t + 1200) report(200, 120); }
        if (x < -30 || x > W + 30) continue;
        if (n.done) { const e = now - n.done; if (e < 250) note(x, LANE - e * .5, 1 + e / 250); } else { g2.globalAlpha = n.lost ? .35 : 1; note(x, LANE + 3, 1); g2.globalAlpha = 1; }
      }
      if (w.combo > 1) text(`${w.combo}× po sobě` + (mult(w.combo) > 1 ? `, body ×${mult(w.combo)}` : ''), 200, 30, 20);
      if (!musicOn) text('Hudba je ztlumená', 200, 418, 15);
    },
  });
}
