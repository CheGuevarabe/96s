// La table de collage : lettres arrachées, autocollants, choses qu'on attrape.
import PLANCHES from './lettres.js'
import { dos } from './paper.js'
export const calme = matchMedia('(prefers-reduced-motion: reduce)').matches
export const hasard = s => { s = s % 2147483646 + 1; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) R(); return R }
export const base = new URL('../', import.meta.url).href
export const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e }

// Une lettre prise dans sa planche, à l'échelle k
export function lettre(nom, i, k) {
  const p = PLANCHES[nom], [x, w, h] = p.l[i], e = el('i', 'lettre')
  e.style.cssText = `width:${w * k}px;height:${h * k}px;background:url(${base}papier/${nom}.webp) ${-x * k}px 0/${p.w * k}px ${p.h * k}px no-repeat`
  return e
}
// Un mot entier, réparti sur des rangées. rangs : combien de lettres par rangée
export function mot(nom, W, Hmax, rangs, { de = 0, fond = true, serre = .90, sel = 0, centre = false } = {}) {
  const P = PLANCHES[nom], R = hasard(nom.length * 977 + sel), boite = el('div', 'mot'), pieces = [], lignes = []
  let n = de, y = 0, larg = 0
  for (const c of rangs) { const ids = Array.from({ length: Math.min(c, P.l.length - n) }, (_, i) => n + i); n += c; lignes.push(ids) }
  const H0 = Hmax / (1 + (lignes.length - 1) * .80)
  const rangees = []
  for (const ids of lignes) {
    const n0 = boite.children.length
    const nat = ids.reduce((a, i, j) => a + P.l[i][1] * (j < ids.length - 1 ? serre : 1), 0), k = Math.min(W / nat, H0 / P.h), h = P.h * k; let x = 0; const rot0 = (R() - .5) * 2.4
    if (fond) { const f = dos(nat * k * .97, h * .60, nom.length + y | 0); f.style.cssText += `;left:${nat * k * .015 - 12}px;top:${y + h * .21 - 12}px;transform:rotate(${rot0}deg)`; boite.append(f) }
    for (const i of ids) {
      const [, w, hh] = P.l[i], e = lettre(nom, i, k), petit = hh < P.h * .55, dy = (P.h - hh) * k * (petit ? P.t.replace(/ /g, '')[i] === '-' ? .5 : .1 : .5) + (R() - .5) * h * .09, rot = (R() - .5) * 9
      e.style.left = x + 'px'; e.style.top = y + dy + 'px'; e.style.transform = `rotate(${rot}deg)`; boite.append(e)
      pieces.push({ el: e, rot, dx: R() * 2 - 1, dy: .5 + R() * .5, dr: R() * 100 - 50 }); x += w * k * serre
    }
    larg = Math.max(larg, nat * k); rangees.push([n0, boite.children.length, nat * k]); y += h * .80
  }
  const h = y + (H0 && lignes.length ? P.h * Math.min(1, H0 / P.h) * .12 : 0)
  if (centre) for (const [a, b, w] of rangees) for (let i = a; i < b; i++) boite.children[i].style.left = parseFloat(boite.children[i].style.left) + (larg - w) / 2 + 'px'
  boite.style.width = larg + 'px'; boite.style.height = h + 'px'
  return { boite, pieces, h, w: larg }
}
// Un petit tremblement d'image par image, comme un papier filmé en stop-motion
export const tremble = (i, t, f = 5) => calme ? 0 : Math.sin((Math.floor(t * f) + i * 3.7) * 12.9898) * 1.1

// ── Autocollants : gros traits, encre décalée
const A = (vb, s) => `<svg viewBox="${vb}" aria-hidden="true"><g fill="var(--c)" transform="translate(4 5)">${s.replace(/fill="[^"]*"/g, '')}</g><g fill="none" stroke="#141210" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>`
export const AUTOS = {
  soleil: A('0 0 120 120', '<circle cx="60" cy="60" r="24"/><path d="M60 24V8M60 96v16M24 60H8M96 60h16M35 35 23 23M85 85l12 12M85 35l12-12M35 85 23 97"/>'),
  vague: A('0 0 160 80', '<path d="M8 66C22 20 60 6 84 26c10 9 6 24-6 24-9 0-10-11-3-13-22-6-28 14-10 26 20 8 34-6 48-14 14-8 28-2 39 17z"/>'),
  eclair: A('0 0 90 130', '<path d="M52 8 14 72h26l-10 50 48-70H50z"/>'),
  couronne: A('0 0 150 100', '<path d="M14 88 8 28l32 24L74 10l30 42 36-26-8 62z"/>'),
  coeur: A('0 0 120 110', '<path d="M60 98C18 70 6 48 14 28 24 6 50 10 60 32 70 10 98 6 107 28c7 20-6 42-47 70z"/>'),
  etoile: A('0 0 120 120', '<path d="m60 8 14 34 37 3-28 24 9 37-32-20-32 20 9-37L9 45l37-3z"/>'),
  champignon: A('0 0 120 120', '<path d="M10 62C10 26 34 10 60 10s50 16 50 52c-14 8-86 8-100 0z"/><path d="M44 66v30c0 16 32 16 32 0V66"/><circle cx="40" cy="38" r="8"/><circle cx="78" cy="32" r="7"/>'),
  bulle: A('0 0 150 110', '<path d="M12 46C12 18 40 8 76 8s62 12 62 40-30 38-60 38c-6 0-12 0-18-2L30 102l6-26C20 70 12 60 12 46z"/><path d="M46 46h.1M75 46h.1M104 46h.1"/>'),
}
// Des gribouillis au marqueur, tracés quand on arrive
export const TRAITS = {
  cercle: ['0 0 300 130', 'M150 14C60 8 8 40 14 72c8 44 110 52 190 38 74-13 96-60 60-80C220 6 120 4 60 24'],
  fleche: ['0 0 200 130', 'M8 20c60-20 130 0 160 70M136 76l34 20 12-42'],
  ressort: ['0 0 300 80', 'M8 50c30-60 60-40 44-8s-40 30-24-8 66-44 62-8-46 36-28-6 66-42 62-4-44 34-26-8 64-40 60-4-42 34-24-6 60-36 66 0'],
  souligne: ['0 0 400 50', 'M6 22C120 6 280 8 392 14 260 18 130 26 40 42c110-10 220-12 300-6'],
  croix: ['0 0 120 120', 'M14 16c30 30 60 60 92 90M104 12C72 44 40 74 12 108'],
}
export function auto(nom, couleur) { const e = el('span', 'auto libre'); e.innerHTML = AUTOS[nom]; e.style.setProperty('--c', couleur); return e }
export function trait(nom, couleur) { const [vb, d] = TRAITS[nom], e = el('span', 'trait'); e.innerHTML = `<svg viewBox="${vb}" aria-hidden="true"><path d="${d}" pathLength="1" fill="none" stroke="${couleur}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`; return e }

// ── Attraper, déplacer, relâcher. Tout ce qui porte la classe « libre ».
let haut = 20
export function attrape(zone, bruit) {
  let c = null, dernier = 0
  zone.addEventListener('pointerdown', e => { const q = e.target.closest('.libre'); if (!q || e.target.closest('button') || e.button) return; const p = q._p || (q._p = [0, 0]); c = { q, x: e.clientX - p[0], y: e.clientY - p[1], id: e.pointerId, tactile: e.pointerType === 'touch', x0: e.clientX, y0: e.clientY }; q.classList.add('pris'); q.style.zIndex = ++haut; bruit?.('froisse'); if (!c.tactile) e.preventDefault() })
  addEventListener('pointermove', e => { if (!c || e.pointerId !== c.id) return; const p = c.q._p = [e.clientX - c.x, e.clientY - c.y]; c.q.style.translate = `${p[0]}px ${p[1]}px`; if (e.timeStamp - dernier > 170) { dernier = e.timeStamp; bruit?.('tic-papier') } })
  const fin = () => { if (c) { c.q.classList.remove('pris'); c = null } }
  addEventListener('pointerup', fin); addEventListener('pointercancel', fin)
}
