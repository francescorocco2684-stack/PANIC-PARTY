// La fisica della pallina del Labirinto, uguale a _move e Maze.collide del server: il telefono la usa per
// anticipare il movimento. Posizione e arrivo li decide sempre il server. Le costanti arrivano da lui.

// bit dei muri: N=1, E=2, S=4, O=8
function collide(d, x, y, vx, vy) {
  const { cols, rows, maze, r } = d;
  for (let pass = 0; pass < 2; pass++) {
    const bx = Math.trunc(x), by = Math.trunc(y);
    for (let cy = Math.max(0, by - 1); cy < Math.min(rows, by + 2); cy++) {
      for (let cx = Math.max(0, bx - 1); cx < Math.min(cols, bx + 2); cx++) {
        const w = maze[cy * cols + cx];
        for (const [bit, x1, y1, x2, y2] of [[1, cx, cy, cx + 1, cy], [4, cx, cy + 1, cx + 1, cy + 1], [8, cx, cy, cx, cy + 1], [2, cx + 1, cy, cx + 1, cy + 1]]) {
          if (!(w & bit)) continue;
          const px = Math.min(Math.max(x, x1), x2), py = Math.min(Math.max(y, y1), y2), dx = x - px, dy = y - py, dist = Math.sqrt(dx * dx + dy * dy);
          if (!(dist > 0 && dist < r)) continue;
          const nx = dx / dist, ny = dy / dist;
          x = px + nx * r; y = py + ny * r;
          const into = vx * nx + vy * ny;
          if (into < 0) { vx -= into * nx; vy -= into * ny; }
        }
      }
    }
  }
  return [Math.min(Math.max(x, r), cols - r), Math.min(Math.max(y, r), rows - r), vx, vy];
}

// dove arriva la pallina [x, y, vx, vy] dopo `elapsed` secondi con la leva ferma in `tilt`
export function roll(d, ball, [ax, ay], elapsed) {
  let [x, y, vx, vy] = ball;
  const steps = Math.trunc(elapsed / .02) + 1, dt = elapsed / steps, top = d.top;
  for (let i = 0; i < steps; i++) {
    vx += (ax * d.accel - vx * d.friction) * dt;
    vy += (ay * d.accel - vy * d.friction) * dt;
    vx = Math.max(-top, Math.min(top, vx)); vy = Math.max(-top, Math.min(top, vy));
    [x, y, vx, vy] = collide(d, x + vx * dt, y + vy * dt, vx, vy);
    if (Math.abs(x - (d.cols - .5)) < .3 && Math.abs(y - (d.rows - .5)) < .3) break;
  }
  return [x, y, vx, vy];
}

// va in linea retta a passetti, urti compresi
function walk(d, [x, y], [tx, ty]) {
  const steps = Math.trunc(Math.hypot(tx - x, ty - y) / .1) + 1, sx = (tx - x) / steps, sy = (ty - y) / steps;
  for (let i = 0; i < steps; i++) [x, y] = collide(d, x + sx, y + sy, 0, 0);
  return [x, y];
}

// sposta la pallina disegnata di una parte `share` della strada verso `to`, senza mai attraversare un muro.
// Se in mezzo c'è un muro (il server ha corretto la previsione) salta direttamente al posto giusto.
export function glide(d, [x, y], [tx, ty], share) {
  const end = walk(d, [x, y], [tx, ty]);
  if (Math.hypot(tx - end[0], ty - end[1]) > .2) return [tx, ty];
  return walk(d, [x, y], [x + (tx - x) * share, y + (ty - y) * share]);
}
