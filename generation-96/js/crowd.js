// Une foule sans chef. Chacun ne connaît que ses voisins, sa place et toi.
const RM = .73, SW = .48, R2 = 1.45, TA = 1.2217
export function sd96(x, y, c) { return Math.min(sd9(x, y, c), sd9(-x, -y, c)) }
function sd9(x, y, c) {
  x -= c[0]; y -= c[1]
  const ring = Math.abs(Math.hypot(x, y) - RM) - SW / 2, qx = x - (RM - R2), a = Math.atan2(y, qx)
  return a < 0 && a > -TA ? Math.min(ring, Math.abs(Math.hypot(qx, y) - R2) - SW / 2) : ring
}
export function crowd(n) {
  const x = new Float32Array(n), y = new Float32Array(n), vx = new Float32Array(n), vy = new Float32Array(n), ph = new Float32Array(n), s = new Float32Array(n)
  const tx = new Float32Array(n), ty = new Float32Array(n), out = new Float32Array(n * 4), order = Array.from({ length: n }, (_, i) => i)
  let a = 1, shape = '', cell = .07, spread = []
  for (let i = 0; i < n; i++) { x[i] = (Math.random() * 2 - 1) * 2; y[i] = (Math.random() * 2 - 1) * 1.1; s[i] = Math.random() * 10 + .01; ph[i] = Math.random() * 6 }
  function targets(kind, asp, c9, port) {
    shape = kind + asp.toFixed(2); a = asp
    spread = []
    if (kind === 'cercle') {
      const m = Math.min(1, asp) * .74
      for (let i = 0; i < n; i++) { const k = Math.floor(i / n * 6), t = Math.random() * 6.283, r = m * (.42 + k * .115); spread.push([Math.cos(t) * r, Math.sin(t) * r * .82 + .02]) }
    } else if (kind === '96') {
      const k = port ? Math.min(.80 / 2.95, asp * .86 / .97) : Math.min(asp * .80 / 2, .60)
      let guard = 0
      while (spread.length < n && guard++ < n * 90) { const u = (Math.random() * 2 - 1) * 2.7, v = (Math.random() * 2 - 1) * 2.7; if (sd96(u, v, c9) < -.02) spread.push([u * k, v * k + .06]) }
    } else for (let i = 0; i < n; i++) spread.push([(Math.random() * 2 - 1) * asp * 1.08, (Math.random() * 2 - 1) * 1.08])
    // chacun prend une place proche : tri par colonnes, puis par rangées
    const by = (arr, X, Y) => { const g = [...arr].sort((p, q) => X(p) - X(q)), w = Math.ceil(Math.sqrt(n)), r = []; for (let i = 0; i < n; i += w) r.push(...g.slice(i, i + w).sort((p, q) => Y(p) - Y(q))); return r }
    const A = by([...Array(n).keys()], i => x[i], i => y[i]), B = by(spread, p => p[0], p => p[1])
    for (let i = 0; i < n; i++) { const p = B[i % B.length]; tx[A[i]] = p[0]; ty[A[i]] = p[1] }
  }
  function step(dt, kind, asp, mouse, time, c9, port, zones = []) {
    if (shape !== kind + asp.toFixed(2)) targets(kind, asp, c9, port)
    dt = Math.min(dt, .05)
    cell = kind === 'marche' ? .075 : .038
    const grid = new Map(), key = (i, j) => (i + 500) * 2000 + j + 500
    for (let i = 0; i < n; i++) { const k = key(Math.floor(x[i] / cell), Math.floor(y[i] / cell)); const g = grid.get(k); g ? g.push(i) : grid.set(k, [i]) }
    for (let i = 0; i < n; i++) {
      let ax = 0, ay = 0
      if (kind === 'marche') {
        const dir = Math.floor(s[i] * 31) % 4, sp = .10 + .06 * (s[i] % 1), w = Math.sin(time * .3 + s[i] * 5 + y[i] * 2) * .5
        const gx = dir < 2 ? (dir ? 1 : -1) : w, gy = dir < 2 ? w * .6 : (dir === 2 ? .8 : -.8)
        ax += (gx * sp - vx[i]) * 3; ay += (gy * sp - vy[i]) * 3
      } else {
        const dx = tx[i] - x[i], dy = ty[i] - y[i], d = Math.hypot(dx, dy) + 1e-5, v = Math.min(d * 1.6, .34 + .2 * (s[i] % 1))
        ax += (dx / d * v - vx[i]) * 4; ay += (dy / d * v - vy[i]) * 4
      }
      const ci = Math.floor(x[i] / cell), cj = Math.floor(y[i] / cell)
      for (let u = -1; u < 2; u++) for (let w = -1; w < 2; w++) {
        const g = grid.get(key(ci + u, cj + w)); if (!g) continue
        for (const j of g) { if (j === i) continue; const dx = x[i] - x[j], dy = y[i] - y[j], d = Math.hypot(dx, dy) + 1e-4; if (d < cell) { const f = (1 - d / cell) * (kind === 'marche' ? 2.6 : 1.4); ax += dx / d * f; ay += dy / d * f } }
      }
      const mx = x[i] - mouse[0], my = (y[i] + .05 - mouse[1]) * 1.25, md = Math.hypot(mx, my) + 1e-4
      if (md < .34) { const f = (1 - md / .34) * 9; ax += mx / md * f; ay += my / md * f }
      for (const [zx, zy, zw, zh] of zones) { // on ne marche pas sur les mots
        const dx = x[i] - zx, dy = y[i] + .05 - zy; if (Math.abs(dx) < zw && Math.abs(dy) < zh) { ay += (zy > .3 ? -1 : kind === 'cercle' ? 1 : Math.sign(dy)) * 8; if (zy < .3) ax += Math.sign(dx) * 2 }
      }
      vx[i] += ax * dt; vy[i] += ay * dt; const v = Math.hypot(vx[i], vy[i]); if (v > .8) { vx[i] *= .8 / v; vy[i] *= .8 / v }
      x[i] += vx[i] * dt; y[i] += vy[i] * dt; ph[i] += Math.min(v, .5) * dt * 46
      if (kind === 'marche') { const X = a * 1.1; if (x[i] > X) x[i] = -X; if (x[i] < -X) x[i] = X; if (y[i] > 1.12) y[i] = -1.18; if (y[i] < -1.18) y[i] = 1.12 }
    }
    order.sort((p, q) => y[q] - y[p])
    order.forEach((i, k) => { const m = Math.min(1, Math.hypot(vx[i], vy[i]) * 14); out[k * 4] = x[i]; out[k * 4 + 1] = y[i]; out[k * 4 + 2] = m > .15 ? ph[i] : 0; out[k * 4 + 3] = s[i] })
    return out
  }
  return { n, step }
}
