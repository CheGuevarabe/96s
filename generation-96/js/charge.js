// L'entrée : une pile de feuilles. On déchire, le nombre monte jusqu'à 96, la dernière feuille finit en boule.
import { lettre, mot, hasard, el, base, calme } from './colle.js'
import PLANCHES from './lettres.js'
const TEINTES = ['#ff2e8a', '#12c2e9', '#ff6a14', '#a65cff', '#16e08a', '#c2ff00', '#2f5dff', '#efe6d3']
const attend = ms => new Promise(r => setTimeout(r, ms)), R = hasard(9696)
const image = n => new Promise(ok => { const i = new Image(); i.onload = i.onerror = () => ok(); i.src = `${base}papier/${n}.webp` })

export function chargement(boite, sound) {
  let reel = 0, cible = [50, 45], tour = 0
  const pile = boite.querySelector('.pile'), num = boite.querySelector('b'), porte = boite.querySelector('.porte'), chiffres = Promise.race([Promise.all(['n0', 'n1', 'n2'].map(image)), attend(6000)])
  const feuilles = TEINTES.map((c, i) => { const f = el('div', 'feuille'); f.style.setProperty('--c', c); f.append(el('div', 'plein')); f.style.zIndex = 20 - i; pile.append(f); return f })
  const titre = () => { const W = innerWidth, port = W < innerHeight * .92; porte.querySelector('h1').replaceChildren(mot('generation', W * (port ? .90 : .74), innerHeight * (port ? .44 : .50), port ? [5, 5, 4] : [10, 4], { centre: true }).boite) }
  titre(); addEventListener('resize', titre)

  function dechirer(f, k) {
    if (calme) return f.remove()
    // une ligne de rupture en travers de la feuille
    const n = 46, x0 = 26 + R() * 48, x1 = 26 + R() * 48, L = []; let v = 0
    for (let i = 0; i <= n; i++) { v = v * .8 + (R() - .5) * 2.6; L.push([x0 + (x1 - x0) * i / n + v, -4 + 108 * i / n]) }
    const forme = (g, d) => { const l = L.map(([x, y]) => `${(x + (g ? -d : d) * (.5 + R())).toFixed(2)}% ${y.toFixed(1)}%`); return `polygon(${g ? '-5% -5%,' : '105% -5%,'}${l.join(',')},${g ? '-5% 105%' : '105% 105%'})` }
    f.replaceChildren(...[1, 0].map(g => {
      const m = el('div', 'moitie'), p = el('div', 'plein'); m.style.clipPath = forme(g, 0); p.style.clipPath = forme(g, 1.1); m.append(p)
      const s = g ? -1 : 1, h = k % 2 ? 1 : -1
      m.animate([{ transform: 'none' }, { transform: `translate(${s * 5}%,${h * s * 2}%) rotate(${s * 2.5}deg)`, offset: .3 }, { transform: `translate(${s * 105}%,${40 + 30 * R()}%) rotate(${s * (16 + 20 * R())}deg)` }], { duration: 760, easing: 'steps(13)', fill: 'forwards' }); return m }))
    setTimeout(() => f.remove(), 780)
  }
  async function boule(f) {
    num.classList.add('fini'); if (calme) { boite.classList.add('parti'); await attend(60); return }
    const n = 40, W = innerWidth, H = innerHeight, bord = i => { const a = i / n * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), k = .5 / Math.max(Math.abs(c), Math.abs(s)); return [50 + c * k * 100, 50 + s * k * 100, a] }
    const pli = Array.from({ length: n }, () => .90 + R() * .2), forme = t => `polygon(${Array.from({ length: n }, (_, i) => { const [x, y, a] = bord(i), q = pli[i] * (1 + (R() - .5) * .14), r = Math.min(W, H) * .17 * q, bx = 50 + Math.cos(a) * r / W * 100, by = 50 + Math.sin(a) * r / H * 100, u = Math.min(1, t * (.93 + R() * .16)); return `${(x + (bx - x) * u).toFixed(1)}% ${(y + (by - y) * u).toFixed(1)}%` }).join(',')})`
    const p = f.firstChild, ombre = el('div', 'volume'); p.append(ombre); f.style.background = 'none'
    for (let i = 0; i <= 11; i++) { const t = i / 11; p.style.clipPath = forme(t * t * (3 - 2 * t)); p.style.backgroundSize = `auto, ${1024 - 760 * t}px`; p.style.transform = `rotate(${(R() - .5) * 9 * t}deg)`; ombre.style.opacity = t; await attend(68) }
    const vol = f.animate([{ transform: 'none' }, { transform: `translate(${(cible[0] - 50) * .35}vw,-16vh) rotate(150deg) scale(.86)`, offset: .4 }, { transform: `translate(${cible[0] - 50}vw,${cible[1] - 50}vh) rotate(420deg) scale(0)` }], { duration: 820, easing: 'steps(15)', fill: 'forwards' })
    boite.classList.add('parti'); await vol.finished.catch(() => {})
  }
  const montre = v => {
    const nom = ['n0', 'n1', 'n2'][tour++ % 3], H = Math.min(innerWidth * .40, innerHeight * .62), k = H / PLANCHES[nom].h
    num.replaceChildren(...String(v).padStart(2, '0').split('').map(c => { const e = lettre(nom, +c, k); e.style.transform = `rotate(${(R() - .5) * 13}deg) translateY(${(R() - .5) * 7}%)`; return e }))
  }
  const fini = (async () => {
    const son = await new Promise(ok => { porte.querySelectorAll('button').forEach(b => b.onclick = () => { if (b.dataset.son) sound.entree(); ok(!!b.dataset.son) }) })
    porte.classList.add('ouverte'); removeEventListener('resize', titre); await chiffres; porte.remove()
    let v = 0, k = 0; montre(0); sound.papier('froisse')
    while (v < 96) {
      const x = v / 96; await attend(150 - 72 * Math.sin(x * Math.PI) + R() * 46)
      const max = Math.floor(reel * 96); if (v >= max) continue // la vraie préparation donne le rythme
      v = Math.min(max, 96, v + 1 + (R() * 4 | 0)); montre(v)
      if (v >= (k + 1) * 12 && k < 7) { dechirer(feuilles[k++], k); sound.papier('dechire', .95) } else sound.papier('froisse', .35 + .5 * x)
    }
    while (k < 7) feuilles[k++].remove()
    await attend(420); sound.papier('boule', 1); await boule(feuilles[7]); setTimeout(() => boite.remove(), 60); return son
  })()
  return { avance: p => reel = Math.max(reel, p), vise: (x, y) => cible = [x, y], fini }
}
