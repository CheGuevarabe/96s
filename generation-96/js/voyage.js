// Le voyage : on part de Belgique, on suit la ligne. La carte est centrée sur chez moi, la distance au centre est la distance réelle.
import { VUE, TERRE, BELGIQUE, ANNEAUX, ETAPES } from './carte.js'
import { el, base, calme } from './colle.js'
const NS = 'http://www.w3.org/2000/svg', sv = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e }
const doux = x => x * x * (3 - 2 * x), lerp = (a, b, t) => a + (b - a) * t, borne = (x, a, b) => Math.min(b, Math.max(a, x))
// la couleur du ciel change avec la route
const CIEL = [['#ff9a5c', '#ff3d8f'], ['#ffc46b', '#ff6fa8'], ['#8fd3ff', '#ff8fc4'], ['#38b6ff', '#7a5cff'], ['#ff7a3c', '#a3189a'], ['#2b2f9e', '#ff4f6d']]
const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mele = (a, b, t) => { a = rvb(a); b = rvb(b); return `rgb(${a.map((x, i) => Math.round(lerp(x, b[i], t)))})` }

export function voyage({ page, defile, nom }) {
  const s = el('section', 'voyage'), sc = el('div', 'v-scene'), g = sv('svg', { 'aria-hidden': true }), m = sv('g', {}), ombre = sv('path', { d: TERRE, class: 'ombre' }), terre = sv('path', { d: TERRE, class: 'terre' }), be = sv('path', { d: BELGIQUE, class: 'be' })
  m.append(ombre, terre, be); const ann = ANNEAUX.map(([k, r]) => { const c = sv('circle', { r, class: 'anneau' }); m.append(c); const t = el('span', 'km', k.toLocaleString('fr-BE') + ' km'); sc.append(t); return [r, t] })
  // la ligne, d'étape en étape, avec un peu de courbe
  const P0 = { x: 0, y: 0, km: 0 }, T = [P0, ...ETAPES]; let d = 'M0 0'; const segs = []
  for (let i = 1; i < T.length; i++) { const a = T[i - 1], b = T[i], dx = b.x - a.x, dy = b.y - a.y, c = (i % 2 ? .16 : -.16); d += `Q${(a.x + b.x) / 2 - dy * c} ${(a.y + b.y) / 2 + dx * c} ${b.x} ${b.y}`; const q = sv('path', { d }); segs.push(q.getTotalLength()) }
  const L = segs.at(-1), sous = sv('path', { d, class: 'ligne sous' }), ligne = sv('path', { d, class: 'ligne' }); for (const q of [sous, ligne]) { q.setAttribute('stroke-dasharray', `${L} ${L}`); m.append(q) }
  g.append(m); sc.prepend(g)
  const titre = el('h3', 'chapitre', nom), cart = el('div', 'v-fiche'); cart.setAttribute('aria-live', 'polite'); cart.innerHTML = '<b></b><strong></strong><span></span><em></em>'
  const tete = el('p', 'v-depart', 'Belgique'); sc.append(tete)
  const points = ETAPES.map((e, i) => { const b = el('button', 'pt'); b.type = 'button'; b.setAttribute('aria-label', `${e.t}, ${e.an}, ${e.ville}`); b.append(el('i', '', String(i + 1))); b.onfocus = () => { if (b.matches(':focus-visible')) { va(i); sur = i } }; b.onblur = () => sur = -1; b.onclick = () => { fixe = fixe === i ? -1 : i; reveille() }; sc.append(b); return b })
  const vues = ETAPES.map((e, i) => { if (!e.i) return null; const f = el('figure', 'salle'), im = el('img'); im.alt = `${e.t}, ${e.ville}`; im.decoding = 'async'; im.draggable = false; im.src = `${base}turrell/${e.i}.webp`; f.append(im, el('div', 'grain')); f.onclick = () => { fixe = fixe === i ? -1 : i; reveille() }; sc.append(f); const o = { f, im, r: 1, x: 0, y: 0, w: 0, c: 1, neuf: true }; im.onload = () => { o.r = im.naturalWidth / im.naturalHeight; f.style.aspectRatio = o.r; reveille() }; im.onerror = () => { f.remove(); vues[i] = null }; return o })
  sc.append(titre, cart); s.append(sc); s.style.setProperty('--etapes', ETAPES.length)
  let W = 1, H = 1, M = 1, sur = -1, fixe = -1, cam = null, raf = 0, actif = -2, souris = null
  const ech = () => Math.min(W / VUE[2], M * 2 / VUE[3])
  const plan = () => ({ x: VUE[0] + VUE[2] / 2 - (W < 760 ? 0 : W * .13 / ech()), y: VUE[1] + VUE[3] / 2 - 50, z: ech() * .88 })
  const loupe = e => ech() * (e.km < 1500 ? (W < 760 ? 3.4 : 3.1) : e.km > 11000 ? 1.5 : 2.3)
  const part = () => calme ? 1 : borne((page.scrollTop - s.offsetTop) / (s.offsetHeight - H), 0, 1)
  function va(i) { if (calme) return; page.scrollTo({ top: s.offsetTop + (i + 1.15) / (ETAPES.length + 2) * (s.offsetHeight - H) }) }
  function ou(p) { // 0 : toute la carte ; puis une étape après l'autre ; 1 : toute la carte, ligne tracée
    const n = ETAPES.length, q = p * (n + 2), A = plan(); if (calme) return { ...A, l: L, i: -1 }
    if (q < 1) { const t = doux(q), e = ETAPES[0]; return { x: lerp(A.x, e.x, t), y: lerp(A.y, e.y, t), z: lerp(A.z, loupe(e), t), l: segs[0] * borne(q * 2 - 1, 0, 1), i: q > .7 ? 0 : -1 } }
    if (q > n) { const t = doux(borne((q - n) / 1.3, 0, 1)), e = ETAPES[n - 1]; return { x: lerp(e.x, A.x, t), y: lerp(e.y, A.y, t), z: lerp(loupe(e), A.z, t), l: L, i: t > .25 ? -1 : n - 1 } }
    const i = Math.min(n - 1, q - 1 | 0), u = borne((q - 1 - i - .35) / .65, 0, 1), t = doux(u), a = ETAPES[i], b = ETAPES[Math.min(n - 1, i + 1)], loin = borne(Math.hypot(a.x - b.x, a.y - b.y) / 900, 0, 1)
    return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(loupe(a), loupe(b), t) * (1 - .62 * loin * Math.sin(Math.PI * t)), l: lerp(segs[i], segs[Math.min(n - 1, i + 1)], t), i: u > .6 ? Math.min(n - 1, i + 1) : u > .3 && loin > .3 ? -1 : i }
  }
  function proche() { // « passer la souris sur une zone » : on prend l'étape la plus proche du pointeur
    if (!souris) return -1; let r = -1, mi = Math.min(90, W * .12)
    vues.forEach((v, i) => { if (v && !v.neuf && souris[0] > v.x - v.w / 2 && souris[0] < v.x + v.w / 2 && Math.abs(souris[1] - v.y) < v.w / v.r / 2) { if (r < 0 || v.w < vues[r].w) r = i } }); if (r >= 0) return r
    ETAPES.forEach((e, i) => { const h = Math.hypot(W / 2 + (e.x - cam.x) * cam.z - souris[0], M + (e.y - cam.y) * cam.z - souris[1]); if (h < mi) { mi = h; r = i } }); return r
  }
  function image() {
    raf = 0; if (!s.isConnected) return
    const p = part(), c = ou(p), port = W < 760; cam = c; let bouge = false
    m.setAttribute('transform', `translate(${W / 2 - c.x * c.z} ${M - c.y * c.z}) scale(${c.z})`)
    for (const [q, e] of [[sous, 10], [ligne, 5]]) { q.setAttribute('stroke-dashoffset', L - c.l); q.setAttribute('stroke-width', e / c.z) }
    const k = p * (CIEL.length - 1), j = Math.min(CIEL.length - 2, k | 0), t = k - j; sc.style.setProperty('--h', mele(CIEL[j][0], CIEL[j + 1][0], t)); sc.style.setProperty('--b', mele(CIEL[j][1], CIEL[j + 1][1], t))
    const X = e => W / 2 + (e.x - c.x) * c.z, Y = e => M + (e.y - c.y) * c.z
    tete.style.transform = `translate(${X(P0)}px,${Y(P0)}px)`; for (const [r, t] of ann) t.style.transform = `translate(${X({ x: 0 })}px,${Y({ y: r })}px)`
    const veut = fixe >= 0 ? fixe : sur >= 0 ? sur : proche(), A = veut >= 0 ? veut : c.i, gros = veut >= 0, tout = c.i < 0 && p > .5 || calme
    const Z = c.z / ech(); points.forEach((b, i) => { b.style.transform = `translate(${X(ETAPES[i])}px,${Y(ETAPES[i])}px)`; b.classList.toggle('la', i === A); b.classList.toggle('vu', c.l >= segs[i] - 1) })
    vues.forEach((v, i) => { if (!v) return; const e = ETAPES[i], on = i === A, petit = borne(Math.min(W, H) * .1 * Math.sqrt(Z), 44, 150)
      const wG = Math.min(W * (port ? .9 : .62), M * 2 * (port ? .6 : .9) * v.r), wM = Math.min(W * (port ? .7 : .34), H * (port ? .36 : .5) * v.r), vu = c.l >= segs[i] - 1 || p < .02, w = on ? gros ? wG : wM : vu ? petit : 0
      const co = (i % 2 ? 1 : -1) * petit * .75, tx = on ? port ? W / 2 : gros ? W - wG / 2 - W * .03 : borne(X(e) + wM * .5 + 40, wM / 2 + 20, W - wM / 2 - W * .03) : X(e) + co, ty = on ? port ? H * .40 : gros ? M + 4 : borne(Y(e) - wM / v.r * .3, wM / v.r / 2 + 20, M * 2 - wM / v.r / 2 - 10) : Y(e) - petit * .7, gr = on ? gros ? .05 : .45 : .9
      const f = v.neuf || calme ? 1 : .2; v.neuf = false; for (const [q, b] of [['x', tx], ['y', ty], ['w', w], ['c', gr]]) { if (Math.abs(v[q] - b) > (q === 'c' ? .005 : .3)) bouge = true; v[q] = lerp(v[q], b, f) }
      v.f.style.cssText = `aspect-ratio:${v.r};visibility:${v.w < 3 ? 'hidden' : 'visible'};z-index:${on ? 9 : 3};transform:translate(${v.x}px,${v.y}px) translate(-50%,-50%) scale(${(v.w / 600).toFixed(4)}) rotate(${on ? 0 : (i % 2 ? 4 : -5)}deg);--g:${v.c.toFixed(3)};--z:${(600 / Math.max(40, v.w)).toFixed(3)}` })
    sc.classList.toggle('grand', gros && !!vues[A]); page.toggleAttribute('data-clair', gros && !!vues[A] && p < 1)
    titre.style.opacity = tete.style.opacity = ''; sc.classList.toggle('loin', Z < 1.25); if (A !== actif) { actif = A; cart.classList.toggle('vide', A < 0); if (A >= 0) { const e = ETAPES[A], [b, st, sp, em] = cart.children; b.textContent = e.an; st.textContent = e.t; sp.textContent = e.lieu ? `${e.lieu}, ${e.ville}` : e.ville; em.textContent = `${String(A + 1).padStart(2, '0')}   ${e.km.toLocaleString('fr-BE')} km` } }
    if (bouge) reveille()
  }
  const reveille = () => { if (!raf) raf = requestAnimationFrame(image) }
  sc.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const b = sc.getBoundingClientRect(); souris = [e.clientX - b.left, e.clientY - b.top]; reveille() })
  sc.addEventListener('pointerleave', () => { souris = null; fixe = -1; reveille() })
  sc.addEventListener('click', e => { if (e.target.closest('.pt,.salle')) return; if (matchMedia('(hover:none)').matches) { const b = sc.getBoundingClientRect(); souris = [e.clientX - b.left, e.clientY - b.top]; const i = proche(); souris = null; fixe = i === fixe ? -1 : i; reveille() } })
  let y0 = 0
  defile(taille => { if (taille) { W = sc.clientWidth; H = sc.clientHeight; M = (H - 88) / 2; g.setAttribute('viewBox', `0 0 ${W} ${H}`); vues.forEach(v => v && (v.neuf = true)) } if (Math.abs(page.scrollTop - y0) > 60 && matchMedia('(hover:none)').matches) fixe = -1; y0 = page.scrollTop; if (page.scrollTop > s.offsetTop - H * 1.2 && page.scrollTop < s.offsetTop + s.offsetHeight) reveille(); else page.removeAttribute('data-clair') })
  return s
}
