// Hovnostřelnice: běhá ve třech řadách za překážkami, hráči po něm házejí hovna ve své barvě.
// Od něj se odrazí, fleky zůstávají jen na překážkách a trávě.
{
  const LANES = [150, 275, 405], FLY = 320, HEAD = 88;
  const pos = (r, t) => { const p = (t - r.at) / r.dur; return { p, x: r.dir > 0 ? -50 + 500 * p : 450 - 500 * p, y: LANES[r.lane] - 62 - Math.abs(Math.sin(t / 95)) * 8 }; };
  function throwAt(x, y, col, mine) { round.world.shots.push({ x, y, col, mine, at: performance.now() }); sfx('throw'); }
  function turd(x, y, s, rot, color) { g2.save(); g2.translate(x, y); g2.rotate(rot); poop(0, 4 * s, s, color); g2.restore(); }
  function splat(x, y, r, color, seed) {
    shape(color, c => { for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI * 2, k = r * (i % 2 ? .62 : 1 + .25 * Math.sin((i % 18) * 7 + seed)); c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } }, 2);
    circle(x - r * .15, y - r * .15, r * .3, '#fff', 0);
  }
  function land(q, t) {
    const w = round.world;
    for (let l = 2; l >= 0; l--) {
      const o = w.props.find(o => o.lane === l && Math.abs(q.x - o.x) < o.w / 2 && q.y > LANES[l] - o.h && q.y < LANES[l]);
      if (o) { w.marks.push({ prop: l, x: clamp(q.x, o.x - o.w / 2 + 15, o.x + o.w / 2 - 15), y: q.y, col: q.col, at: performance.now() }); return sfx('splat'); }
      for (const r of w.runs) {
        if (r.lane !== l || t < r.at || t > r.at + r.dur) continue;
        const h = pos(r, t), dx = q.x - h.x, dy = q.y - h.y;
        if (Math.abs(dx) > 36 || Math.abs(dy) > 50) continue;
        r.hits++;
        r.bonk = performance.now();
        w.bounces.push({ x: q.x, y: q.y, dir: Math.sign(dx) || r.dir, col: q.col, at: r.bonk });
        burst(q.x, q.y, ['#ffd23f', '#fff'], 8, .25);
        sfx('splat');
        const nose = Math.abs(dx) < 13 && Math.abs(dy) < 16;
        if (q.mine && t <= length()) { say(nose ? 'Na nos! +2' : '+1', h.x, h.y - 50, colorOf(q.col)[1]); addPts(nose ? 2 : 1); }
        return;
      }
    }
    w.marks.push({ prop: -1, ground: LANES.filter(y => q.y > y - 26).length - 1, x: q.x, y: q.y, col: q.col, at: performance.now() });
    sfx('splat');
  }
  function prop(o) {
    const y = LANES[o.lane], x = o.x - o.w / 2;
    if (o.kind === 0) {
      box(x, y - o.h, o.w, o.h, 4, '#b9783f');
      shape(null, c => { c.moveTo(x + 4, y - o.h + 4); c.lineTo(x + o.w - 4, y - 4); c.moveTo(x + o.w - 4, y - o.h + 4); c.lineTo(x + 4, y - 4); });
    } else if (o.kind === 1) {
      box(x + 6, y - o.h, o.w - 12, o.h, 12, '#2b6fb3');
      shape(null, c => { for (const k of [.3, .7]) { c.moveTo(x + 6, y - o.h * k); c.lineTo(x + o.w - 6, y - o.h * k); } });
    } else { // keř
      const lumps = [[.2, .3], [.8, .3], [.25, .65], [.75, .65], [.5, .82], [.5, .4]];
      for (const line of [6, 0]) lumps.forEach(([a, b]) => circle(x + o.w * a, y - o.h * b, o.w * .3, '#3f8a41', line));
    }
  }
  addGame({
    id: 'strelnice', name: 'Hovnostřelnice', seconds: 30, label: 'Body',
    desc: 'Pobíhá za překážkami. Klepni, kam má hovno letět, a miř kousek před něj. Trefa na nos je za dva.',
    icon: '<path d="M5 19c-3-3 0-6 2-6-1-3 1-4 3-4 1-1 2-3 3-5 1 2 1 4 2 5 2 0 4 2 2 4 3 0 5 3 2 6z"/>',
    init(rnd, n) {
      const runs = [], props = [], speed = Math.min(2, 1 + .25 * (n - 1));
      for (let at = 100, last = -1; at < 27500; at += (1500 - 25 * at / 1000) / speed) {
        let lane = Math.floor(rnd() * 3);
        if (lane === last) lane = (lane + 1) % 3;
        last = lane;
        runs.push({ lane, at, dir: rnd() < .5 ? 1 : -1, dur: 3300 - 45 * at / 1000 - 500 * rnd(), face: rnd(), hits: 0, bonk: 0 });
      }
      LANES.forEach((_, lane) => { const a = 60 + rnd() * 90; [a, a + 130 + rnd() * 90].forEach(x => props.push({ lane, x, w: 66, h: 74 + rnd() * 36, kind: Math.floor(rnd() * 3) })); });
      return { runs, props, shots: [], bounces: [], marks: [], next: 0 };
    },
    down(p) {
      const now = performance.now();
      if (now < round.world.next) return;
      round.world.next = now + 280;
      throwAt(p.x, p.y, myColor, true);
      act(p.x, p.y);
    },
    onAct: ([x, y], col) => throwAt(clamp(x, 0, W), clamp(y, 0, H), col, false),
    frame(t, now) {
      const w = round.world;
      shape('#8fd0e0', c => c.rect(0, 0, W, H), 0);
      w.marks = w.marks.filter(m => now - m.at < 2500);
      const marks = test => w.marks.filter(test).forEach(m => { g2.globalAlpha = Math.min(1, (2500 - (now - m.at)) / 600); splat(m.x, m.y, 13, colorOf(m.col)[1], m.x); g2.globalAlpha = 1; });
      marks(m => m.prop < 0 && m.ground < 0);
      LANES.forEach((y, l) => {
        shape(['#7fbf6a', '#6bb058', '#579f47'][l], c => c.rect(-5, y - 26, W + 10, H), 2.5);
        marks(m => m.ground === l); // za ním, nikdy přes něj
        for (const r of w.runs) {
          if (r.lane !== l || t < r.at || t > r.at + r.dur) continue;
          const h = pos(r, t), step = Math.sin(t / 70) * 11;
          shape(null, c => { c.moveTo(h.x - 7, h.y + 58); c.lineTo(h.x - 7 + step, h.y + 76); c.moveTo(h.x + 7, h.y + 58); c.lineTo(h.x + 7 - step, h.y + 76); }, 7);
          box(h.x - 20, h.y + 30, 40, 34, 10, '#2b6fb3');
          const k = clamp(1 - (now - r.bonk) / 260, 0, 1);
          drawHead(r.face, h.x, h.y, HEAD, { rot: r.dir * .08 + k * .4 * Math.sin(now / 22), sx: 1 + k * .12, sy: 1 - k * .12 });
        }
        w.props.filter(o => o.lane === l).forEach(prop);
        marks(m => m.prop === l);
      });
      for (const q of w.shots) {
        const p = Math.min(1, (now - q.at) / FLY);
        turd(W / 2 + (q.x - W / 2) * p, H + 20 + (q.y - H - 20) * p - Math.sin(p * Math.PI) * 60, 1.7 - .7 * p, .5 * Math.sin(p * 9), colorOf(q.col)[1]);
        if (p === 1) { q.done = true; land(q, t); }
      }
      w.shots = w.shots.filter(q => !q.done);
      w.bounces = w.bounces.filter(q => now - q.at < 700);
      for (const q of w.bounces) { const d = now - q.at; turd(q.x + q.dir * d * .16, q.y - d * .28 + d * d * .0008, 1, q.dir * d * .004, colorOf(q.col)[1]); }
      for (const r of w.runs) if (!r.over && t > r.at + r.dur) { r.over = true; if (!r.hits && t - r.at - r.dur < 1000) report(r.dir > 0 ? W - 60 : 60, LANES[r.lane] - 60); }
    },
  });
}
