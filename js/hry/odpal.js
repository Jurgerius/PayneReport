// Odpal: úhel, síla, kopanec. Tři pokusy, počítá se nejdelší let v metrech. Krajinu mají všichni stejnou.
{
  const PX = 9, GROUND = 360, G = 15;
  const needle = t => 45 + 33 * Math.sin(t / 420), power = t => .5 - .5 * Math.cos(t / 330);
  function thing(o, sx) {
    if (o.kind === 0) { // trampolína
      shape(null, c => { c.moveTo(sx - 18, GROUND); c.lineTo(sx - 13, GROUND - 16); c.moveTo(sx + 18, GROUND); c.lineTo(sx + 13, GROUND - 16); }, 4);
      shape('#9b4fd1', c => c.ellipse(sx, GROUND - 17, 26, 6, 0, 0, 7));
    } else if (o.kind === 1) { // kráva
      shape(null, c => [-16, -8, 10, 17].forEach(d => { c.moveTo(sx + d, GROUND - 14); c.lineTo(sx + d, GROUND); }), 5);
      box(sx - 24, GROUND - 38, 46, 26, 10, '#fff');
      circle(sx - 8, GROUND - 28, 6, '#16282b', 0); circle(sx + 9, GROUND - 23, 5, '#16282b', 0);
      box(sx + 16, GROUND - 50, 20, 22, 7, '#fff'); circle(sx + 30, GROUND - 34, 6, '#ff9db8', 2); circle(sx + 27, GROUND - 43, 1.8, '#16282b', 0);
    } else shape('#7a5230', c => c.ellipse(sx, GROUND + 4, 30, 7, 0, 0, 7)); // bahno
  }
  addGame({
    id: 'odpal', name: 'Odpal', seconds: 45, label: 'Metry',
    desc: 'Klepni jednou na úhel, podruhé na sílu a letí. Máš tři pokusy, počítá se nejdelší. Trampolíny a krávy pomáhají, bahno brzdí.',
    icon: '<path d="M3 20c2-9 8-13 15-13M14 3l5 4-5 4M3 20h5"/>',
    init(rnd) {
      const things = [];
      for (let x = 14 + rnd() * 8; x < 900; x += 7 + rnd() * 13) things.push({ x, kind: Math.floor(rnd() * 3) });
      return { things, faces: [rnd(), rnd(), rnd()], shot: 0, phase: 'angle', since: 0, cam: 0, best: 0, clouds: Array.from({ length: 30 }, () => [rnd() * 3000, 30 + rnd() * 120, .6 + rnd() * .7]) };
    },
    down(p, t) {
      const w = round.world;
      if (t - w.since < 180) return;
      if (w.phase === 'angle') { w.angle = needle(t - w.since) * Math.PI / 180; w.phase = 'power'; w.since = t; sfx('tick'); }
      else if (w.phase === 'power') {
        const v = 13 + 21 * power(t - w.since);
        Object.assign(w, { phase: 'fly', since: t, simT: t, x: 0, y: 1, vx: Math.cos(w.angle) * v, vy: Math.sin(w.angle) * v, spin: 0 });
        play('hit'); burst(60, GROUND - 40, ['#ffd23f', '#fff'], 16);
      }
    },
    step(w, dt) { // dt v sekundách
      const px = w.x;
      w.x += w.vx * dt; w.y += w.vy * dt; w.vy -= G * dt; w.spin += w.vx * dt * .35;
      if (w.y > 0 || w.vy > 0) return;
      w.y = 0;
      const o = w.things.find(o => Math.abs(o.x - (px + w.x) / 2) < 2.9), sx = 60;
      if (o?.kind === 0) { w.vy = Math.max(-w.vy * 1.02, 13); w.vx *= 1.02; sfx('boing'); say('Hop!', sx + 40, 220); }
      else if (o?.kind === 1) { w.vy = Math.max(-w.vy * .7, 9); w.vx = w.vx * .95 + 2.5; sfx('moo'); say('Bú!', sx + 40, 220); }
      else if (o?.kind === 2) { w.vy = -w.vy * .15; w.vx *= .4; sfx('splat'); say('Bahno!', sx + 40, 220, '#d9a066'); }
      else { w.vy = -w.vy * .5; w.vx *= .72; sfx('tick'); }
      if (w.vy < 1.6 && w.vx < 2.2) w.vx = w.vy = 0;
      else if (w.vy < 1.6) w.vy = 1.6;
    },
    frame(t, now) {
      const w = round.world;
      if (w.phase === 'fly') {
        while (w.simT < t && w.vx > 0) { w.simT += 10; this.step(w, .016); } // o něco rychleji než doopravdy
        const m = Math.floor(w.x);
        if (m > w.best) { w.best = m; if (w.vx === 0 || now - lastPublish > 150) { round.pts = w.best; publish(); drawScores(); } }
        if (w.vx <= 0) {
          w.phase = 'done'; w.since = t; round.pts = w.best;
          say(`${m} m`, 200, 150, '#ffd23f', 44);
          if (m < 25) report(200, 200);
          publish(); drawScores();
        }
      } else if (w.phase === 'done' && t - w.since > 1200) {
        w.shot++; w.since = t; w.x = w.y = 0;
        if (w.shot > 2) { w.phase = 'end'; round.fin = now; publish(); } else w.phase = 'angle';
      }
      const flying = w.phase === 'fly' || w.phase === 'done', x = flying ? w.x : 0, y = flying ? w.y : 0, up = Math.max(0, y * PX - 250);
      w.cam = Math.max(0, x * PX - 60);
      shape('#8fd0e0', c => c.rect(0, 0, W, H), 0);
      for (const [cx, cy, s] of w.clouds) { const sx = ((cx - w.cam * .25) % 900 + 900) % 900 - 100; shape('#fff', c => { c.arc(sx, cy + up * .3, 16 * s, 0, 7); c.arc(sx + 20 * s, cy - 8 * s + up * .3, 20 * s, 0, 7); c.arc(sx + 42 * s, cy + up * .3, 15 * s, 0, 7); }, 0); }
      g2.save(); g2.translate(0, up);
      shape('#6bb058', c => c.rect(-5, GROUND, W + 10, 700), 3);
      const sx = m => 60 + m * PX - w.cam;
      for (let m = Math.max(0, Math.floor((w.cam - 100) / PX / 10) * 10); sx(m) < W + 40; m += 10) { shape(null, c => { c.moveTo(sx(m), GROUND + 12); c.lineTo(sx(m), GROUND + 22); }); text(m, sx(m), GROUND + 36, 14); }
      for (const o of w.things) if (sx(o.x) > -50 && sx(o.x) < W + 50) thing(o, sx(o.x));
      for (const [who, best] of scores()) if (best > 0 && sx(best) > -30 && sx(best) < W + 30) { // vlaječky nejlepších pokusů
        shape(null, c => { c.moveTo(sx(best), GROUND); c.lineTo(sx(best), GROUND - 62); });
        shape(colorOf(colOf(who))[1], c => { c.moveTo(sx(best), GROUND - 62); c.lineTo(sx(best) + 26, GROUND - 53); c.lineTo(sx(best), GROUND - 44); c.closePath(); });
      }
      if (w.phase !== 'end') drawHead(w.faces[Math.min(2, w.shot)], sx(x), GROUND - 34 - y * PX, 74, { rot: flying ? w.spin : 0 });
      if (sx(0) > -120) { // kopačka
        const k = w.phase === 'fly' && t - w.since < 250 ? -18 : -52;
        shape('#33393b', c => { const a = sx(0) + k; c.moveTo(a - 34, GROUND - 74); c.lineTo(a - 8, GROUND - 74); c.lineTo(a - 6, GROUND - 34); c.quadraticCurveTo(a + 26, GROUND - 30, a + 26, GROUND - 8); c.lineTo(a - 36, GROUND - 8); c.closePath(); });
      }
      g2.restore();
      if (up > 0) text(`${Math.floor(x)} m`, 200, 34, 24, '#ffd23f');
      if (t < 0) return;
      if (w.phase === 'angle' || w.phase === 'power') {
        const a = w.phase === 'angle' ? needle(t - w.since) * Math.PI / 180 : w.angle, ox = 62, oy = GROUND - 34;
        g2.setLineDash([7, 7]); shape(null, c => { c.moveTo(ox + Math.cos(a) * 46, oy - Math.sin(a) * 46); c.lineTo(ox + Math.cos(a) * 150, oy - Math.sin(a) * 150); }, 5); g2.setLineDash([]);
        text(w.phase === 'angle' ? 'Klepni: úhel' : 'Klepni: síla', 235, 60, 28);
        if (w.phase === 'power') { const p = power(t - w.since); box(120, 86, 230, 26, 8, '#16282b'); box(123, 89, Math.max(6, 224 * p), 20, 6, p > .85 ? '#e94f37' : p > .5 ? '#ffd23f' : '#35a853', 0); }
        text(`Pokus ${w.shot + 1} ze 3`, 200, 24, 18);
      }
      if (w.phase === 'end') text(others().length ? 'Čekáme na ostatní' : 'Hotovo!', 200, 90, 28);
    },
  });
}
