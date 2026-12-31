// Le bruit du papier, calculé grain par grain : une fibre qui casse, c'est un claquement de quelques millisecondes.
const passe = (d, sr, bas, haut) => { let l = 0, h = 0, a = 1 - Math.exp(-2 * Math.PI * haut / sr), b = 1 - Math.exp(-2 * Math.PI * bas / sr), m = 0; for (let i = 0; i < d.length; i++) { l += a * (d[i] - l); h += b * (l - h); d[i] = l - h; m = Math.max(m, Math.abs(d[i])) } for (let i = 0; i < d.length; i++) d[i] *= .9 / (m || 1); return d }
function grains(d, sr, debit, force, fmin, fmax, tau) {
  const T = d.length / sr; let t = 0
  while (t < T) {
    const x = t / T, r = debit(x); t += -Math.log(1 - Math.random()) / Math.max(r, 1); if (r < 2) { t += .01; continue }
    const a = force(x) * Math.min(6, Math.random() ** -.62) * .16, f = 2 * Math.PI * (fmin + Math.random() * (fmax - fmin)) / sr, k = (tau * (.3 + Math.random() * 1.6)) * sr, n = k * 5 | 0, o = t * sr | 0, ph = Math.random() * 6.28
    for (let i = 0; i < n && o + i < d.length; i++) d[o + i] += a * Math.exp(-i / k) * ((Math.random() * 2 - 1) * .65 + Math.sin(f * i + ph) * .35)
  }
  return d
}
const bosse = (x, c, l) => Math.exp(-(((x - c) / l) ** 2))
export function bruits(sr) {
  const neuf = s => new Float32Array(s * sr | 0), o = { froisse: [], dechire: [] }
  for (let i = 0; i < 6; i++) o.froisse.push(passe(grains(neuf(.17 + i * .025), sr, x => 60 + 300 * bosse(x, .25, .25), x => (1 - x) ** 1.4, 1400, 5200, .0022), sr, 420, 8200))
  for (let i = 0; i < 3; i++) {
    const c = [.2, .75, .5][i], d = grains(neuf(.52 + i * .10), sr, x => 500 + 1500 * x, x => Math.min(1, x * 14) * (.45 + .75 * bosse(x, c, .25)) * Math.min(1, (1 - x) * 9), 1100, 6400, .0011); let v = 0
    for (let k = 0; k < d.length; k++) { const x = k / d.length; v += (Math.random() - .5) * .03; v *= .9995; d[k] += (Math.random() * 2 - 1) * .13 * Math.min(1, x * 20) * Math.min(1, (1 - x) * 8) * (.6 + Math.abs(v) * 1.6) }
    o.dechire.push(passe(d, sr, 340, 5600))
  }
  // la boule : trois serrages de main, de plus en plus denses
  const g = x => .10 + bosse(x, .16, .09) + 1.1 * bosse(x, .44, .11) + 1.35 * bosse(x, .74, .12)
  o.boule = [passe(grains(neuf(1.35), sr, x => 40 + 520 * g(x), x => g(x) * Math.min(1, (1 - x) * 5), 900, 4600, .0034), sr, 240, 7200)]
  return o
}
