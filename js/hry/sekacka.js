// Sekačka: hlavy vyletují a švih je odpálí. Víc hlav rychle po sobě je kombo, bomba je za minus tři.
{
  const G = .00055, R = 40;
  const at = (i, t) => { const d = t - i.at; return { x: i.x + i.vx * d, y: H + 45 - i.vy * d + G * d * d / 2 }; };
  function knock(i, k, col, dir) {
    if (i.hit) return;
    const p = at(i, elapsed());
    i.hit = { at: performance.now(), ...p, dir: dir || (k % 2 ? 1 : -1) };
    if (i.bomb) { burst(p.x, p.y, ['#16282b', '#e94f37', '#ffd23f'], 26, .4); round.world.flash = performance.now(); sfx('boom'); }
    else burst(p.x, p.y, [colorOf(col)[1], '#fff'], 8, .25);
  }
  addGame({
    id: 'sekacka', name: 'Sekačka', seconds: 30, label: 'Body', whip: true,
    desc: 'Vyletuje do vzduchu. Švihej přes hlavy, víc naráz je kombo. Bomby nech být, jsou za minus tři.',
    icon: '<path d="M3 21C9 17 17 11 21 3M7 6h.01M16 17h.01"/><circle cx="7" cy="7" r="3"/><circle cx="17" cy="17" r="3"/>',
    init(rnd, n) {
      const items = [], speed = Math.min(1.8, 1 + .2 * (n - 1));
      for (let at = 200; at < 27800; at += (1250 - 16 * at / 1000) / speed) {
        const m = 1 + Math.floor(rnd() * (1.6 + at / 14000));
        for (let j = 0; j < m; j++) {
          const x = 60 + rnd() * 280, vy = Math.sqrt(2 * G * (270 + rnd() * 120));
          items.push({ at: at + j * 110, x, vy, vx: (200 - x) / 2600 + (rnd() - .5) * .05, dur: 2 * vy / G, face: rnd(), spin: (rnd() - .5) * .006, bomb: rnd() < .14 });
        }
      }
      return { items, prev: null, trail: [], flash: 0 };
    },
    valid: (k, t) => { const i = round.world.items[k]; return i && t > i.at - 50 && t < i.at + i.dur + 150; },
    onClaim: (k, col) => knock(round.world.items[k], k, col),
    scores() {
      const s = new Map([...round.claims.keys()].map(w => [w, 0])), last = new Map(), won = [];
      round.world.items.forEach((i, k) => { const w = winner(k); if (w) won.push({ ...w, bomb: i.bomb }); });
      won.sort((a, b) => a.t - b.t);
      for (const w of won) {
        const combo = !w.bomb && w.t - (last.get(w.who) ?? -1e4) < 350;
        s.set(w.who, Math.max(0, s.get(w.who) + (w.bomb ? -3 : combo ? 2 : 1)));
        if (!w.bomb) last.set(w.who, w.t);
      }
      return s;
    },
    down(p) { round.world.prev = p; },
    move(p, t) {
      const w = round.world, q = w.prev;
      w.prev = p;
      w.trail.push({ ...p, at: performance.now() });
      if (!q || p.at - q.at > 120 || p.at <= q.at) return;
      const dx = p.x - q.x, dy = p.y - q.y, l = Math.hypot(dx, dy);
      if (l / (p.at - q.at) < .25) return;
      w.items.forEach((i, k) => {
        if (i.hit || t < i.at || t > i.at + i.dur) return;
        const c = at(i, t), f = clamp(((c.x - q.x) * dx + (c.y - q.y) * dy) / (l * l), 0, 1);
        if (Math.hypot(c.x - q.x - dx * f, c.y - q.y - dy * f) > R) return;
        knock(i, k, myColor, Math.sign(dx));
        const now = performance.now(), combo = !i.bomb && now - (w.lastHit || 0) < 350;
        if (!i.bomb) { w.lastHit = now; w.combo = combo ? w.combo + 1 : 1; play('hit'); }
        say(i.bomb ? 'Bomba! −3' : combo ? `Kombo ×${w.combo}!` : 'PRÁSK!', c.x, c.y - 40, i.bomb ? '#ff6a55' : colorOf(myColor)[1]);
        bams++; myWhip.bam();
        claim(k, t);
      });
    },
    frame(t, now) {
      const w = round.world;
      shape('#7d4a2d', c => c.rect(0, 0, W, H), 0);
      for (let i = 1; i < 6; i++) shape(null, c => { c.moveTo(0, i * 73); c.lineTo(W, i * 73); }, 2);
      w.trail = w.trail.filter(p => now - p.at < 130);
      if (w.trail.length > 1) { g2.lineCap = 'round'; g2.beginPath(); w.trail.forEach(p => g2.lineTo(p.x, p.y)); g2.lineWidth = 7; g2.strokeStyle = colorOf(myColor)[1]; g2.stroke(); }
      w.items.forEach(i => {
        const d = t - i.at;
        if (d < 0 || (i.hit ? now - i.hit.at > 600 : d > i.dur + 400)) return;
        let { x, y } = at(i, t), rot = i.spin * d, h = 88;
        if (i.hit) { const e = now - i.hit.at; if (i.bomb) return; x = i.hit.x + i.hit.dir * e * .5; y = i.hit.y - e * .25 + e * e * .0011; rot += i.hit.dir * e * .02; h = 88 - e * .04; }
        if (i.bomb) {
          circle(x, y, 30, '#33393b', 4); circle(x - 9, y - 10, 6, '#7c878a', 0);
          shape(null, c => { c.moveTo(x + 14, y - 26); c.quadraticCurveTo(x + 22, y - 44, x + 34, y - 38); }, 4);
          circle(x + 34, y - 38, 5 + 2 * Math.sin(now / 40), '#ffd23f', 0);
        } else drawHead(i.face, x, y, h, { rot });
        if (!i.hit && !i.bomb && !i.over && d > i.dur + (others().length ? 200 : 0)) { i.over = true; if (d < i.dur + 1000) report(clamp(x, 60, 340), H - 30); }
      });
      if (now - w.flash < 200) { g2.globalAlpha = .6; shape('#fff', c => c.rect(0, 0, W, H), 0); g2.globalAlpha = 1; }
    },
  });
}
