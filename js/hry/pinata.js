// Piñata: všichni mlátí do jedné. Stav se přehrává ze zásahů všech hráčů, takže vyjde každému stejně.
{
  const LIFE = 9000, GAP = 1500, CANDY = ['#e94f37', '#2f7de1', '#35a853', '#ff6fb5', '#ffd23f'];
  const full = () => Math.min(48, 14 + 8 * (round.n - 1));
  const swing = t => .62 * Math.sin(t / 560) + .22 * Math.sin(t / 247 + 1);
  const at = t => { const a = swing(t); return { a, x: 200 + Math.sin(a) * 235, y: -20 + Math.cos(a) * 235 }; };
  function replay(t) {
    const all = [], s = new Map([...round.claims.keys()].map(w => [w, 0]));
    for (const [who, m] of round.claims) for (const h of m.values()) all.push([h, who]);
    all.sort((a, b) => a[0] - b[0] || (label(a[1]) < label(b[1]) ? -1 : 1));
    let from = 0, hp = full(), idx = 0, missed = 0;
    const breaks = [];
    const skip = to => { while (to > from + LIFE) { from += LIFE + GAP; hp = full(); idx++; missed++; } };
    for (const [h, who] of all) {
      skip(h);
      if (h < from) continue;
      s.set(who, s.get(who) + 1);
      if (--hp <= 0) { s.set(who, s.get(who) + 5); breaks.push(who); from = h + GAP; hp = full(); idx++; }
    }
    skip(t);
    return { s, from, hp, idx, missed, breaks };
  }
  addGame({
    id: 'pinata', name: 'Piñata', seconds: 30, label: 'Body', whip: true,
    desc: 'Visí na provaze a houpe se. Mlaťte do něj všichni, poslední rána je za pět bodů navíc.',
    icon: '<path d="M12 2v5"/><circle cx="12" cy="13" r="6"/><path d="M8 20l-1 2M12 19v3M16 20l1 2M6 12h12"/>',
    init: rnd => ({ faces: Array.from({ length: 40 }, rnd), k: 0, next: 0, wob: 0, broke: 0, missed: 0 }),
    valid: (k, t) => k < 600 && t >= 0 && t < 30500,
    onClaim() { round.world.wob = performance.now(); },
    scores: () => replay(Math.min(elapsed(), 30000)).s,
    down(p, t) {
      const w = round.world, c = at(t), now = performance.now(), r = replay(t);
      if (now < w.next || t < r.from) return;
      w.next = now + 120;
      if (Math.hypot(p.x - c.x, p.y - c.y) > 74) return sfx('throw');
      w.wob = now;
      play('hit');
      burst(p.x, p.y, CANDY, 5, .2);
      claim(w.k++, t);
    },
    frame(t, now) {
      const w = round.world, r = replay(t), c = at(Math.max(0, t));
      if (r.breaks.length > w.broke) {
        const who = r.breaks[r.breaks.length - 1];
        w.broke = r.breaks.length;
        burst(c.x, c.y, CANDY, 70, .45);
        say(others().length ? `${colorOf(colOf(who))[0]}: +5` : 'Bum! +5', 200, 190, colorOf(colOf(who))[1], 34);
        sfx('pop');
      }
      if (r.missed > w.missed) { w.missed = r.missed; report(200, 160); }
      round.missed = r.missed;
      shape('#3f7f86', c2 => c2.rect(0, 0, W, H), 0);
      for (let i = 0; i < 9; i++) shape(CANDY[i % 5], c2 => { c2.moveTo(i * 46 - 6, 0); c2.lineTo(i * 46 + 38, 0); c2.lineTo(i * 46 + 16, 34); c2.closePath(); }, 2);
      shape('#b9783f', c2 => c2.rect(-5, 396, W + 10, 60), 3);
      if (t < r.from) return;
      const age = Math.min(1, Math.max(0, t - r.from) / 300), k = clamp(1 - (now - w.wob) / 160, 0, 1), y = c.y - (1 - age) * 320;
      shape(null, c2 => { c2.moveTo(200, -20); c2.lineTo(c.x, y - 50); }, 5);
      for (let i = -2; i <= 2; i++) shape(CANDY[i + 2], c2 => { const x = c.x + i * 15; c2.moveTo(x - 7, y + 44); c2.lineTo(x + 7, y + 44); c2.lineTo(x + i * 3 + Math.sin(t / 120 + i) * 5, y + 92); c2.closePath(); }, 2);
      drawHead(w.faces[r.idx % 40], c.x, y, 132, { rot: -c.a + k * .35 * Math.sin(now / 18), sx: 1 + k * .14, sy: 1 - k * .14 });
      box(100, 408, 200, 18, 8, '#16282b');
      box(103, 411, Math.max(4, 194 * r.hp / full()), 12, 5, r.hp < full() * .3 ? '#e94f37' : '#ffd23f', 0);
      const left = (r.from + LIFE - t) / 1000;
      if (left < 3 && left > 0) text(`Uteče za ${Math.ceil(left)}`, 200, 372, 22, '#ff6a55');
    },
  });
}
