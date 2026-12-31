// Le papier : bandes, feuilles et franges déchirées, dessinées ici.
const N = '#141210', P = '#f1e7d3', FIBRE = '#fbf6ea'
const dpr = () => Math.min(devicePixelRatio || 1, 2)
const hasard = s => { s = s % 2147483646 + 1; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) R(); return { R, r: (a, b) => a + R() * (b - a), i: n => R() * n | 0 } }
export const graine = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

export function feuille(w, h, px = dpr()) {
  const c = document.createElement('canvas'), g = c.getContext('2d')
  c.width = Math.max(1, Math.ceil(w * px)); c.height = Math.max(1, Math.ceil(h * px)); c.style.width = w + 'px'; c.style.height = h + 'px'; g.scale(px, px)
  return [c, g]
}
let tuile
function grain(g) {
  if (!tuile) {
    const { R } = hasard(1996); tuile = document.createElement('canvas'); tuile.width = tuile.height = 256
    const x = tuile.getContext('2d'), m = x.createImageData(256, 256)
    for (let i = 0; i < m.data.length; i += 4) { const v = R() < .8 ? R() * 255 : 128; m.data[i] = m.data[i + 1] = m.data[i + 2] = v; m.data[i + 3] = 255 }
    x.putImageData(m, 0, 0)
  }
  return g.createPattern(tuile, 'repeat')
}
// Un bord déchiré : une marche au hasard qui revient toujours vers la ligne
function bord({ R, r }, a, b, e, f, j, pas = 3.2) {
  const L = Math.hypot(e - a, f - b), k = Math.max(2, Math.ceil(L / pas)), ciseaux = R() < .35 ? .25 : 1, nx = (f - b) / L, ny = -(e - a) / L, p = []; let v = 0
  for (let i = 0; i < k; i++) { v = (v + r(-1, 1) * j * .55) * .86; const t = i / k, o = (v + r(-.35, .35) * j) * ciseaux; p.push([a + (e - a) * t + nx * o, b + (f - b) * t + ny * o]) }
  return p
}
const contour = (h, w, H, j) => [...bord(h, 0, 0, w, 0, j), ...bord(h, w, 0, w, H, j), ...bord(h, w, H, 0, H, j), ...bord(h, 0, H, 0, 0, j)]
const trace = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath() }

// Un morceau de papier de w sur h, posé à l'origine, avec son contenu
function morceau(g, h, w, H, fond, j, dessin, pli = true) {
  g.save(); g.shadowColor = '#0009'; g.shadowBlur = H * .05 * dpr(); g.shadowOffsetY = H * .03 * dpr(); g.shadowOffsetX = H * .012 * dpr(); g.fillStyle = FIBRE; g.translate(-w * .012, -H * .012); g.scale(1.024, 1.024); trace(g, contour(h, w, H, j * 1.1)); g.fill(); g.restore()
  g.save(); trace(g, contour(h, w, H, j)); g.clip(); g.fillStyle = fond; g.fillRect(-20, -20, w + 40, H + 40); dessin(g)
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = .34; g.fillStyle = grain(g); g.fillRect(-20, -20, w + 40, H + 40)
  if (pli) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = .25; const l = g.createLinearGradient(0, 0, w * h.r(.3, 1), H); l.addColorStop(0, '#fff'); l.addColorStop(h.r(.45, .6), '#fff'); l.addColorStop(.62, '#a99'); l.addColorStop(.66, '#fff'); l.addColorStop(1, '#cbb'); g.fillStyle = l; g.fillRect(-20, -20, w + 40, H + 40) }
  g.restore()
}
const jauge = document.createElement('canvas').getContext('2d')

export const TONS = { noir: [N, P], os: [P, N] }
// Une bande de papier avec une ligne de texte
export function bande(texte, px, ton = 'os', police = 'Anton', sel = 0) {
  const h = hasard(graine(texte) + sel), [fond, encre] = TONS[ton] || [ton, N]; jauge.font = `${px}px ${police}`
  const w = jauge.measureText(texte).width + px * 1.05, H = px * 1.62, mg = px * .3, [c, g] = feuille(w + mg * 2, H + mg * 2); g.translate(mg, mg)
  morceau(g, h, w, H, fond, Math.max(1.6, px * .085), g => { g.font = `${px}px ${police}`; g.fillStyle = encre; g.fillText(texte, px * .52, px * (police === 'Elite' ? 1.13 : 1.18)) })
  c.style.margin = -mg + 'px'; c.style.transform = `rotate(${h.r(-.9, .9).toFixed(2)}deg)`
  return c
}
// Couper une phrase en lignes équilibrées
export function lignes(texte, px, max, police = 'Anton') {
  jauge.font = `${px}px ${police}`; const L = t => jauge.measureText(t).width, tot = L(texte)
  if (tot <= max) return [texte]
  let cible = Math.min(max, tot / Math.ceil(tot / max) * 1.1), out
  for (let k = 0; k < 6; k++) { out = ['']; for (const m of texte.split(' ')) { const t = out[out.length - 1]; if (t && L(t + ' ' + m) > cible) out.push(m); else out[out.length - 1] = t ? t + ' ' + m : m } if (cible >= max || out.length <= Math.ceil(tot / max)) break; cible = Math.min(max, cible * 1.08) }
  return out
}
// Une grande feuille déchirée sur un seul bord (haut ou bas), pour la face B
export function dechire(W, H, { fond = '#070505', bas = false, sel = 3, j = 7 } = {}) {
  const h = hasard(sel * 97 + 5), [c, g] = feuille(W, H, Math.min(dpr(), 1.5)), y0 = 26
  if (bas) { g.translate(0, H); g.scale(1, -1) }
  const l = (y, a) => { const p = bord({ R: () => 1, r: h.r }, -20, y, W + 20, y, a); g.beginPath(); g.moveTo(-20, H + 20); p.forEach(q => g.lineTo(...q)); g.lineTo(W + 20, H + 20); g.closePath() }
  g.save(); g.shadowColor = '#0009'; g.shadowBlur = 16; g.fillStyle = FIBRE; l(y0 - 6, j); g.fill(); g.restore()
  l(y0 + 5, j * .9); g.fillStyle = fond; g.fill(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .07; g.fillStyle = grain(g); g.fillRect(-20, y0 + 6, W + 40, H)
  return c
}
// Le papier noir collé derrière un titre
export function dos(w, H, sel = 1) {
  const h = hasard(sel * 131 + 17), [c, g] = feuille(w + 24, H + 24, Math.min(dpr(), 1.5)); g.translate(12, 12); g.shadowColor = '#0007'; g.shadowBlur = 10; g.shadowOffsetY = 5
  trace(g, contour(h, w, H, 4)); g.fillStyle = FIBRE; g.fill(); g.shadowColor = '#0000'; g.save(); g.translate(3, 3); trace(g, contour(h, w - 6, H - 6, 4)); g.fillStyle = '#131110'; g.fill(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .10; g.fillStyle = grain(g); g.fillRect(-20, -20, w + 40, H + 40); g.restore()
  c.className = 'dos'; return c
}
// Une frange déchirée qui se répète, pour servir de masque
export function frange(sel = 1, W = 1400, H = 30) {
  const h = hasard(sel * 53 + 3), [c, g] = feuille(W, H, 1), p = bord({ R: () => 1, r: h.r }, 0, 15, W, 15, 8, 2.4), n = p.length
  g.beginPath(); g.moveTo(0, H); p.forEach(([x, y], i) => { const t = Math.min(1, i / 30, (n - i) / 30); g.lineTo(x, 15 + (y - 15) * t) }); g.lineTo(W, 15); g.lineTo(W, H); g.closePath(); g.fill(); return `url(${c.toDataURL()})`
}
export const POLICES = ['Alfa', 'Anton', 'Elite', 'VCR']
export const pret = () => Promise.all(POLICES.map(f => document.fonts.load(`40px ${f}`, 'AÉàê96'))).catch(() => {})
