// Les neuf pages : on ouvre une pièce, on tombe sur la table de travail.
import { FACES, HERBIER } from './data.js'
import PAGES from './pages.js'
import ROWS from './mur.js'
import PHOTOS from './photos.js'
import { mot, el, auto, trait, attrape, hasard, base, calme, tremble } from './colle.js'
import { bande, lignes, frange } from './paper.js'
import { sound } from './audio.js'
import SALLES from './salles.js'
import { videos, pistes, silence, ecran, eteins, stop } from './lecteur.js'
import { ratio, vignette } from './herbier.js'

export const PIECES = FACES.flatMap((f, face) => f.pieces.map(p => ({ ...p, face }))).concat(HERBIER)
const N = PIECES.length, NN = String(N).padStart(2, '0')
const VIF = ['#ff2e8a', '#12c2e9', '#ff6a14', '#a65cff', '#16e08a', '#c2ff00', '#4f74ff', '#ff3b2a']
const DECOR = { // autocollant, x, y, taille, angle — puis gribouillis
  lumiere: [[['soleil', 43, 76, 11, -8], ['etoile', 90, 66, 8, 12]], ['cercle', 66, 74, 22]],
  rivage: [[['vague', 45, 62, 15, -6], ['soleil', 88, 5, 9, 8]], ['souligne', 56, 55, 30]],
  rembobine: [[['eclair', 90, 14, 7, 10], ['etoile', 42, 74, 8, -12]], ['ressort', 62, 78, 26]],
  mur: [[['champignon', 83, 18, 10, 10], ['coeur', 5, 14, 8, -10]], ['souligne', 56, 55, 30]],
  'six-step': [[['couronne', 70, 9, 11, 8], ['eclair', 43, 72, 6, -10]], ['ressort', 66, 80, 26]],
  encre: [[['champignon', 86, 40, 10, -10], ['eclair', 50, 12, 6, 14]], ['croix', 41, 70, 8]],
  impact: [[['couronne', 71, 8, 12, 10], ['eclair', 43, 74, 6, -8]], ['cercle', 66, 74, 24]],
  herbier: [[['etoile', 90, 12, 8, 12], ['coeur', 43, 74, 7, -10]], ['ressort', 62, 80, 26]],
  foule: [[['bulle', 4, 12, 13, -8], ['bulle', 40, 62, 9, 8]], ['souligne', 56, 55, 30]],
}
const MURH = [['h1528', 'Françoise Nielly'], ['fame58', 'Paula Scher'], ['ph174', 'Steve McCurry'], ['h2122', 'Junji Ito'], ['fame72', 'Yue Minjun'], ['ph222', 'William Klein'], ['h17126', 'Zeng Fanzhi']]
const page = document.querySelector('#page'), corps = page.querySelector('.corps'), piste = page.querySelector('.piste'), root = document.documentElement
let ici = null, vue = null, poses = [], defils = [], yeux = []
export const ouvert = () => page.open

for (const [n, s] of [['--f1', 1], ['--f2', 2]]) root.style.setProperty(n, frange(s))
PIECES.forEach((p, i) => { const b = el('button', 'vignette'); b.type = 'button'; b.style.cssText = `--a:${p.a};--i:${i}`; b.setAttribute('aria-label', p.titre); b.onclick = () => ouvre(p.id); piste.append(b) })
attrape(page, (n) => sound.papier(n === 'froisse' ? 'froisse' : 'froisse', n === 'froisse' ? .5 : .14))

// Une photo du dossier photo/ : le texte s'appuie sur son contour (calculé d'avance, voir outils/tirage.py)
function photo(n, classe = '') { const [w, h, , alt] = PHOTOS[n], i = el('img', classe); i.width = w; i.height = h; i.alt = alt; i.decoding = 'async'; i.draggable = false; i.src = `${base}photo/${n}.webp`; return i }
const regard = 'IntersectionObserver' in window ? new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting && !x.target.classList.contains('vu')) { x.target.classList.add('vu'); if (page.scrollTop > 40) sound.papier('pose', .7) } }), { root: page, rootMargin: '0px 0px -18% 0px' }) : null
const pct = (e, x, y, w, r = 0) => { e.style.left = x + '%'; e.style.top = y + '%'; e.style.width = `calc(${w} * var(--u))`; e.style.rotate = r + 'deg'; return e }
function une(p, k) { // la composition
  const s = el('section', 'une'), P = PAGES[p.id], [autos, tr] = DECOR[p.id]
  s.append(el('b', 'geant', String(k + 1).padStart(2, '0')), el('p', 'meta', p.apres))
  const scene = el('div', 'scene'), tache = el('div', 'tache'); tache.style.setProperty('--m', `url(${base}papier/m-${p.tache}.webp)`); scene.append(tache)
  p.objets.forEach((o, i) => {
    const b = el('div', 'objet libre o' + i), im = photo(o); im.onerror = () => b.remove(); b.style.setProperty('--r', PHOTOS[o][0] / PHOTOS[o][1]); b.append(im)
    ;(P.plus || []).slice(i * 2, i * 2 + 2).forEach((t, j) => { const h = el('button', 'plus', '+'); h.type = 'button'; h.setAttribute('aria-label', t); h.dataset.f = t; h.append(el('span', '', t)); const g = p.cote === 'g' && !i; h.style.left = (g ? [76, 42] : [30, 66])[j] + '%'; h.style.top = (g ? [68, 24] : [62, 30])[j] + '%'; b.append(h) }); scene.append(b)
  })
  const h2 = el('h2', 'gros'); h2.setAttribute('aria-label', p.titre); h2.id = 'pt'
  const intro = el('div', 'intro libre'); P.intro.forEach(t => intro.append(el('p', '', t)))
  if (P.film) { const b = scene.querySelector('.o0'), j = el('button', 'lance-film'); j.type = 'button'; j.append(el('i'), el('span', '', P.film[1])); j.onclick = () => { stop(); eteins(); sound.baisse(true); b.classList.remove('libre'); b.classList.add('filme'); b.replaceChildren(ecran(P.film[0], P.film[1])) }; b?.append(j) }
  s.append(scene, h2, intro); autos.forEach(([n, x, y, w, r], i) => s.append(pct(auto(n, VIF[(k * 3 + i * 2 + 1) % 8]), x, y, w, r))); s.append(pct(trait(tr[0], p.tache === 'rayons' ? '#fbf6ea' : p.fond === 'accent' ? '#141210' : VIF[(k + 5) % 8]), ...tr.slice(1)))
  poses.push(() => {
    const W = s.clientWidth, port = W < 760, g = parseFloat(getComputedStyle(s).paddingLeft), m = mot(p.id, port ? W - 2 * g : W * .56, innerHeight * (port ? .33 : .43), p.rangs[1].length > 1 && (port || p.titre.length > 6 || p.id === 'mur') ? p.rangs[1] : p.rangs[0]); m.pieces.forEach(q => q.el.classList.add('libre')); h2.replaceChildren(m.boite); vue = m
  })
  return s
}
function fiche(f, i, p, k) {
  const li = el('li', 'feuillet'), a = el('article'), tons = [['#f1e7d3', '#141210'], ['#161413', '#f1e7d3'], [p.a, '#141210'], [VIF[(k + i * 3 + 2) % 8], '#141210']], [fond, encre] = tons[(i + k) % 4]
  a.style.setProperty('--c', fond); if ((i + k) % 4 < 2) a.classList.add((i + k) % 4 ? 'nuit' : 'jour'); a.style.color = encre; a.style.setProperty('--enc', encre); a.style.setProperty('--num', (i + k) % 4 < 2 ? p.a : fond === p.a ? '#f1e7d3' : p.a); li.style.setProperty('--n', i); a.dataset.tr = i % 3; li.dataset.t = f.t; if (f.st) a.classList.add('style', 'st-' + f.st); if (f.vo) { const v = el('b', 'vo', f.vo); v.lang = /[가-힣]/.test(f.vo) ? 'ko' : /[一-龥]/.test(f.vo) ? 'zh' : 'it'; v.setAttribute('aria-hidden', true); v.style.setProperty('--l', f.vo.length); a.append(v) }
  const t = el('h3', '', f.t); t.style.setProperty('--l', Math.max(...f.t.split(' ').map(x => x.length), f.t.length * .52)); if (f.i) { // la photo d'abord : tout le reste coule autour d'elle
    const [w, h, forme] = PHOTOS[f.i], g = el('figure', 'photo ' + ((i + k) % 2 ? 'g' : 'd')), b = el('div', 'libre'); g.style.cssText = `--r:${w / h};--forme:${forme}`; const im = photo(f.i); im.loading = 'lazy'; im.onerror = () => { g.remove(); a.classList.remove('avec') }; b.append(im); g.append(b); a.append(g); a.classList.add('avec'); regard ? poses.push(() => regard.observe(g)) : g.classList.add('vu')
  }
  a.append(el('small', '', f.s || ''), t)
  if (f.n) a.append(el('b', 'num', f.n))
  const c = el('div', 'texte'); [].concat(f.p || []).forEach(x => c.append(el('p', '', x))); if (f.l) { const o = el('ol', 'pistes'); f.l.forEach(x => o.append(el('li', '', x))); c.append(o) }
  if (f.son) c.append(pistes(f.son)); if (f.im) { const g = el('div', 'extraits'); f.im.forEach((x, j) => g.append(vignette(x[0], f.im, j))); c.append(g) } if (f.v) c.append(videos(f.v)); if (f.lien) { const l = el('a', 'lien', f.lien[1]); l.href = f.lien[0]; l.target = '_blank'; l.rel = 'noopener'; c.append(l) }
  a.append(c); for (const Q of [].concat(f.q || [])) { const q = el('p', 'question'); q.setAttribute('aria-label', Q); a.append(q); poses.push(() => { const px = Math.max(19, Math.min(38, innerWidth * .025)), g = a.querySelector('.photo'), large = innerWidth > 760, max = Math.min((a.clientWidth - 2 * parseFloat(getComputedStyle(a).paddingLeft) - (g && large ? g.offsetWidth + 40 : 0)) - px, 900); q.replaceChildren(...lignes(Q, px, max).map((x, j) => { const s = el('span'); s.append(bande(x, px, fond === '#161413' ? p.a : 'noir', 'Anton', j)); return s })) }) }
  li.append(a); poses.push(() => li.classList.toggle('colle', li.offsetHeight < innerHeight - 50 && innerWidth > 760)); return li
}
function mur() { // neuf familles, une par page : le mur est le plan du site
  const d = el('div', 'etal'), R = hasard(560), px = innerWidth * (devicePixelRatio || 1) > 1500 ? 'mur' : 'mur-s'
  PIECES.forEach((p, c) => {
    const f = el('section', 'famille'), n = el('button', 'vers'); f.style.setProperty('--b', p.a); n.type = 'button'; n.append(el('strong', '', p.titre), el('small', '', p.id === 'mur' ? 'Tu y es' : 'Y aller')); n.onclick = () => p.id === 'mur' ? page.scrollTo({ top: 0, behavior: calme ? 'auto' : 'smooth' }) : ouvre(p.id); const r = el('div', 'rang')
    ROWS.filter(x => x[0] === c).forEach(([, y, h, t]) => { const b = el('button', 'bout'); b.type = 'button'; b.setAttribute('aria-label', t); b.setAttribute('aria-pressed', false); b.style.cssText = `aspect-ratio:1/${h * 8};flex:${(1 / (h * 8)).toFixed(3)} 1 0;--r:${((R() - .5) * 6).toFixed(1)}deg;--y:${((R() - .5) * 16).toFixed(0)}px`; const i = el('i'); i.style.cssText = `background-image:url(${base}img/${px}.webp);background-size:800% ${100 / h}%;background-position:${c / 7 * 100}% ${y / (1 - h) * 100}%`; b.append(i, el('span', '', t)); b.onclick = () => { const v = b.getAttribute('aria-pressed') !== 'true'; d.querySelectorAll('[aria-pressed=true]').forEach(x => x.setAttribute('aria-pressed', false)); b.setAttribute('aria-pressed', v); sound.papier('froisse', .8) }; r.append(b) })
    if (!r.children.length) { const L = MURH.map(x => [x[0], x[1], 'L’herbier']); L.forEach((x, i) => { const b = vignette(x[0], L, i, 'bout'); b.style.cssText += `;aspect-ratio:${ratio(x[0]).toFixed(3)};flex:${ratio(x[0]).toFixed(3)} 1 0;--r:${((R() - .5) * 6).toFixed(1)}deg;--y:${((R() - .5) * 16).toFixed(0)}px`; r.append(b) }) }
    f.append(n, r); d.append(f)
  })
  return d
}
function feutre(s, couleur) { // on salit la page d'Encre
  const c = el('canvas', 'feutre'), g = c.getContext('2d'); s.append(c); let l = null
  poses.push(() => { const d = Math.min(devicePixelRatio || 1, 1.5); c.width = s.clientWidth * d; c.height = s.clientHeight * d; g.scale(d, d); g.lineCap = g.lineJoin = 'round' })
  s.addEventListener('pointerdown', e => { if (e.target.closest('.libre,button') || e.pointerType === 'touch') return; const b = c.getBoundingClientRect(); l = [e.clientX - b.left, e.clientY - b.top] })
  s.addEventListener('pointermove', e => { if (!l) return; const b = c.getBoundingClientRect(), n = [e.clientX - b.left, e.clientY - b.top], v = Math.hypot(n[0] - l[0], n[1] - l[1]); for (const [col, w, o] of [['#141210', 30, 3], [couleur, 20, 0]]) { g.strokeStyle = col; g.lineWidth = Math.max(8, w - v * .12); g.beginPath(); g.moveTo(l[0] + o, l[1] + o); g.lineTo(n[0] + o, n[1] + o); g.stroke() } if (Math.random() < .06) { g.fillStyle = couleur; g.fillRect(n[0] - 2, n[1], 4, 20 + Math.random() * 90) } l = n })
  addEventListener('pointerup', () => l = null)
}
// Ce que les salles peuvent demander à la page
function enVue(e, f, marge = '0px', encore = false) { if (!('IntersectionObserver' in window)) return f(); const o = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { f(); if (!encore) o.disconnect() } }), { root: page, rootMargin: marge }); yeux.push(o); poses.push(() => { if (!e._o) { e._o = true; o.observe(e) } }) }
const defile = f => defils.push(f)
const aller = (id, t) => { if (ici?.id !== id) ouvre(id); if (t) requestAnimationFrame(() => setTimeout(() => va(t), 60)) } // une autre page, à un endroit précis
const trouve = t => [...corps.querySelectorAll('.suitep [data-t]')].find(x => x.dataset.t === t)
function va(t) { const c = trouve(t); if (!c) return; // les feuilles collantes faussent leur position : on remonte par la liste
  let y; if (c.classList.contains('feuillet')) { const l = [...c.parentNode.children]; y = c.parentNode.getBoundingClientRect().top + page.scrollTop + l.slice(0, l.indexOf(c)).reduce((a, x) => a + x.offsetHeight + parseFloat(getComputedStyle(x).marginBottom), 0) - Math.max(0, (innerHeight - c.offsetHeight) * .25) } else y = c.getBoundingClientRect().top + page.scrollTop - Math.max(0, (innerHeight - c.offsetHeight) * .3)
  page.scrollTo({ top: y, behavior: calme ? 'auto' : 'smooth' }) }
function section(sect, p, P, k, n) {
  const r = []
  if (sect.type === 'fiches') {
    if (sect.nom) { const h = el('h3', 'chapitre', sect.nom); if (sect.note) h.append(el('small', '', sect.note)); r.push(h) }
    const o = el('ol', 'feuillets'); sect.fiches.forEach((f, i) => o.append(fiche(f, i + n, p, k))); r.push(o)
  } else if (sect.type === 'mur') r.push(el('h3', 'chapitre', sect.nom), mur())
  else { const v = t => va(t); v.existe = t => P.sections.some(s => s.fiches?.some(f => f.t === t)); r.push(SALLES[sect.type]({ sect, page, poses, photo, enVue, defile, aller, va: v, a: p.a })) }
  return r
}
export function ouvre(id, neuf = true) {
  const k = PIECES.findIndex(p => p.id === id); if (k < 0) return
  const p = PIECES[k], P = PAGES[id], deja = page.open; silence(); yeux.forEach(o => o.disconnect()); ici = p; poses = []; defils = []; yeux = []; page.removeAttribute('data-clair'); page.style.setProperty('--a', p.a); page.dataset.fond = p.fond; page.style.setProperty('--v', VIF[(k + 3) % 8]); page.dataset.cote = p.cote; page.dataset.id = id
  page.querySelector('.combien').textContent = `${String(k + 1).padStart(2, '0')} / ${NN}`
  const s = une(p, k), suite = el('section', 'suitep'); let nb = 0
  P.sections.forEach(x => { suite.append(...section(x, p, P, k, nb)); nb += x.fiches?.length || 0 })
  const q = PIECES[(k + 1) % N], n = el('button', 'apres'); n.type = 'button'; n.style.setProperty('--b', q.a); n.append(el('small', '', 'Page suivante'), el('strong', '', q.titre)); n.onclick = () => ouvre(q.id)
  corps.replaceChildren(s, suite, n); if (id === 'encre') feutre(s, p.a)
  ;[...piste.children].forEach((b, i) => i === k ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); piste.children[k].scrollIntoView?.({ block: 'nearest', inline: 'center' })
  if (!deja) { page.showModal(); root.classList.add('fige') }
  page.scrollTop = 0; poses.forEach(f => f()); defils.forEach(f => f(true)); page.classList.remove('entre'); page.offsetWidth; page.classList.add('entre'); sound.papier('dechire', .9)
  if (neuf) try { history.pushState({ page: id }, '', '#' + id) } catch {}
  document.dispatchEvent(new CustomEvent('page', { detail: id }))
}
function net() { try { history.replaceState(null, '', location.pathname + location.search) } catch {} }
page.addEventListener('close', () => { root.classList.remove('fige'); silence(); yeux.forEach(o => o.disconnect()); yeux = []; defils = []; corps.replaceChildren(); vue = null; sound.papier('froisse', .8); if (!page._retour) net(); page._retour = false; document.dispatchEvent(new CustomEvent('ferme', { detail: ici?.id })) })
addEventListener('popstate', e => { const id = e.state?.page; if (id) ouvre(id, false); else if (page.open) { page._retour = true; page.close() } })
page.querySelector('.ferme').onclick = () => page.close()
page.querySelectorAll('[data-pas]').forEach(b => b.onclick = () => ouvre(PIECES[(PIECES.indexOf(ici) + +b.dataset.pas + N) % N].id))
page.addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && !e.target.closest('iframe')) { e.preventDefault(); ouvre(PIECES[(PIECES.indexOf(ici) + d + N) % N].id) } })
page.addEventListener('click', e => { const b = e.target.closest('.plus'); if (b) va(b.dataset.f) })
let passe = 0; page.addEventListener('scroll', () => { if (!passe) passe = requestAnimationFrame(() => { passe = 0; defils.forEach(f => f()) }) }, { passive: true })
let larg = innerWidth; addEventListener('resize', () => { if (page.open && innerWidth !== larg) poses.forEach(f => f()); if (page.open) defils.forEach(f => f(true)); larg = innerWidth })
if (!calme) setInterval(() => { // tout tremble à cinq images par seconde
  if (!page.open || !vue || page.scrollTop > innerHeight) return; const t = performance.now() / 1000
  vue.pieces.forEach((q, i) => { if (!q.el.classList.contains('pris')) q.el.style.transform = `rotate(${(q.rot + tremble(i, t)).toFixed(2)}deg)` }); corps.querySelectorAll('.objet img').forEach((o, i) => o.style.rotate = tremble(i + 40, t, 4) * .8 + 'deg')
  corps.querySelector('.geant').style.transform = `translateY(${page.scrollTop * .35}px)`
}, 200)
