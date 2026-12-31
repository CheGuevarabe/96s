// La seconde partie : une vitrine. Un cylindre de couvertures, une pellicule qui remonte les années, IMStyle en plein écran, les sites, l'index.
import PROJETS, { SITES } from './projets.js'
import T from './tailles.js'
import { mot, el, trait, base, calme } from './colle.js'
import { sound } from './audio.js'

const $ = q => document.querySelector(q), root = document.documentElement, V = $('#projets'), F = $('#projet'), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const src = n => `${base}oeuvres/${n}.webp`, ete = PROJETS.filter(p => !p.grand), ims = PROJETS.find(p => p.grand)
export const enVitrine = () => V.open || F.open
let fait = false, bobines = [], cyl, imsec, tour = 0, vise = 0, haut = 0, ligne = 0

function img(n, alt, paresse = true) {
  const i = el('img'); i.src = src(n); i.alt = alt; [i.width, i.height] = T[n] || [4, 3]; i.decoding = 'async'; if (paresse) i.loading = 'lazy'
  return i
}
const vite = (t, x, c) => { const e = el(t, c, x); return e }

// ── L'ouverture
function ouverture() {
  const s = el('section', 'v-une'), h = el('h2'), m = el('p', '', 'Douze ans de travaux, de 2015 à 2027.')
  h.setAttribute('aria-label', 'Projets'); const c = el('div', 'cylindre'); c.setAttribute('aria-hidden', 'true'); cyl = el('div'); c.append(cyl)
  const L = PROJETS.map(p => p.im[0][0]), n = L.length
  L.forEach((o, i) => { const v = img(o, '', false); v.style.setProperty('--t', 360 / n * i + 'deg'); cyl.append(v) })
  cyl.style.setProperty('--n', n); s.append(c, h, m); return s
}
// ── Une bobine : de gauche à droite, dans l'ordre
function bobine(liste, k) {
  const s = el('section', 'rouleau'), e = el('div', 'ecran'), an = el('div', 'an'), rail = el('div', 'rail'), film = el('div', 'film'), cart = el('div', 'cartel'), t = el('h3'), q = el('p'); an.setAttribute('aria-hidden', 'true'); cart.setAttribute('aria-hidden', 'true')
  const G = liste.map(p => {
    const g = el('button', 'groupe'); g.type = 'button'; g.setAttribute('aria-label', `${p.t}, ${p.quand}. Ouvrir le projet`); g.style.setProperty('--a', p.a); const no = PROJETS.indexOf(p) + 1
    p.im.slice(0, 3).forEach(([n, l], i) => { const v = el('span', 'vue'), [w, h] = T[n]; v.style.setProperty('--r', w / h); v.append(img(n, '')); v.dataset.b = i ? `${no}${'ABC'[i]}` : `${p.an}   ▸ ${no}`; if (!i) v.append(trait('cercle', '#ff3b2a')); g.append(v) })
    const b = el('span', 'sous'); b.append(el('b', '', p.t), el('i', '', p.quand)); g.append(b); g.onclick = () => projet(p.id); film.append(g); return g
  })
  rail.append(film); cart.append(t, q); e.append(an, rail, cart); s.append(e)
  bobines.push({ s, e, an, rail, film, t, q, G, liste, ici: -1, x: 0, cx: [], v: 0 }); return s
}
function pose(b, i, muet) {
  if (i === b.ici) return; const p = b.liste[i]; b.G[b.ici]?.classList.remove('ici'); b.G[i].classList.add('ici'); b.ici = i
  b.s.style.setProperty('--c', p.a); if (b.an.textContent !== p.an) b.an.replaceChildren(...[...p.an].map((c, j) => { const x = el('span', '', c); x.style.setProperty('--j', j); return x }))
  b.t.textContent = p.t; b.t.style.setProperty('--l', Math.max(8, p.t.length)); b.q.replaceChildren(el('span', '', p.c), el('span', '', p.quand)); b.t.getAnimations().forEach(a => a.cancel())
  if (!calme) b.t.animate([{ clipPath: 'polygon(0 0,0 0,4% 40%,-2% 70%,0 100%)' }, { clipPath: 'polygon(0 0,104% 0,101% 40%,108% 70%,104% 100%,0 100%)' }], { duration: 320, easing: 'steps(6)' })
  if (!muet) sound.fx('tic')
}
// ── IMStyle
function marque() {
  const s = el('section', 'ims'), e = el('div', 'ecran'), d = el('div', 'drapeau'); d.append(el('i'), el('i'), el('i'))
  const lo = el('div', 'logo'); lo.setAttribute('role', 'img'); lo.setAttribute('aria-label', 'Le logo IMStyle, inspiré du drapeau berbère')
  const h = img('c-harden', 'James Harden, maillot des Rockets, dessiné à l’encre'), c = img('c-curry', 'Stephen Curry, maillot des Warriors, dessiné à l’encre'); h.className = 'harden'; c.className = 'curry'
  const t = el('h3'); t.setAttribute('aria-label', 'IMStyle'); const f = el('div', 'fiche'), b = el('button', 'papier', 'Voir les pulls'); b.type = 'button'; b.onclick = () => projet('imstyle')
  f.append(el('small', '', ims.quand), ...ims.txt.map(x => el('p', '', x)), b); e.append(d, lo, h, c, t, f); s.append(e); imsec = { s, e, t }; return s
}
// ── Les sites
function sites() {
  const s = el('section', 'sites'); s.append(el('h3', 'v-chap', 'Mes sites'))
  SITES.forEach(q => {
    const a = el('article'); a.style.setProperty('--a', q.a); const d = el('div'); d.append(el('h4', '', q.t), el('p', '', q.quand)); a.append(d)
    if (q.im) { const v = el('div', 'fenetres'); q.im.forEach(([n, l], i) => { const f = el('button'); f.type = 'button'; f.style.setProperty('--i', i); f.setAttribute('aria-label', 'Mettre devant : ' + l); f.append(img(n, l)); f.onclick = () => { [...v.children].forEach((o, j) => o.style.setProperty('--i', (j - i + q.im.length) % q.im.length)); sound.papier('froisse', .6) }; v.append(f) }); a.append(v) }
    s.append(a)
  }); return s
}
// ── L'index : tout, d'un coup d'œil
function index() {
  const s = el('section', 'index'), o = el('ol'), v = el('div', 'suit'); v.setAttribute('aria-hidden', 'true'); s.append(el('h3', 'v-chap', 'Index'))
  PROJETS.forEach(p => { const l = el('li'), b = el('button'); b.type = 'button'; b.style.setProperty('--a', p.a); b.append(el('i', '', p.an), el('strong', '', p.t), el('small', '', p.c)); b.onclick = () => projet(p.id)
    b.onpointerenter = e => { if (e.pointerType === 'touch') return; const m = img(p.im[0][0], '', false); v.replaceChildren(m); v.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`; v.classList.add('vu'); sound.fx('tic') }; l.append(b); o.append(l) })
  o.onpointerleave = () => v.classList.remove('vu'); s.addEventListener('pointermove', e => { v.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%) rotate(${clamp(e.movementX, -12, 12)}deg)` }); s.append(o, v)
  const r = el('button', 'retour papier', 'Revenir à 96’s'); r.type = 'button'; r.onclick = () => V.close(); s.append(r); return s
}

function mesure() {
  if (!V.open) return; haut = V.clientHeight; ligne = V.clientWidth; const large = ligne > 820 && !calme; V.classList.toggle('large', large)
  const m = mot('projets', ligne * (ligne < 700 ? .90 : .84), haut * (ligne < 700 ? .5 : .46), ligne < 700 ? [4, 3] : [7], { sel: 2, centre: true, fond: false }); m.boite.setAttribute('aria-hidden', 'true'); V.querySelector('.v-une h2').replaceChildren(m.boite)
  const n = mot('imstyle', ligne * (ligne < 700 ? .84 : .44), haut * .24, [7], { sel: 5, fond: false }); n.boite.setAttribute('aria-hidden', 'true'); imsec.t.replaceChildren(n.boite)
  for (const b of bobines) {
    b.L = b.film.offsetWidth; b.s.style.height = large ? b.L - ligne + haut * 1.4 + 'px' : ''; b.cx = b.G.map(g => large ? g.offsetLeft + g.querySelector('.vue').offsetWidth / 2 : 0); b.top = b.s.offsetTop; b.film.style.transform = ''; if (b.ici < 0) pose(b, 0, true)
  }
  imsec.top = imsec.s.offsetTop; imsec.h = imsec.s.offsetHeight
}
let der = 0
function boucle(t) {
  if (!V.open) return; requestAnimationFrame(boucle); if (F.open) { der = t; return }
  const y = V.scrollTop, dt = Math.min(.05, (t - der) / 1000 || .016); der = t
  if (y < haut * 1.2 && !calme) { tour += dt * 7 + 0; vise += ((V._mx || 0) * 26 - vise) * Math.min(1, dt * 4); cyl.style.transform = `translateZ(calc(var(--R) + ${y * .5}px)) rotateX(${-4 + y / haut * 10}deg) rotateY(${tour + vise + y * .05}deg)` }
  if (V.classList.contains('large')) for (const b of bobines) {
    if (y + haut < b.top || y > b.top + b.s.offsetHeight) continue
    const lon = b.L - ligne, p = clamp((y - b.top) / (b.s.offsetHeight - haut * 1.25)), x = p * lon; b.v += ((x - b.x) - b.v) * .2; b.x += (x - b.x) * (1 - Math.exp(-dt * 11))
    b.film.style.transform = `translate3d(${-b.x}px,0,0)`; b.rail.style.transform = `rotate(${(-2.1 + clamp(b.v * .012, -1.6, 1.6)).toFixed(3)}deg)`; b.an.style.transform = `translate3d(${-p * 6}vw,0,0)`
    // le projet regardé : le repère glisse d'un bord à l'autre, pour que le premier et le dernier comptent aussi
    const oeil = b.x + ligne * (.2 + .6 * p); let k = 0; b.cx.forEach((c, i) => { if (Math.abs(c - oeil) < Math.abs(b.cx[k] - oeil)) k = i }); pose(b, k)
  }
  const q = clamp((y - imsec.top) / (imsec.h - haut)); if (y + haut > imsec.top && y < imsec.top + imsec.h) imsec.e.style.setProperty('--p', (calme ? +(q > .3) : q).toFixed(4))
}

// ── La page d'un projet
export function projet(id, neuf = true) {
  const k = PROJETS.findIndex(p => p.id === id); if (k < 0) return; if (!V.open) vitrine(false); const p = PROJETS[k], s = PROJETS[(k + 1) % PROJETS.length], c = F.querySelector('.corps'); F.style.setProperty('--a', p.a); F.dataset.k = k
  const t = el('header'), h = el('h2', '', p.t); h.id = 'prt'; h.style.setProperty('--l', Math.max(...p.t.split(' ').map(x => x.length), Math.min(13, p.t.length))); const an = el('span', 'an', p.an); an.setAttribute('aria-hidden', 'true'); const me = el('p', 'meta'); me.append(el('span', '', p.c), el('span', '', p.quand)); t.append(an, me, h)
  const tx = el('div', 'dit'); p.txt.forEach(x => tx.append(el('p', '', x))); if (p.grand) { const l = el('div', 'logo'); tx.prepend(l) }
  const g = el('div', 'tirages n' + p.im.length); p.im.forEach(([n, l], i) => { const f = el('figure'), [w, h] = T[n]; f.style.setProperty('--r', w / h); f.dataset.o = w / h > 1.25 ? 'large' : w / h < .85 ? 'haut' : 'carre'; f.append(img(n, l, i > 1), el('figcaption', '', l)); g.append(f) })
  const n = el('button', 'apres'); n.type = 'button'; n.style.setProperty('--b', s.a); n.append(el('small', '', s.quand), el('strong', '', s.t)); n.onclick = () => projet(s.id)
  c.replaceChildren(t, tx, g, n); const deja = F.open; if (!deja) F.showModal(); F.scrollTop = 0; F.classList.remove('entre'); F.offsetWidth; F.classList.add('entre'); sound.papier('dechire', .9)
  if (neuf) try { history.pushState({ projet: id }, '', '#projet-' + id) } catch {}
}
export function vitrine(neuf = true) {
  if (!fait) { fait = true; const c = V.querySelector('.corps'), k = PROJETS.indexOf(ims); c.append(ouverture(), bobine(PROJETS.slice(0, k), 0), marque(), bobine(PROJETS.slice(k + 1), 1), sites(), index()) }
  if (!V.open) { V.showModal(); root.classList.add('fige'); V.scrollTop = 0; sound.papier('dechire', 1); mesure(); requestAnimationFrame(t => { der = t; boucle(t) }) }
  if (neuf) try { history.pushState({ vitrine: 1 }, '', '#projets') } catch {}
}
const net = h => { try { history.replaceState(h ? { vitrine: 1 } : null, '', h || location.pathname + location.search) } catch {} }
let retour = false
V.addEventListener('close', () => { root.classList.remove('fige'); sound.papier('froisse', .8); if (!retour) net('') })
F.addEventListener('close', () => { sound.papier('froisse', .6); if (!retour) net('#projets') })
V.querySelector('.ferme').onclick = () => V.close(); F.querySelector('.ferme').onclick = () => F.close()
V.addEventListener('pointermove', e => { V._mx = e.clientX / innerWidth * 2 - 1 }, { passive: true })
F.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); projet(PROJETS[(+F.dataset.k + d + PROJETS.length) % PROJETS.length].id) } })
V.addEventListener('focusin', e => { const b = V.classList.contains('large') && bobines.find(b => b.film.contains(e.target)); if (!b || !e.target.matches(':focus-visible')) return; b.rail.scrollLeft = 0; const c = b.cx[b.G.indexOf(e.target)], lon = b.L - ligne, p = clamp((c - ligne * .2) / (lon + ligne * .6)); V.scrollTop = b.top + p * (b.s.offsetHeight - haut * 1.25) })
addEventListener('popstate', e => { const q = e.state || {}; retour = true; if (q.projet) projet(q.projet, false); else { if (F.open) F.close(); if (q.vitrine) { if (!V.open) vitrine(false) } else if (V.open) V.close() } setTimeout(() => retour = false, 60) })
let l0 = innerWidth; addEventListener('resize', () => { if (matchMedia('(pointer:coarse)').matches && innerWidth === l0) return; l0 = innerWidth; mesure() })
