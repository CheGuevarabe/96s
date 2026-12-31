// Le papier. Lettres découpées, bandes déchirées : tout est dessiné ici, aucune image.
const N = '#17130f', J = '#f6c915', K = '#d21f26', P = '#efe3cb', FIBRE = '#f7efdf'
const FACES = ['Alfa', 'Anton', 'Abril', 'Alfa', 'Rowdies', 'Archivo']
const PAIRES = [[N, P], [K, P], [J, N], [P, N], [P, K], [N, J]]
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

// Une lettre découpée. Renvoie son papier et sa taille.
export function lettre(ch, H, h, ci, fi) {
  const fs = H * .98; jauge.font = `${fs}px ${FACES[fi]}`
  const m = jauge.measureText(ch), tw = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, th = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, pad = H * .09, w = tw + pad * 2, hh = th + pad * 1.7, mg = H * .1
  const [c, g] = feuille(w + mg * 2, hh + mg * 2); g.translate(mg, mg)
  morceau(g, h, w, hh, PAIRES[ci][0], H * .022, g => { g.fillStyle = PAIRES[ci][1]; g.font = `${fs}px ${FACES[fi]}`; g.fillText(ch, pad + m.actualBoundingBoxLeft, pad * .85 + m.actualBoundingBoxAscent) })
  return { c, w, h: hh, mg }
}
// Un mot entier, sur une ou plusieurs rangées, à la largeur demandée
export function mot(texte, W, Hmax, rangs = 1, sel = 0) {
  const h = hasard(graine(texte) + sel * 7919), boite = document.createElement('div'), pieces = [], t = texte.toUpperCase()
  const lignes = t.includes(' ') && rangs > 1 ? t.split(' ') : rangs < 2 ? [t] : Array.from({ length: rangs }, (_, i) => { const n = Math.ceil(t.length / rangs); return t.slice(i * n, (i + 1) * n) })
  let y = 0, bas = 0, pc = -1, pf = -1, vu = false
  const choix = []; for (const _ of t) { let ci, fi; do ci = h.i(PAIRES.length); while (ci === pc); do fi = h.i(FACES.length); while (fi === pf); pc = ci; pf = fi; if (ci === 1 || ci === 4) vu = true; choix.push([ci, fi, h.r(.88, 1.12)]) }
  if (!vu) choix[1 % choix.length][0] = choix[0][0] === 1 ? 4 : 1
  let n = 0
  for (const l of lignes) {
    // première mesure à 100 px pour trouver l'échelle
    const cs = [...l].map(ch => { const c = choix[n++]; if (ch === ' ') { return null } jauge.font = `${98 * c[2]}px ${FACES[c[1]]}`; const m = jauge.measureText(ch); return { ch, c, w: m.actualBoundingBoxRight + m.actualBoundingBoxLeft + 14 } })
    const large = cs.reduce((a, o) => a + (o ? o.w : 30), 0) + 11, H = Math.min(W / large * 100, Hmax); let x = 0
    for (const o of cs) {
      if (!o) { x += .3 * H; continue }
      const q = lettre(o.ch, H * o.c[2], h, o.c[0], o.c[1]), dy = H * (.12 + h.r(-.04, .06)) + (o.ch === '-' ? H * .3 : 0), rot = h.r(-4.2, 4.2)
      q.c.style.cssText += `;position:absolute;left:${x - q.mg}px;top:${y + dy - q.mg}px`; q.c.style.transform = `rotate(${rot}deg)`
      bas = Math.max(bas, y + dy + q.h); boite.append(q.c); pieces.push({ el: q.c, rot, dx: h.r(-1, 1), dy: h.r(.5, 1), dr: h.r(-50, 50) }); x += o.w / 100 * H
    }
    y += H * .98
  }
  boite.style.height = bas + 'px'; boite.style.position = 'relative'
  return { boite, pieces, h: bas }
}
export const TONS = { jaune: [J, N], noir: [N, J], rouge: [K, P], os: [P, N] }
// Une bande de papier avec une ligne de texte
export function bande(texte, px, ton = 'jaune', police = 'Anton', sel = 0) {
  const h = hasard(graine(texte) + sel), [fond, encre] = TONS[ton]; jauge.font = `${px}px ${police}`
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
// Le fond de papier kraft
export function kraft(W = 512) {
  const [c, g] = feuille(W, W, 1); g.fillStyle = '#ecdcbd'; g.fillRect(0, 0, W, W); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .30; g.fillStyle = grain(g); g.fillRect(0, 0, W, W)
  g.globalCompositeOperation = 'source-over'; const h = hasard(31); for (let i = 0; i < W * .4; i++) { g.globalAlpha = h.r(.1, .55); g.fillStyle = h.R() < .7 ? '#5a4327' : '#fff'; g.beginPath(); g.arc(h.r(0, W), h.r(0, W), h.r(.3, 1.3), 0, 7); g.fill() }
  return c.toDataURL('image/jpeg', .85)
}
export const POLICES = ['Alfa', 'Anton', 'Abril', 'Rowdies', 'Archivo', 'Elite', 'VCR']
export const pret = () => Promise.all(POLICES.map(f => document.fonts.load(`40px ${f}`, 'AÉàê96'))).catch(() => {})
