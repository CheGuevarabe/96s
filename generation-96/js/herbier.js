// L'herbier graphique, 2015-2027 : les visages, les années, le Hall of Fame, les photographes, l'argentique.
// Et la visionneuse : n'importe quelle image du site peut s'ouvrir en grand, avec ses voisines.
import { el, mot, hasard, base, calme } from './colle.js'
import { sound } from './audio.js'
import IMAGES, { PAQUETS } from './images.js'
const bouton = (c, t) => { const b = el('button', c, t); b.type = 'button'; return b }
const sec = (c, titre) => { const s = el('section', c); if (titre) s.dataset.t = titre; return s }

// Là où le nombre de fichiers est compté, les images voyagent par paquets, ouverts quand on s'en approche
const ouvre = i => { const n = i._nom; if (!n) return; i._nom = null; guet.unobserve(i); import(`../paquets/${PAQUETS[n]}.js`).then(m => i.src = m.default[n]).catch(() => i.onerror?.()) }
const guet = PAQUETS && new IntersectionObserver(l => l.forEach(e => e.isIntersecting && ouvre(e.target)), { rootMargin: '900px 1200px' })
// Une image posée telle quelle : sa taille est connue d'avance, elle disparaît si elle manque
export function image(n, alt = '') {
  const [dos, w, h] = IMAGES[n] || ['herbier', 4, 3], i = el('img'); i.width = w; i.height = h; i.alt = alt; i.loading = 'lazy'; i.decoding = 'async'; i.draggable = false; 
  if (PAQUETS) { i._nom = n; i.removeAttribute('loading'); guet.observe(i) } else i.src = `${base}${dos}/${n}.webp`
  i.onerror = () => (i.closest('[data-img]') || i).remove(); return i
}
export const ratio = n => { const [, w, h] = IMAGES[n] || [0, 4, 3]; return w / h }
export const teinte = n => (IMAGES[n] || [])[3] || '#888'

// ───────── la visionneuse
let v = null
function monte() {
  const d = el('dialog', 'vision'), f = el('figure'), c = el('figcaption'), x = bouton('v-x', 'Fermer'), g = bouton('v-g', '←'), r = bouton('v-d', '→'); g.setAttribute('aria-label', 'Image précédente'); r.setAttribute('aria-label', 'Image suivante')
  f.append(c); d.append(f, x, g, r); document.body.append(d); v = { d, f, c, l: [], k: 0 }
  const pas = s => { v.k = (v.k + s + v.l.length) % v.l.length; pose(s) }; g.onclick = () => pas(-1); r.onclick = () => pas(1); x.onclick = () => d.close()
  d.addEventListener('click', e => { if (e.target === d || e.target === f) d.close() })
  d.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); e.stopPropagation(); pas(s) } })
  let x0 = null; d.addEventListener('pointerdown', e => x0 = e.clientX); d.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 60 && v.l.length > 1) pas(e.clientX < x0 ? 1 : -1); x0 = null })
}
function pose(s = 1) {
  const [n, t, p] = v.l[v.k], im = image(n, t); im.loading = 'eager'; im.onerror = null; v.f.querySelector('img')?.remove(); v.f.prepend(im); v.f.style.setProperty('--r', ratio(n)); v.d.style.setProperty('--t', teinte(n))
  v.c.replaceChildren(el('strong', '', t || ''), el('span', '', p || ''), el('em', '', v.l.length > 1 ? `${v.k + 1} / ${v.l.length}` : '')); if (!calme) { v.f.style.setProperty('--s', s); v.f.classList.remove('glisse'); v.f.offsetWidth; v.f.classList.add('glisse') } sound.papier('pose', .5)
}
export function regardeImage(liste, k = 0) { if (!v) monte(); v.l = liste; v.k = k; v.d.classList.toggle('seule', liste.length < 2); pose(); if (!v.d.open) v.d.showModal() } // liste : [[nom, titre, précision]]
// un bouton image qui ouvre la visionneuse sur sa liste (relue au clic, pour suivre les filtres)
export function vignette(n, liste, k, classe = '') { const b = bouton('vue ' + classe); b.dataset.img = n; b.style.setProperty('--r', ratio(n)); b.append(image(n, liste[k][1] + (liste[k][2] ? ', ' + liste[k][2] : ''))); b.onclick = () => regardeImage(liste, k); return b }

// ───────── les visages
const VISAGES = [
  ['kitano-face', 'Takeshi Kitano', 'Il filme, il joue, il peint', 'rivage', 'Kitano', '#12c2e9'],
  ['depardon-mamiya', 'Raymond Depardon', 'Photographe et cinéaste', 'foule', 'Raymond Depardon', '#ff3b2a'],
  ['turrell', 'James Turrell', 'La lumière comme matière', 'lumiere', 'James Turrell', '#ff2e8a'],
  ['canonne', 'Monsieur Canonne', 'Mon professeur de cinéma, en 2015', 'rivage', 'Le cours', '#f1e7d3'],
  ['chable', 'Monsieur Chable', 'Mon professeur de photographie, en 2017-2018', 'herbier', 'Monsieur Chable', '#c2ff00'],
  ['brac', 'Guillaume Brac', 'À l’abordage, L’Île au trésor', 'rembobine', 'Guillaume Brac', '#ff6a14'],
  ['wangbing', 'Wang Bing', 'Le documentaire au long cours', 'rivage', 'Wang Bing', '#16e08a']]
export function visages({ sect, photo, aller, enVue }) {
  const s = sec('visages', sect.nom), r = el('div', 'rangee'); s.append(el('h3', 'chapitre', sect.nom), r)
  VISAGES.forEach(([i, t, p, ou, ancre, c], k) => { const b = bouton('visage'); b.style.cssText = `--c:${c};--k:${k}`; const im = photo(i); im.alt = ''; im.loading = 'lazy'; im.onerror = () => im.remove(); const e = el('span', 'nom-v'); e.append(el('strong', '', t), el('small', '', p)); b.append(el('i', 'halo'), im, e); b.onclick = () => { sound.fx('clac', .7); aller(ou, ancre) }; r.append(b) })
  enVue(r, () => r.classList.add('vu'), '0px 0px -20% 0px'); return s
}

// ───────── année par année. [image, artiste, discipline]
const P = 'Peinture', S = 'Sculpture et installation', R = 'Rue', D = 'Dessin et BD', G = 'Graphisme et lettres', F = 'Photographie'
const ANNEES = [
  ['2015-2016', [['h1528', 'Françoise Nielly', P], ['h150', 'Alexis Diaz', R], ['h1521', 'Etam Cru', R], ['h1514', 'David Shrigley', D], ['h1560', 'Liu Bolin', F], ['h1542', 'Jenny Saville', P], ['h153', 'Banksy', R], ['h1520', 'Ernest Pignon-Ernest', R], ['h1532', 'Georges Rousse', S], ['h1537', 'Herakut', R], ['h1594', 'Ralph Steadman', D], ['h1562', 'Michaël Borremans', P], ['h1515', 'David Walker', R], ['h154', 'Ben Tour', D], ['h1540', 'Jason Thielke', D], ['h158', 'Bena', P], ['h1545', 'Joe Iurato', R], ['h1526', 'Florian Nicolle', D], ['h1596', 'Thomas Donaldson', P], ['h1553', 'L7m', R], ['h1569', 'Mike Giant', G], ['h1574', 'Nick Walker', R], ['h1583', 'Sahir Khan', P], ['h1577', 'Niels Shoe Meulman', G], ['h1531', 'Futura 2000', R]]],
  ['2017-2018', [['h1783', 'Mwanel Pierre-Louis', P], ['h1795', 'Pokras Lampas', G], ['h1758', 'Fab Ciraolo', D], ['h17126', 'Zeng Fanzhi', P], ['h1779', 'Sofia Bonati', D], ['h17127', 'Zhang Huan', F], ['h1761', 'Hung Liu', P], ['h1775', 'Manu Larcenet', D], ['h1798', 'Retna', G], ['h1777', 'Maggi Hambling', P], ['h17103', 'Stavros Damos', D], ['h17106', 'Takashi Murakami', P], ['h1789', 'Tomasz Mro', D], ['h1754', 'Eloy Morales', P], ['h17113', 'Joseph Loughborough', D], ['h1735', 'eL Seed', G], ['h1746', 'Cian McLoughlin', P], ['h1788', 'Pat Perry', D], ['h1762', 'Idris Khan', F]]],
  ['2019-2020', [['h190', 'Beatriz Milhazes', P], ['h193', 'Drenge, Undertow', F], ['h1914', 'Sonny Kay', G], ['h194', 'Bonobo, fabric presents', G], ['h195', 'Hélio Oiticica', S]]],
  ['2020-2021', [['art24', 'Bang Sangho', D], ['art22', 'Anthony McCall', S], ['art4', 'Ai Xuan', P], ['art1', 'Ai Weiwei', S], ['art45', 'Petra Leary', F], ['art38', 'Mark Tansey', P], ['art17', 'Ann Veronica Janssens', S], ['art42', 'Masaaki Nakayama', D], ['art13', 'Andreas Gursky', F], ['art48', 'Tekla McInerney', P], ['art19', 'Anselm Kiefer', P], ['art34', 'Hiroshi Sugimoto', F]]],
  ['2021-2022', [['h2156', 'Olafur Eliasson', S], ['h2122', 'Junji Ito', D], ['h2193', 'Yayoi Kusama', S], ['h2169', 'Ron Mueck', S], ['h2112', 'Franz Xaver Messerschmidt', S], ['h2141', 'Maya Hayuk', R], ['h2175', 'Tetsuya Ishida', P], ['h211', 'Anish Kapoor', S], ['h2131', 'Kumi Yamashita', S], ['h219', 'Damien Hirst', S], ['h2126', 'Kendell Geers', S], ['h2138', 'Marlene Dumas', P], ['h2172', 'Rudolf Stingel', S], ['h215', 'Charles Burns', D], ['h2121', 'John Edmark', S], ['h2134', 'Liu Wei', P], ['h2165', 'Robert Longo', D], ['h2153', 'Nainoa Rosehill', P], ['h2189', 'Xooang Choi', S], ['h2179', 'Wallace Chan', S], ['h2182', 'Whoisnemos', R], ['h2149', 'Molg H', D], ['h2195', 'Yukinori Yanagi', S], ['h2187', 'Wolfgang Tillmans', F], ['h2164', 'Richard Prince', F]]]]
const ENCRES = { [P]: '#e3202b', [S]: '#1f56c9', [R]: '#ff6a14', [D]: '#141210', [G]: '#7a2fb5', [F]: '#0f8b5f' }
export function annees({ sect }) {
  const s = sec('annees'), h = el('h3', 'chapitre', sect.nom), barre = el('div', 'tri'), tout = [], choix = ['Tout', ...Object.keys(ENCRES)], A = hasard(2015); barre.setAttribute('role', 'group'); barre.setAttribute('aria-label', 'Trier par discipline'); s.append(h, barre)
  const blocs = ANNEES.map(([an, l], j) => {
    const b = el('section', 'an'), g = el('div', 'gerbe'); b.dataset.t = an; b.style.setProperty('--j', j); const t = el('h4'); t.append(...an.split('-').map((x, i) => el('span', i ? 'fin' : '', x))); b.append(t, g)
    l.forEach(([n, qui, d], i) => { const f = el('figure', 'brin'); f.dataset.img = n; f.dataset.d = d; f.style.cssText = `--r:${((A() - .5) * 5).toFixed(2)}deg;--x:${(A() * 60 + 12).toFixed(0)}%;--e:${ENCRES[d]};--b:${((A() - .5) * 24).toFixed(0)}deg`; const c = el('figcaption', '', qui); c.append(el('small', '', d)); const o = { n, qui, d, an, f }; tout.push(o)
      const v = bouton('vue'); v.style.setProperty('--r', ratio(n)); v.append(image(n, `${qui}, ${d.toLowerCase()}`)); v.onclick = () => { const L = tout.filter(x => !x.f.hidden && x.f.isConnected); regardeImage(L.map(x => [x.n, x.qui, `${x.d}, ${x.an}`]), L.indexOf(o)) }; f.append(el('i', 'scotch'), v, c); g.append(f) })
    s.append(b); return b })
  const B = choix.map((c, i) => { const b = bouton('', c); b.style.setProperty('--e', ENCRES[c] || '#141210'); b.setAttribute('aria-pressed', !i); b.append(el('small', '', String(i ? tout.filter(x => x.d === c).length : tout.length))); b.onclick = () => { B.forEach(x => x.setAttribute('aria-pressed', x === b)); tout.forEach(x => x.f.hidden = i > 0 && x.d !== c); blocs.forEach(x => x.hidden = !x.querySelector('.brin:not([hidden])')); sound.papier('froisse', .7) }; barre.append(b); return b })
  return s
}

// ───────── le Hall of Fame
const FAME = [
  ['James Turrell', 'Arizona, Aarhus, Lech, Las Vegas… La lumière comme matière première.', '#ff2e8a', ['fame28', 'fame8', 'fame24', 'fame36'], ['lumiere', 'James Turrell', 'Entrer dans Lumière']],
  ['Yue Minjun', 'Toujours le même visage, le sien, et toujours le même rire.', '#f6a7b8', ['fame72', 'fame66']],
  ['Zeng Fanzhi', 'Les masques, les mains trop grandes, la chair à vif.', '#9a1f1b', ['fame78', 'fame80', 'fame79']],
  ['Marc-Antoine Mathieu', 'Un zoom qui ne s’arrête jamais. Trois secondes, le temps d’un livre.', '#f1e7d3', ['fame50', 'fame46', 'fame44']],
  ['Paula Scher', 'La typo qui crie. Le Public Theater de New York, collé sur tous les murs.', '#ffd400', ['fame58', 'vrac57', 'fame59']],
  ['Dave Decat', 'Des bars, des tatouages, du rose et du violet.', '#7a2fb5', ['fame0', 'fame2']],
  ['Liu Di', 'Des corps trop grands, posés au milieu de la ville.', '#8fb7c9', ['fame42', 'fame41']]]
export function fame({ sect, aller, enVue }) {
  const s = sec('fame', sect.nom); s.append(el('h3', 'chapitre', sect.nom))
  FAME.forEach(([t, p, c, l, lien], k) => { const a = el('article', 'gloire g' + k % 3), L = l.map(n => [n, t, 'Hall of Fame']), m = el('div', 'murs'); a.dataset.t = 'Hall of Fame, ' + t; a.style.cssText = `--c:${c};--e:${/9a1|7a2/.test(c) ? '#f1e7d3' : '#141210'};--l:${Math.max(...t.split(/[ -]/).map(x => x.length))}`; l.forEach((n, i) => m.append(vignette(n, L, i, 'm' + i))); const d = el('div', 'plaque'); d.append(el('b', '', String(k + 1)), el('h4', '', t), el('p', '', p)); if (lien) { const b = bouton('lien', lien[2]); b.onclick = () => aller(lien[0], lien[1]); d.append(b) } a.append(m, d); enVue(a, () => a.classList.add('vu'), '0px 0px -20% 0px'); s.append(a) }); return s
}

// ───────── les photographes : une bande de négatifs chacun
const PHOTOGRAPHES = [['Alex Webb', [0, 1, 4, 5]], ['Bruce Gilden', [25, 34, 37]], ['Steve McCurry', [174, 175, 181]], ['William Klein', [216, 222, 217, 220]], ['Pieter Hugo', [145, 134, 147]], ['Jeff Mermelstein', [72, 70, 79]], ['Raymond Depardon', [160, 151, 153, 162]], ['Lee Jeffries', [97, 98, 100]], ['Denis Dailleux', [49, 50, 53]], ['Tavepong Pratoomwong', [202, 205, 203]], ['Diane Arbus', [58, 62]], ['Elliott Erwitt', [64, 66, 63]], ['Lu Guang', [101, 102, 105]], ['Tatsuo Suzuki', [186, 188, 193]], ['Jimmy Nelson', [95, 92, 82]], ['Philip-Lorca diCorcia', [128, 126]], ['Martin U Waltz', [111, 114, 109]], ['Réhahn', [170, 166]], ['Chuck Jines', [45]]]
const bande = ([t, l]) => { const a = el('article', 'negatif'), L = l.map(n => ['ph' + n, t, 'Photographie']), b = el('div', 'film'); a.dataset.t = t; l.forEach((n, i) => { const v = vignette('ph' + n, L, i); v.append(el('i', '', `${i + 1 + l.length} ▸ ${i + 1 + l.length}A`)); b.append(v) }); a.append(el('h4', '', t), b); return a }
export function photographes({ sect }) { const s = sec('photographes', sect.nom), g = el('div', 'contact'); s.append(el('h3', 'chapitre', sect.nom)); PHOTOGRAPHES.forEach(p => g.append(bande(p))); s.append(g); return s }

// ───────── Monsieur Chable
export function chable({ photo, enVue }) {
  const s = sec('chable', 'Monsieur Chable'), im = photo('chable'), t = el('div', 'chable-t'), L = [213, 214, 215, 210].map(n => ['ph' + n, 'Thomas Chable', 'Photographie']); im.className = 'portrait'; im.loading = 'lazy'; im.onerror = () => im.remove()
  t.append(el('small', '', '2017-2018'), el('h3', '', 'Monsieur Chable m’a appris à regarder'), el('p', '', 'Mon professeur de photographie. Il a aiguisé mon œil, et c’est avec lui que j’ai commencé à aimer la photographie pour de bon.'), el('p', 'note', 'Thomas Chable, né à Bruxelles en 1962, photographie depuis des années la Corne de l’Afrique. En 2024, le Musée de la Photographie de Charleroi lui a consacré une rétrospective, Au-dessus des nuages.'))
  const p = el('div', 'tirages'); L.forEach((l, i) => p.append(vignette(l[0], L, i))); s.append(im, t, p); enVue(s, () => s.classList.add('vu'), '0px 0px -30% 0px'); return s
}

// ───────── les diapos sur la table lumineuse
export function argentique({ sect }) {
  const s = sec('argentique', sect.nom), g = el('div', 'table'), A = hasard(35), L = ['arg8', 'arg1', 'arg19', 'arg0', 'coul1', 'arg37', 'arg3', 'arg36', 'arg16', 'coul3', 'arg7', 'arg41', 'arg12', 'arg17', 'coul7', 'arg23', 'arg48', 'arg27', 'coul4', 'arg2', 'arg51', 'arg13'].map(n => [n, n === 'coul1' ? 'Liam Wong' : 'Photographie argentique', n === 'coul1' ? 'Tokyo, la nuit' : '']); L.forEach(l => { if (/^coul[347]/.test(l[0])) l[1] = 'La nuit, en couleur' })
  s.append(el('h3', 'chapitre', sect.nom)); L.forEach(([n], i) => { const v = vignette(n, L, i, 'diapo'); v.style.rotate = ((A() - .5) * 7).toFixed(1) + 'deg'; v.append(el('i', '', String(i + 1).padStart(2, '0'))); g.append(v) }); s.append(g); return s
}

// ───────── des blocs d'images justifiés, avec un nom
const BLOCS = {
  relationnel: [['rel15', 'Gregory Kloehn', 'Des maisons roulantes pour ceux qui dorment dehors'], ['rel17', 'Kenji Nakayama et Christopher Hope', 'Les pancartes de la rue, repeintes'], ['rel14', 'Abeer Seikaly', 'Des abris tissés'], ['rel19', 'Michael Rakowitz', 'Un abri gonflé par l’air d’un immeuble'], ['rel1', 'Carsten Höller', ''], ['rel4', 'Dominique Gonzalez-Foerster', ''], ['rel11', 'Rirkrit Tiravanija', ''], ['rel23', 'Rivane Neuenschwander', ''], ['rel8', 'Pierre Huyghe', '']],
  architectes: [['archi18', 'Zaha Hadid', 'La caserne Vitra'], ['archi0', 'Alejandro Aravena', ''], ['archi11', 'Tadao Ando', 'Fondation Langen'], ['archi7', 'Ieoh Ming Pei', 'La pyramide du Louvre'], ['archi4', 'Harry Seidler', ''], ['archi13', 'Toyo Ito', 'L’opéra de Taichung'], ['archi8', 'Rem Koolhaas', 'Garage, Moscou'], ['archi14', 'Yung Ho Chang', ''], ['archi3', 'Bjarke Ingels', '']]}
export function blocs({ sect }) { const s = sec('blocs ' + sect.quoi, sect.nom), g = el('div', 'justifie'), L = BLOCS[sect.quoi], h = el('h3', 'chapitre', sect.nom); if (sect.note) h.append(el('small', '', sect.note)); s.append(h); L.forEach(([n, t, p], i) => { const v = vignette(n, L, i); const c = el('span'); c.append(el('strong', '', t)); if (p) c.append(el('small', '', p)); v.append(c); g.append(v) }); s.append(g); return s }

// ───────── les affiches collées au mur
export function colle({ sect }) { const s = sec('placarde', sect.nom), g = el('div', 'palissade'), A = hasard(57), L = ['vrac11', 'vrac56', 'vrac55', 'vrac1', 'vrac10', 'vrac24', 'vrac54', 'vrac37', 'vrac43', 'vrac36'].map(n => [n, 'Vu, gardé', 'Affiche']); s.append(el('h3', 'chapitre', sect.nom)); L.forEach(([n], i) => { const v = vignette(n, L, i); v.style.cssText += `;--a:${((A() - .5) * 6).toFixed(1)}deg;--y:${((A() - .5) * 50).toFixed(0)}px`; g.append(v) }); s.append(g); return s }

// ───────── la bibliothèque : de vraies couvertures, de face
const LIVRES = { 0: ['De la liberté des femmes', 'Emma Goldman'], 1: ['Les Pirates des Lumières', 'David Graeber'], 2: ['Saint Luigi', 'Nicolas Framont'], 3: ['La Fausse Monnaie de nos rêves', 'David Graeber'], 4: ['Chronique des Indiens Guayaki', 'Pierre Clastres'], 5: ['Fabriquer un consentement', 'Edward Herman, Noam Chomsky'], 6: ['Le Quai de Wigan', 'George Orwell'], 7: ['La Démocratie aux marges', 'David Graeber'], 8: ['L’Âge de l’empathie', 'Frans de Waal'], 9: ['L’Entraide', 'Pierre Kropotkine'], 10: ['Vivre ma vie', 'Emma Goldman'], 11: ['Propaganda', 'Edward Bernays'], 12: ['Pirates de tous les pays', 'Marcus Rediker'], 13: ['Dans la dèche à Paris et à Londres', 'George Orwell'], 14: ['Ne tirez pas sur l’oiseau moqueur', 'Harper Lee'], 15: ['La Condition ouvrière', 'Simone Weil'], 16: ['L’Œil de l’État', 'James C. Scott'], 17: ['La Fabrique du consommateur', 'Anthony Galluzzo'], 18: ['Le Mythe de l’entrepreneur', 'Anthony Galluzzo'], 19: ['Manuel de management décomplexé', 'Anthony Galluzzo'], 20: ['Homo Domesticus', 'James C. Scott'], 21: ['Le Singe en nous', 'Frans de Waal'], 22: ['À bord du négrier', 'Marcus Rediker'], 23: ['Au commencement était…', 'David Graeber, David Wengrow'], 24: ['Bullshit Jobs', 'David Graeber'], 25: ['Les Révoltés de l’Amistad', 'Marcus Rediker'], 26: ['Propagande, médias et démocratie', 'Noam Chomsky, Robert W. McChesney'], 27: ['Comprendre le pouvoir', 'Noam Chomsky'], 28: ['De la réconciliation chez les primates', 'Frans de Waal'], 29: ['Dette, 5 000 ans d’histoire', 'David Graeber'], 30: ['Différents', 'Frans de Waal'], 31: ['Qui mène le monde ?', 'Noam Chomsky'], 32: ['La prison est-elle obsolète ?', 'Angela Davis'], 33: ['La Société contre l’État', 'Pierre Clastres'], 34: ['Le Peuple d’en bas', 'Jack London'], 35: ['Les Hors-la-loi de l’Atlantique', 'Marcus Rediker'], 36: ['La Dernière Étreinte', 'Frans de Waal'], 37: ['Martin Eden', 'Jack London'], 38: ['La Conquête du pain', 'Pierre Kropotkine'], 39: ['L’Optimisme contre le désespoir', 'Noam Chomsky'], 40: ['Parasites', 'Nicolas Framont'], 41: ['Printemps silencieux', 'Rachel Carson'], 43: ['Sommes-nous trop « bêtes » pour comprendre l’intelligence des animaux ?', 'Frans de Waal'], 44: ['Vous ne détestez pas le lundi', 'Nicolas Framont'], 45: ['Zomia', 'James C. Scott'] }
export function biblio({ sect }) {
  const s = sec('biblio', sect.nom), h = el('h3', 'chapitre', sect.nom), L = sect.rangs.flatMap(r => r[1]).map(n => ['livres' + n, ...LIVRES[n]]); if (sect.note) h.append(el('small', '', sect.note)); s.append(h); let k = 0
  sect.rangs.forEach(([t, l]) => { const d = el('div', 'tablette'), r = el('div', 'dos'); l.forEach(n => { const v = vignette('livres' + n, L, k++, 'bouquin'); v.style.setProperty('--t', teinte('livres' + n)); r.append(v) }); d.append(r, el('p', 'etiquette', t)); s.append(d) }); return s
}

// ───────── le bac à disques
const BAC = [[60, 'Modal Soul', 'Nujabes'], [46, 'Les Étoiles vagabondes : expansion', 'Nekfeu'], [54, 'Flower Boy', 'Tyler, the Creator'], [36, 'Igor', 'Tyler, the Creator'], [7, 'Cherry Bomb', 'Tyler, the Creator'], [8, 'I Am > I Was', '21 Savage'], [3, 'Without Warning', '21 Savage, Offset, Metro Boomin'], [57, 'Jeffery', 'Young Thug'], [44, 'Culture', 'Migos'], [45, 'Quavo Huncho', 'Quavo'], [56, 'Huncho Jack, Jack Huncho', 'Travis Scott, Quavo'], [64, 'Never Been Ordinary', 'French The Kid'], [66, 'Konnichiwa', 'Skepta'], [28, '“Awaken, My Love!”', 'Childish Gambino'], [6, 'Acid Rap', 'Chance the Rapper'], [11, '10 Day', 'Chance the Rapper'], [41, 'Ye', 'Kanye West'], [42, 'Yeezus', 'Kanye West'], [34, 'Music to Be Murdered By', 'Eminem'], [31, 'Scorpion', 'Drake'], [48, 'Anti', 'Rihanna'], [24, 'Good for You', 'Aminé'], [35, 'Hndrxx', 'Future'], [26, 'Période d’essai', 'Kobo'], [65, 'Two Cents', 'Alumni Cloud'], [40, 'Unknown Pleasures', 'Joy Division']]
export function bac({ sect }) {
  const s = sec('bac', sect.nom), c = el('div', 'caisse'), dit = el('p', 'bac-t'), g = bouton('fl', '←'), d = bouton('fl', '→'); dit.setAttribute('aria-live', 'polite'); g.setAttribute('aria-label', 'Pochette précédente'); d.setAttribute('aria-label', 'Pochette suivante'); let k = 4
  const L = BAC.map(([n, t, a]) => ['cover' + n, t, a]), B = L.map((l, i) => { const b = bouton('pochette'); b.append(image(l[0], `${l[1]}, ${l[2]}`)); b.onclick = () => { if (glisse) return; i === k ? regardeImage(L, i) : va(i) }; c.append(b); return b }); let glisse = false
  const va = n => { k = Math.max(0, Math.min(B.length - 1, n)); B.forEach((b, i) => { const q = i - k, a = Math.abs(q); b.style.cssText = `--q:${q};--a:${a};--s:${Math.sign(q)};z-index:${60 - a};visibility:${a > 9 ? 'hidden' : 'visible'}`; b.tabIndex = a ? -1 : 0 }); dit.replaceChildren(el('strong', '', L[k][1]), el('span', '', L[k][2])); sound.fx('tic', .5) }
  g.onclick = () => va(k - 1); d.onclick = () => va(k + 1); let x0 = null, k0 = 0
  c.addEventListener('pointerdown', e => { x0 = e.clientX; k0 = k; glisse = false }); addEventListener('pointerup', () => { x0 = null; setTimeout(() => glisse = false) }); c.addEventListener('pointermove', e => { if (x0 === null) return; const n = k0 - Math.round((e.clientX - x0) / 60); if (Math.abs(e.clientX - x0) > 20) glisse = true; if (n !== k && n >= 0 && n < B.length) va(n) })
  const p = el('div', 'bac-b'); p.append(g, dit, d); s.append(el('h3', 'chapitre', sect.nom), c, p); va(k); return s
}

// ───────── les planches de manga
const CASES = [['Vagabond', ['manga33', 'manga0', 'manga39', 'manga6', 'manga10', 'manga40']], ['Hunter × Hunter', ['manga14', 'manga1', 'manga30', 'manga34', 'manga12', 'manga17']]]
export function cases() {
  const d = document.createDocumentFragment(); CASES.forEach(([t, l], j) => { const s = sec('cases c' + j, t), g = el('div', 'page-m'), L = l.map(n => [n, t, 'Manga']); l.forEach((n, i) => g.append(vignette(n, L, i, 'k' + i))); s.append(el('h3', '', t), g); d.append(s) }); return d
}

// ───────── Turrell : on traverse les salles
const SALLES = [['fame28', 'Akhob', 'Las Vegas, 2013'], ['fame8'], ['fame26'], ['fame24'], ['fame14'], ['fame9'], ['fame19'], ['fame10'], ['fame36', 'Skyspace Lech', 'Oberlech, Autriche'], ['fame12'], ['fame11'], ['fame20'], ['fame15'], ['fame23', 'Bridget’s Bardo', 'Kunstmuseum Wolfsburg, 2009'], ['fame33'], ['fame17'], ['fame18'], ['fame16'], ['fame34', 'Roden Crater', 'Arizona'], ['fame21'], ['fame22'], ['fame37'], ['fame27'], ['fame31'], ['fame32'], ['fame13'], ['fame25'], ['fame40'], ['fame30', 'Stone Sky', 'Napa Valley, 2005'], ['fame38', 'Three Gems', 'de Young Museum, San Francisco, 2005']]
export function salles({ sect, page, defile, photo }) {
  const s = sec('salles', 'James Turrell'), sc = el('div', 'salles-s'), L = SALLES.map(([n, t, p]) => [n, t || 'James Turrell', p || '']), t = el('div', 'salles-t'), F = L.map((l, i) => { const v = vignette(l[0], L, i, 'salle-t'); v.style.setProperty('--t', teinte(l[0])); if (i < 2) v.firstChild.loading = 'eager'; return v }); let k = -2
  const tete = el('div', 'salles-h'), im = photo('turrell'); im.onerror = () => im.remove(); tete.append(im, el('h3', '', sect.nom)); s.style.setProperty('--n', L.length); sc.append(...F, tete, t); s.append(sc)
  if (calme) { s.classList.add('pose'); return s }
  defile(() => { const q = (page.scrollTop - s.offsetTop) / (s.offsetHeight - sc.offsetHeight) * (L.length + 1) - 1, n = Math.max(-1, Math.min(L.length - 1, Math.floor(q))); sc.style.setProperty('--q', (q - n).toFixed(3)); if (n === k) return; k = n; F.forEach((f, i) => { f.classList.toggle('la', i === n); f.tabIndex = i === n ? 0 : -1 }); sc.classList.toggle('debut', n < 0); sc.style.setProperty('--t', n < 0 ? '#0b0a0a' : teinte(L[n][0])); t.replaceChildren(...n < 0 ? [] : [el('strong', '', L[n][1]), el('span', '', L[n][2]), el('em', '', `${n + 1} / ${L.length}`)]) })
  return s
}
