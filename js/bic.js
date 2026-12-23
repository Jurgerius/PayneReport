// Bič: kreslí se nad hrou, jeden pro každého hráče.
// Pózy: rukojeť (2 body) a šňůra (2 Bézierovy křivky). Špička v klidu i při prásknutí míří na kurzor (40, 60).
const IDLE = [138, 152, 118, 118, 92, 100, 128, 52, 88, 50, 55, 48, 70, 84, 40, 60];
const BACK = [140, 152, 132, 112, 158, 84, 170, 60, 162, 34, 156, 10, 130, 6, 118, 24];
const SNAP = [134, 152, 106, 124, 94, 110, 82, 98, 70, 86, 60, 76, 50, 68, 38, 58];
const SWING = [[0, IDLE], [50, BACK], [105, SNAP], [170, SNAP], [330, IDLE]];
function makeWhip(peer) {
  const el = document.createElement('div');
  el.className = 'whip' + (peer ? ' peer' : '');
  el.innerHTML = '<svg viewBox="0 0 170 170"><path class="boom" d="M38 34l6 15 15-7-7 15 15 6-15 6 7 15-15-7-6 15-6-15-15 7 7-15-15-6 15-6-7-15 15 7z"/><path class="ink lash" stroke-width="10"/><path class="col lash" stroke-width="5"/><path class="ink grip" stroke-width="18"/><path class="col grip" stroke-width="11"/><path class="ink grip" stroke-width="11" stroke-dasharray="1 13" stroke-linecap="butt"/></svg>';
  document.body.append(el);
  const lash = el.querySelectorAll('.lash'), grip = el.querySelectorAll('.grip');
  const pose = p => {
    const v = p.map(n => n.toFixed(1));
    grip.forEach(g => g.setAttribute('d', `M${v.slice(0, 2)}L${v.slice(2, 4)}`));
    lash.forEach(l => l.setAttribute('d', `M${v.slice(2, 4)}C${v.slice(4)}`));
  };
  pose(IDLE);
  let from = 0, raf = 0;
  const step = now => {
    const t = now - from, i = SWING.findIndex(k => k[0] > t);
    el.classList.toggle('snap', t > 85 && t < 190);
    if (i < 0) { raf = 0; return pose(IDLE); }
    const [t0, a] = SWING[Math.max(0, i - 1)], [t1, b] = SWING[i], f = Math.max(0, t - t0) / (t1 - t0);
    pose(a.map((n, j) => n + (b[j] - n) * f));
    raf = requestAnimationFrame(step);
  };
  return {
    color(c) { el.style.setProperty('--c', colorOf(c)[1]); },
    move(x, y) { el.style.transform = `translate(${x}px,${y}px)`; },
    show(on) { el.classList.toggle('on', on); },
    bam() { cancelAnimationFrame(raf); from = performance.now(); raf = requestAnimationFrame(step); },
    remove() { cancelAnimationFrame(raf); el.remove(); },
  };
}

