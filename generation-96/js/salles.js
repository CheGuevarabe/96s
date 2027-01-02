// Les salles à part : le vidéoclub, le cours, le pass, la Legion of Boom, le yard, l'étagère, la foule…
import { el, mot, hasard, calme } from './colle.js'
import { sound } from './audio.js'
import { ecran, regarde, videos, yt, stop, baladeur, eteins } from './lecteur.js'
import { voyage } from './voyage.js'
import { rayon, cours, kitano, pellicule, primates } from './cinema.js'
import { visages, annees, fame, photographes, chable, argentique, blocs, colle, biblio, bac, cases, salles, image } from './herbier.js'
const bouton = (c, t) => { const b = el('button', c, t); b.type = 'button'; return b }
const sec = (c, titre) => { const s = el('section', c); if (titre) s.dataset.t = titre; return s }

// ───────── 2016, cinq minutes à pied
function seances() {
  const s = sec('pass', 'Sauvenière'), g = el('div', 'pass-g'); g.append(el('small', '', '2016, Liège'), el('h3', '', 'Le Sauvenière est à cinq minutes de chez moi'), el('p', '', 'Je prends un pass étudiant. Après les cours, j’essaie de faire le plus de séances possible. Quatre, cinq par semaine.'))
  const r = el('div', 'souche'), J = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'], V = ['#ffd400', '#ff9ac4', '#1ecbe1', '#ff6a14', '#c2ff00', '#f1e7d3', '#f1e7d3']
  const n = el('p', 'pass-n'); n.setAttribute('aria-live', 'polite'); const maj = () => { const k = r.querySelectorAll('[aria-pressed=true]').length; n.textContent = k ? `${k} séance${k > 1 ? 's' : ''} cette semaine` : 'Poinçonne ta semaine' }
  J.forEach((j, i) => { const b = bouton('billet'); b.style.setProperty('--c', V[i]); b.style.setProperty('--r', ((i * 37 % 7) - 3) * .9 + 'deg'); b.append(el('b', '', j), el('span', '', i < 5 ? 'Pass étudiant' : 'Chez mes parents'), el('em', '', i < 5 ? 'Après les cours' : 'Encore un film')); b.setAttribute('aria-pressed', false); b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); sound.fx('clac', .8); maj() }; r.append(b) })
  maj(); s.append(g, r, n, el('p', 'pass-f', 'Et depuis, je n’ai plus arrêté.')); return s
}
// ───────── la planche de films
function planche({ sect, photo, enVue }) {
  const d = el('div', 'planche'), R = hasard(2016)
  sect.films.forEach((f, i) => { const a = el('article', 'peloche st-' + f.st); a.dataset.t = f.t; a.style.setProperty('--r', ((R() - .5) * 3.4).toFixed(2) + 'deg'); a.style.setProperty('--y', ((R() - .5) * 46).toFixed(0) + 'px'); a.style.setProperty('--n', i)
    const h = el('div', 'affiche'); if (f.i || f.af) { const im = f.af ? image('affiche' + f.af, '') : photo(f.i); if (f.af) a.classList.add('vraie'); im.loading = 'lazy'; im.onerror = () => { im.remove(); a.classList.remove('image') }; h.append(im); a.classList.add('image') } const v = el('b', 'vo', f.vo); v.lang = /[가-힣]/.test(f.vo) ? 'ko' : 'zh'; v.style.setProperty('--l', f.vo.replace(/ /g, '').length); h.append(v)
    a.append(h, el('h4', '', f.t), el('small', '', f.s), el('p', '', f.p)); enVue(a, () => { if (!a.classList.contains('vu')) { a.classList.add('vu'); sound.papier('pose', .5) } }, '0px 0px -12% 0px'); d.append(a) }); return d
}
// ───────── le grand écran
function projection({ sect, enVue }) {
  const s = sec('projection' + (sect.plein ? ' plein' : ''), sect.t), e = el('div', 'grand-ecran'), b = bouton('moteur'), t = el('div', 'leg')
  b.append(el('i'), el('strong', '', sect.plein ? 'Mets le son à fond' : sect.t), el('span', '', sect.plein ? 'Puis appuie ici' : sect.ordre || 'Lancer la vidéo')); const vu = el('div', 'vu-m'); for (let i = 0; i < 26; i++) { const x = el('u'); x.style.setProperty('--i', i); vu.append(x) } b.append(vu)
  b.onclick = () => { stop(); eteins(); sound.baisse(true); if (sect.plein) sound.fx('choc'); s.classList.add('tourne'); e.replaceChildren(ecran(sect.v, sect.t)) }
  e.append(b); const a = el('a', 'lien', 'Ouvrir sur YouTube'); a.href = yt(sect.v); a.target = '_blank'; a.rel = 'noopener'
  t.append(el('small', '', sect.s)); if (!sect.plein) t.append(el('h3', '', sect.t)); [].concat(sect.p).forEach((x, i) => t.append(el('p', i ? 'fort' : '', x))); t.append(a); s.append(e, t); return s
}
// ───────── Legion of Boom : un silence, quatre impacts, puis tout saute
function secousse(page, f, ms) { // de vrais à-coups, qui s'amortissent
  if (calme) return; const c = page.querySelector('.corps'), n = Math.round(ms / 34), K = Array.from({ length: n }, (_, i) => { const k = (1 - i / n) ** 1.6 * f; return { translate: `${(Math.random() - .5) * 2 * k}px ${(Math.random() - .5) * 2 * k}px`, rotate: `${(Math.random() - .5) * k * .05}deg` } }); page.classList.remove('entre'); c.animate([...K, { translate: '0 0', rotate: '0deg' }], { duration: ms, easing: 'steps(' + n + ')' })
}
function eclats(cv) { // le béton qui part en morceaux
  const g = cv.getContext('2d'); let L = [], F = [], raf = 0, t0 = 0
  const im = t => { raf = 0; const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; g.clearRect(0, 0, cv.width, cv.height)
    for (const f of F) { f.t += dt; const k = Math.min(1, f.t / .09); g.strokeStyle = '#141210'; g.lineJoin = 'bevel'; for (const b of f.b) { const n = Math.ceil(b.length * k); for (let i = 1; i < n; i++) { g.lineWidth = f.e * (1 - i / b.length) + 1; g.beginPath(); g.moveTo(...b[i - 1]); g.lineTo(...b[i]); g.stroke() } } }
    L = L.filter(p => (p.v += 2600 * dt, p.x += p.u * dt, p.y += p.v * dt, p.a += p.w * dt, p.y < cv.height + 120)); for (const p of L) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.beginPath(); p.q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); g.restore() }
    if (L.length || F.some(f => f.t < .2)) raf = requestAnimationFrame(im) }
  const va = () => { if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(im) } }
  return { vide() { L = []; F = []; cv.width = cv.clientWidth; cv.height = cv.clientHeight; g.clearRect(0, 0, cv.width, cv.height) }, tape(x, y, f) {
    const W = cv.width, n = Math.round((W < 760 ? 34 : 70) * f); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (400 + Math.random() * 1500) * f, r = (6 + Math.random() ** 3 * 60) * Math.min(1, W / 1100 + .25); L.push({ x, y, u: Math.cos(a) * v, v: Math.sin(a) * v - 500, a, w: (Math.random() - .5) * 22, c: ['#141210', '#141210', '#fff8ea', '#4f74ff', '#a6de00'][Math.random() * 5 | 0], q: Array.from({ length: 3 + (Math.random() * 3 | 0) }, (_, j, q) => { const b = j * 1.5 + Math.random(), z = r * (.5 + Math.random() * .6); return [Math.cos(b) * z, Math.sin(b) * z] }) }) }
    const b = []; for (let i = 0; i < 9; i++) { let a = i / 9 * 6.28 + Math.random() * .5, p = [x, y]; const l = [p]; for (let j = 0; j < 9 + Math.random() * 9; j++) { a += (Math.random() - .5) * .9; const d = (22 + Math.random() * 46) * f; p = [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d]; l.push(p) } b.push(l) } F.push({ t: 0, e: 15 * f, b }); va() } }
}
function boom({ sect, photo, poses, page, enVue }) {
  const s = sec('boom', sect.t), t = el('div', 'boom-t'), h = el('div', 'boom-m'), cv = el('canvas'), dit = el('p', 'boom-a', 'Legion of'), E = eclats(cv); h.setAttribute('role', 'heading'); h.setAttribute('aria-level', 3); h.setAttribute('aria-label', sect.t); let pieces = [], T = []
  const g = photo('kam31'), d = photo('shermantip'); g.className = 'choc-g'; d.className = 'choc-d'; for (const i of [g, d]) { i.alt = ''; i.onerror = () => i.remove() }
  const rejoue = bouton('encore', 'Encore'); t.append(cv, dit, h, g, d, rejoue); const plus = (f, ms) => T.push(setTimeout(f, ms))
  poses.push(() => { const p = innerWidth < 760, m = mot('boom', innerWidth * (p ? .96 : .94), innerHeight * (p ? .62 : .74), p ? [2, 2] : [4], { fond: false }); pieces = m.pieces.map(q => q.el); pieces.forEach((q, i) => q.style.setProperty('--i', i)); h.replaceChildren(m.boite); E.vide() })
  const joue = () => {
    T.forEach(clearTimeout); T = []; E.vide(); t.className = 'boom-t'; pieces.forEach(q => q.classList.remove('la')); if (calme) return t.classList.add('fini')
    t.offsetWidth; t.classList.add('noir'); const b0 = t.getBoundingClientRect(); sound.fx('tic', 1)
    pieces.forEach((q, i) => plus(() => { q.classList.add('la'); const b = q.getBoundingClientRect(), o = t.getBoundingClientRect(); setTimeout(() => { if (!i) t.classList.replace('noir', 'jour'); sound.fx('choc', 1.3 + i * .25); secousse(page, 26 + i * 14, 300); E.tape(q.offsetLeft + h.offsetLeft + q.offsetWidth / 2, q.offsetTop + h.offsetTop + q.offsetHeight / 2, .7 + i * .15); navigator.vibrate?.(60) }, 90) }, 620 + i * 300))
    plus(() => { t.classList.add('tout'); sound.fx('choc', 2.4); sound.papier('dechire', 1); secousse(page, 110, 900); E.tape(t.clientWidth / 2, t.clientHeight / 2, 2); navigator.vibrate?.([120, 40, 200]) }, 620 + 4 * 300 + 260); plus(() => { t.classList.add('fini'); sound.fx('choc', 1.5); secousse(page, 40, 380) }, 620 + 4 * 300 + 900)
  }
  rejoue.onclick = joue; h.onclick = joue; enVue(t, () => { if (!s._vu) { s._vu = true; joue() } }, '-45% 0px -35% 0px')
  const st = el('dl', 'chiffres');[['231', 'points encaissés'], ['4 378', 'yards concédés'], ['39', 'ballons volés']].forEach(([a, b]) => { const d = el('div'); d.append(el('dd', '', a), el('dt', '', b)); st.append(d) }); const mu = el('div', 'mur-j')
  sect.joueurs.forEach((j, i) => { const a = el('article', 'joueur'); a.dataset.t = j.t; a.tabIndex = 0; a.style.setProperty('--i', i); a.append(el('b', 'dos', String(j.n))); if (j.i) { const im = photo(j.i); im.loading = 'lazy'; im.onerror = () => im.remove(); a.append(im) } const d = el('div', 'bio'); d.append(el('h4', '', j.t)); if (j.s) d.append(el('em', '', j.s)); d.append(el('small', '', j.r), el('p', '', j.p)); if (j.v) d.append(videos([[j.v, 'Ses highlights']])); a.append(d)
    const ouvre = () => mu.querySelectorAll('.joueur').forEach(x => x.toggleAttribute('data-ici', x === a)); a.onpointerenter = a.onfocus = a.onclick = ouvre; if (!i) a.toggleAttribute('data-ici', true); mu.append(a) })
  const at = el('div', 'attaque'); at.append(el('h3', '', 'Et devant')); const ul = el('ul'); sect.attaque.forEach(([n, nom, poste, x, v, tv]) => { const li = el('li'); li.append(el('b', '', String(n)), el('strong', '', nom), el('span', '', poste), el('em', '', x)); if (v) li.append(videos([[v, tv]])); ul.append(li) }); at.append(ul)
  const im = photo('standing'); im.className = 'debout'; im.loading = 'lazy'; im.onerror = () => im.remove()
  s.append(t, mu, el('p', 'boom-p', 'Saison 2013. La première défense depuis les Bears de 1985 à finir en tête aux points, aux yards et aux ballons volés.'), st, videos([[sect.v, 'Le meilleur de la Legion of Boom']]), im, at); return s
}
// ───────── un yard
function yard({ sect }) {
  const s = sec('yard', sect.t), t = el('div', 'terrain'), dit = el('div', 'yard-t'); dit.setAttribute('aria-live', 'polite'); for (let i = 0; i < 6; i++) t.append(el('hr')); t.append(el('b', 'but', 'SEAHAWKS'))
  const X = [[30, 20], [30, 32], [30, 44], [30, 56], [30, 68], [24, 10], [24, 84]], O = [[36, 22], [36, 34], [36, 46], [36, 58], [36, 70], [41, 14], [41, 80], [44, 46]]; X.forEach(([a, b]) => { const x = el('i', 'jx', 'X'); x.style.cssText = `--x:${a};--yy:${b}`; t.append(x) }); O.forEach(([a, b]) => { const x = el('i', 'jo', 'O'); x.style.cssText = `--x:${a};--yy:${b}`; t.append(x) })
  const l24 = el('i', 'lynch', '24'), balle = el('i', 'balle'); t.append(l24, balle)
  const choix = (...c) => { const d = el('div', 'choix'); c.forEach(([x, f]) => { const b = bouton('', x); b.onclick = () => { f(); dit.querySelector('button')?.focus({ preventScroll: true }) }; d.append(b) }); return d }
  const ecrit = (a, b, c) => { dit.replaceChildren(el('h3', '', a), ...b.map(x => el('p', '', x))); if (c) dit.append(c) }
  const vrai = () => { s.dataset.etat = 'passe'; sound.fx('choc', 1.3); ecrit('Interception', ['Malcolm Butler. 28–24 pour New England.', 'On a offert une bague à Brady avec le pire choix de tous les temps.', 'Cette action restera gravée à jamais dans la mémoire des fans des Seahawks.'], choix(['Rejouer', debut])) }
  const reve = () => { s.dataset.etat = 'lynch'; sound.fx('choc', 1); ecrit('Touchdown', ['Dans ma tête, ça se passe toujours comme ça.'], choix(['Ce qui s’est vraiment passé', vrai])) }
  function debut() { s.dataset.etat = ''; ecrit('Un yard', ['Super Bowl XLIX, 1er février 2015. Seattle peut faire le back-to-back. Deuxième essai, à un yard de la ligne.', 'Marshawn Lynch a déjà couru 102 yards. Il est monstrueux.'], choix(['Donner le ballon à Lynch', reve], ['Lancer', vrai])) }
  debut(); s.append(t, dit); return s
}
// ───────── la nouvelle génération
function newgen({ sect, photo, enVue }) {
  const s = sec('newgen', sect.t), h = el('div', 'ng-t'); h.append(el('h3', '', sect.t), el('p', '', 'Quatre drafts, et tout recommence.')); s.append(h)
  sect.drafts.forEach(([an, l]) => { const r = el('div', 'draft'); r.append(el('b', 'ng-an', an)); l.forEach(([n, t, po, c, i, p]) => { const a = el('article', 'recrue' + (i ? '' : ' sans')); a.dataset.t = t; if (i) { const im = photo(i); im.loading = 'lazy'; im.onerror = () => { im.remove(); a.classList.add('sans') }; a.append(im) } a.append(el('b', 'dos', String(n))); const d = el('div', 'bio'); d.append(el('h4', '', t), el('small', '', `${po}, ${c}`)); if (p) d.append(el('p', '', p)); a.append(d); enVue(a, () => a.classList.add('vu'), '0px 0px -15% 0px'); r.append(a) }); s.append(r) }); return s
}
function vert({ sect }) { // les maillots accrochés au plafond
  const s = sec('vert', sect.t), b = el('div', 'bannieres');[['4', 'Thomas'], ['36', 'Smart'], ['0', 'Bradley'], ['7', 'Brown'], ['0', 'Tatum']].forEach(([n, t], i) => { const d = el('div', 'banniere'); d.style.setProperty('--i', i); d.append(el('small', '', t), el('b', '', n)); b.append(d) })
  s.append(b, el('h3', '', sect.t), el('p', '', 'L’autre équipe de ma vie. Celle qui a fini par me perdre.')); return s
}
// ───────── toute l'étagère
function etagere({ sect, va, a: accent }) {
  const s = sec('etagere', sect.nom), V = ['#f1e7d3', '#e3202b', '#141210', accent, '#ffd400', '#1f56c9', '#ff6a14', '#f4b6cf', '#0f8b5f', '#a65cff', '#1ecbe1'], F = ['Anton', 'Dela', 'Alfa', 'Elite', 'Anton'], R = hasard(64)
  s.append(el('h3', 'chapitre', sect.nom)); let c = 0
  sect.rangs.forEach(([nom, l]) => { const d = el('div', 'planche-m'), r = el('div', 'livres'); l.forEach(t => { const g = t[0] === '+', n = t.replace('+', ''), cible = va.existe(n), b = cible ? bouton('livre') : el('span', 'livre'), k = V[c++ % V.length], f = F[R() * 5 | 0], W = [...n].length; b.style.cssText = `--k:${k};--e:${/141|e32|1f5|0f8|a65/.test(k) ? '#f1e7d3' : '#141210'};--h:${(g ? 1 : .78 + R() * .16).toFixed(2)};--w:${(g ? 1.6 : 1 + R() * .3).toFixed(2)};--f:${f};--l:${W};--r:${R() < .12 ? (R() * 5 + 2).toFixed(1) : 0}deg`; b.append(el('b', '', n)); if (cible) { b.append(el('i')); b.onclick = () => va(n); b.title = 'Ouvrir' } r.append(b) }); d.append(r, el('p', 'etiquette', nom)); s.append(d) }); return s
}
// ───────── la foule : des points qui s'organisent
function echelle({ sect, page }) {
  const s = sec('echelle'), cv = el('canvas'), g = cv.getContext('2d'), m = el('div', 'e-mots'), N = innerWidth < 760 ? 180 : 420, R = hasard(77), P = Array.from({ length: N }, () => [R(), R(), 0, 0, R(), R() * 6.28, R() * 6.28]); let k = 0, W = 1, H = 1, px = null, auto = true
  const B = sect.mots.map((x, i) => { const b = bouton('', x); b.onpointerenter = b.onfocus = b.onclick = () => { k = i; auto = false; maj() }; m.append(b); return b }), maj = () => B.forEach((b, i) => b.toggleAttribute('data-ici', i === k)); maj(); s.append(cv, m)
  const taille = () => { const d = Math.min(devicePixelRatio || 1, 2); W = s.clientWidth; H = s.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0) }
  s.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); px = [e.clientX - b.left, e.clientY - b.top] }); s.addEventListener('pointerleave', () => px = null)
  let t0 = 0, sz = 0, chg = 0
  const im = t => { if (!s.isConnected) return; requestAnimationFrame(im); if (page.scrollTop + innerHeight < s.offsetTop || page.scrollTop > s.offsetTop + H) return; if (t - t0 < 30) return; t0 = t; if (sz !== s.clientWidth) { sz = s.clientWidth; taille() } if (auto && !calme && t - chg > 3200) { if (chg) { k = (k + 1) % 5; maj() } chg = t }
    g.clearRect(0, 0, W, H); const T = t / 1000, c = Math.min(W, H)
    P.forEach((p, i) => { let x, y; const a = i * 2.39996, r = Math.sqrt(i / N)
      if (k === 0) { x = W * (.5 + .48 * Math.sin(p[5] + T * .23 * (p[4] + .4))); y = H * (.5 + .47 * Math.cos(p[6] + T * .31 * (p[1] + .3))) } // chacun sa vie
      else if (k === 2) { const q = T * .5 - r * 1.6; x = W * (.5 + .36 * Math.sin(q)) + Math.cos(a) * c * .13 * r; y = H * (.5 + .26 * Math.sin(q * 2)) + Math.sin(a) * c * .13 * r } // la nuée
      else if (k === 1) { const n = i % 5, u = n / 5 * 6.28 + .5; x = W / 2 + Math.cos(u) * W * .32 + Math.cos(a) * c * (.05 + .07 * (i % 2)); y = H / 2 + Math.sin(u) * H * .30 + Math.sin(a) * c * (.05 + .07 * (i % 2)) } // des cercles, personne au milieu
      else if (k === 3) { const v = i % 2 ? 1 : -1, l = (i % 8); x = (((p[4] * W + v * T * 46) % W) + W) % W; y = H * (.16 + l * .095) + Math.sin(p[4] * 30 + T) * 5; if (Math.abs(x - p[2]) > W * .5) p[2] = x } // des files qui se croisent
      else { const col = i % 30, li = i / 30 | 0; x = W * (.06 + col * .0305); y = H * (.14 + li * .78 / Math.ceil(N / 30)); if (i === (N / 2 | 0) + 15) y -= Math.abs(Math.sin(T * 2)) * 26 } // une tête parmi les autres
      if (!p[2]) { p[2] = x; p[3] = y } p[2] += (x - p[2]) * (calme ? 1 : .07); p[3] += (y - p[3]) * (calme ? 1 : .07); let X = p[2], Y = p[3]; if (px) { const dx = X - px[0], dy = Y - px[1], h = Math.hypot(dx, dy); if (h < 120 && h) { X += dx / h * (120 - h) * .8; Y += dy / h * (120 - h) * .8 } }
      const seul = k === 4 && i === (N / 2 | 0) + 15; g.fillStyle = seul ? '#ff3b2a' : '#141210'; g.beginPath(); g.ellipse(X, Y, seul ? 11 : 5 + (i % 3), seul ? 11 : 5 + (i % 2), 0, 0, 7); g.fill() }) }
  requestAnimationFrame(im); return s
}
export default { carte: c => voyage({ ...c, nom: c.sect.nom }), rayon, cours, kitano, pellicule, primates, visages, annees, fame, photographes, chable, argentique, blocs, colle, biblio, bac, cases, salles, seances, planche, projection, baladeur: c => { const d = document.createDocumentFragment(); d.append(el('h3', 'chapitre', c.sect.nom), baladeur(c)); return d }, boom, yard, newgen, vert, etagere, echelle }
