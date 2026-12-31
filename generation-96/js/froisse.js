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
// le corps du bruit : l'air chassé par la feuille, plus grave et plus rond que les fibres
const souffle = (d, sr, bas, haut, env) => { const b = passe(d.map(() => Math.random() * 2 - 1), sr, bas, haut); let v = 0; return b.map((x, i) => { const t = i / b.length; v = v * .9994 + (Math.random() - .5) * .05; return x * env(t) * (.55 + Math.min(1, Math.abs(v))) }) }
const mele = (a, b, k) => { let m = 0; for (let i = 0; i < a.length; i++) { a[i] += b[i] * k; m = Math.max(m, Math.abs(a[i])) } for (let i = 0; i < a.length; i++) a[i] *= .95 / m; return a }
export function bruits(sr) {
  const neuf = s => new Float32Array(s * sr | 0), o = { froisse: [], dechire: [], pose: [] }
  for (let i = 0; i < 6; i++) { // une main qui serre : deux ou trois à-coups, puis le papier se détend
    const n = .30 + i * .05, a = .12 + Math.random() * .1, b = .5 + Math.random() * .15, e = x => (bosse(x, a, .10) + .8 * bosse(x, b, .13) + .10) * Math.min(1, (1 - x) * 5)
    o.froisse.push(mele(passe(grains(neuf(n), sr, x => 90 + 520 * e(x), e, 1000, 4800, .0026), sr, 300, 7600), souffle(neuf(n), sr, 260, 2400, e), .28)) }
  for (let i = 0; i < 4; i++) { // la déchirure accélère et monte dans l'aigu
    const n = .55 + i * .14, c = [.25, .8, .55, .4][i], e = x => Math.min(1, x * 16) * (.45 + .75 * bosse(x, c, .25)) * Math.min(1, (1 - x) * 8)
    o.dechire.push(mele(passe(grains(neuf(n), sr, x => 420 + 1900 * x, e, 900, 6000, .0013), sr, 300, 6400), souffle(neuf(n), sr, 700, 4200, e), .52)) }
  for (let i = 0; i < 3; i++) { // une photo qu'on plaque sur la table
    const n = .22, d = passe(grains(neuf(n), sr, x => 260 * (1 - x), x => (1 - x) ** 3, 900, 3600, .002), sr, 300, 6000), k = 2 * Math.PI * (120 + i * 18) / sr; for (let j = 0; j < d.length; j++) d[j] = d[j] * .7 + Math.sin(k * j) * Math.exp(-j / sr * 55) * .9
    o.pose.push(d) }
  // la boule : trois serrages de main, de plus en plus denses
  const g = x => .10 + bosse(x, .16, .09) + 1.1 * bosse(x, .44, .11) + 1.35 * bosse(x, .74, .12)
  o.boule = [mele(passe(grains(neuf(1.35), sr, x => 60 + 620 * g(x), x => g(x) * Math.min(1, (1 - x) * 5), 800, 4400, .0036), sr, 220, 7200), souffle(neuf(1.35), sr, 220, 2000, x => g(x) * Math.min(1, (1 - x) * 5)), .30)]
  return o
}
