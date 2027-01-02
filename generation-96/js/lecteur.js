// La télé (vidéos) et le baladeur (les mp3). Un seul des deux joue à la fois.
import { el, base } from './colle.js'
import { PERIODES } from './pages.js'
import { sound } from './audio.js'
const MP3 = base + '../media/' // les pistes et leurs pochettes
const page = document.querySelector('#page')
export const yt = id => 'https://www.youtube.com/watch?v=' + [].concat(id)[0]
const bouton = (c, t, label) => { const b = el('button', c, t); b.type = 'button'; if (label) b.setAttribute('aria-label', label); return b }

// ───────── un écran YouTube : rien ne se charge avant le clic
// id : un identifiant, ou plusieurs. Si YouTube refuse la première vidéo (retirée, interdite ailleurs que chez lui), on passe à la suivante, puis au lien.
export function ecran(id, titre, auto = true) {
  const ids = [].concat(id), d = el('div', 'tube'), f = el('iframe'), HOTE = 'https://www.youtube-nocookie.com'; let k = 0, pouls = 0, repondu = false
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = titre
  const fini = () => { clearInterval(pouls); removeEventListener('message', entend); document.removeEventListener('securitypolicyviolation', non) }
  const panne = () => { fini(); const a = el('a', 'panne'); a.href = yt(ids[0]); a.target = '_blank'; a.rel = 'noopener'; a.append(el('strong', '', 'Regarder sur YouTube'), el('span', '', titre)); d.replaceChildren(a); sound.baisse(false) }
  const non = e => { if (/youtube/.test(e.blockedURI)) panne() }
  const entend = e => { if (!f.isConnected && repondu) return fini(); if (e.source !== f.contentWindow || e.origin !== HOTE) return; repondu = true; clearInterval(pouls); let m = e.data; try { if (typeof m === 'string') m = JSON.parse(m) } catch { return } if (m?.event === 'onError') ++k < ids.length ? pose() : panne() }
  const dis = (...m) => m.forEach(x => f.contentWindow?.postMessage(JSON.stringify({ id: 'tube', channel: 'widget', ...x }), HOTE))
  const pose = () => { repondu = false; clearInterval(pouls); let n = 0; f.src = `${HOTE}/embed/${ids[k]}?rel=0&playsinline=1&enablejsapi=1${auto ? '&autoplay=1' : ''}`; f.onload = () => { pouls = setInterval(() => { if (++n > 24) return clearInterval(pouls); dis({ event: 'listening' }, { event: 'command', func: 'addEventListener', args: ['onError'] }) }, 250) } }
  document.addEventListener('securitypolicyviolation', non); addEventListener('message', entend); pose(); d.append(f); return d
}
let tele = null
export function eteins() { if (!tele) return; tele.remove(); tele = null; sound.baisse(!audio.paused) }
export function regarde(id, titre) { // petite télé posée en bas de l'écran
  eteins(); stop(); sound.baisse(true); sound.fx('clac')
  tele = el('div', 'tele'); tele.setAttribute('role', 'region'); tele.setAttribute('aria-label', titre)
  const h = el('div', 'tele-h'), a = el('a', '', 'Ouvrir sur YouTube'), x = bouton('', 'Éteindre'); a.href = yt(id); a.target = '_blank'; a.rel = 'noopener'; x.onclick = eteins
  h.append(el('strong', '', titre), a, x); tele.append(ecran(id, titre), h); page.append(tele); x.focus({ preventScroll: true })
}
export function videos(l) { const d = el('div', 'bobines'); l.forEach(([id, t]) => { const b = bouton('voir'); b.append(el('i'), el('span', '', t)); b.onclick = () => regarde(id, t); d.append(b) }); return d }

// ───────── les pistes
const audio = new Audio(); audio.preload = 'none'
let file = [], rang = -1, suivis = new Set()
const dis = () => suivis.forEach(f => f())
export const courant = () => file[rang]
export const joue = () => !audio.paused
export function stop() { audio.pause() }
export function lance(liste, i) { // liste de [numéro, titre, artiste]
  const n = liste[i]; if (!n) return
  if (typeof n[0] !== 'number') return regarde(n[0], `${n[2]}, ${n[1]}`)
  if (file[rang] === n) return audio.paused ? audio.play().catch(() => { }) : audio.pause()
  eteins(); file = liste; rang = i; audio.src = MP3 + 't' + n[0] + '.mp3'; sound.fx('clac'); audio.play().catch(() => { }); dis()
}
export function saute(d) { let i = rang; do i += d; while (file[i] && typeof file[i][0] !== 'number'); if (file[i]) lance(file, i); else if (d > 0) audio.pause() }
for (const e of ['play', 'pause', 'timeupdate', 'loadedmetadata', 'error']) audio.addEventListener(e, () => { if (e === 'play') sound.baisse(true); if (e === 'pause') sound.baisse(!!tele); dis() })
audio.addEventListener('ended', () => saute(1))
export function pistes(l) { // petite liste de morceaux à poser n'importe où
  const o = el('ol', 'ecoute')
  const B = l.map((n, i) => { const li = el('li'), b = bouton('son'); b.append(el('i'), el('strong', '', n[1]), el('small', '', n[2] || '')); if (typeof n[0] !== 'number') b.classList.add('tube-l'); b.onclick = () => lance(l, i); li.append(b); o.append(li); return b })
  const maj = () => { if (!o.isConnected && maj.pose) return suivis.delete(maj); B.forEach((b, i) => { const c = courant() === l[i]; b.toggleAttribute('data-ici', c); b.setAttribute('aria-pressed', c && joue()); if (c) b.style.setProperty('--t', (audio.currentTime / (audio.duration || 1)).toFixed(4)) }) }
  suivis.add(maj); setTimeout(() => { maj.pose = true; maj() }); return o
}

// ───────── le Walkman, puis le baladeur mp3
const temps = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`
export function baladeur({ enVue, photo }) {
  const s = el('section', 'baladeur'), cote = el('div', 'poche'), ap = el('div', 'appareil walkman'), defil = el('div', 'periodes')
  // Le Walkman : une vraie photo, la cassette dépasse, les bobines tournent derrière le hublot
  const wk = el('div', 'wk'), ph = photo('walkman'); ph.onerror = () => wk.classList.add('sans'); ph.alt = ''
  wk.innerHTML = '<div class="k7"><div class="k7-et"><b>A</b><p><span></span><small></small></p></div><div class="k7-f"><i class="bob"></i><u></u><i class="bob"></i></div></div><div class="hublot"><i class="bob"></i><i class="bob"></i></div>'; wk.insertBefore(ph, wk.lastChild)
  // Le baladeur mp3 : aluminium brossé, écran, molette
  const mp = el('div', 'mp'); mp.innerHTML = '<svg class="ecouteurs" viewBox="0 0 400 260" aria-hidden="true"><path d="M206 260c-4-60 40-76 34-130S150 70 96 96 40 196 74 206M240 150c20-60 70-90 96-52s-4 88-14 104" fill="none" stroke="#fdfdfd" stroke-width="7" stroke-linecap="round"/><path d="M206 260c-4-60 40-76 34-130S150 70 96 96" fill="none" stroke="#0002" stroke-width="2" transform="translate(4 3)"/><g fill="#fff" stroke="#c9ccd1" stroke-width="2"><path d="M60 188c14-12 38-4 36 16-1 14-14 20-22 18l-2 34c-1 8-14 8-14 0v-38c-8-8-8-22 2-30z"/><path d="M340 186c-14-12-38-4-36 16 1 14 14 20 22 18l2 30c1 8 14 8 14 0v-34c8-8 8-22-2-30z"/></g></svg><div class="coque"><div class="lcd"><div class="bandeau"><span></span><b></b></div><div class="ecr"><img alt="" hidden><div><p class="l1"></p><p class="l2"></p></div></div><div class="l3"><i></i></div><p class="l4"><span></span><span></span></p></div><div class="molette"></div></div>'
  const bt = el('div', 'touches'), av = bouton('', '', 'Piste précédente'), pl = bouton('jouer', '', 'Lecture'), ap2 = bouton('', '', 'Piste suivante'); av.append(el('i', 'ic av')); pl.append(el('i', 'ic pl')); ap2.append(el('i', 'ic ap')); bt.append(av, pl, ap2)
  ap.append(wk, mp, bt); cote.append(ap); const dit = el('p', 'consigne'); dit.setAttribute('aria-live', 'polite'); cote.append(dit)
  let P = PERIODES[0]
  const montre = q => { if (P === q) return; P = q; maj() }
  const im = mp.querySelector('img'); im.onerror = () => im.hidden = true
  let posee = null
  function maj() {
    const c = courant(), q = c && PERIODES.find(x => x.l === file) || P, n = c && PERIODES.some(x => x.l.includes(c)) ? c : q.l[0], on = c === n && joue(), t = c === n ? audio.currentTime : 0, D = c === n ? audio.duration || 0 : 0
    const W = (joue() && c ? q : P).a === 'walkman', v = joue() && c ? n : P.l[0], a = joue() && c ? q : P
    ap.classList.toggle('walkman', W); ap.classList.toggle('mp3', !W); ap.classList.toggle('tourne', on); ap.style.setProperty('--c', a.c)
    wk.querySelector('.k7-et span').textContent = v[1]; wk.querySelector('.k7-et small').textContent = v[2]
    mp.querySelector('.bandeau span').textContent = a.t; mp.querySelector('.l1').textContent = v[1]; mp.querySelector('.l2').textContent = v[2]; mp.querySelector('.l3 i').style.width = (D ? t / D * 100 : 0) + '%'; const [x, y] = mp.querySelectorAll('.l4 span'); x.textContent = on || t ? temps(t) : a.an; y.textContent = D ? '-' + temps(D - t) : 'mp3'
    wk.style.setProperty('--p', D ? t / D : 0)
    if (!W && posee !== v[0]) { posee = v[0]; im.hidden = typeof v[0] !== 'number'; if (!im.hidden) im.src = MP3 + 't' + v[0] + '.jpg' }
    pl.setAttribute('aria-label', on ? 'Pause' : 'Lecture'); pl.classList.toggle('en', on); dit.textContent = on ? '' : 'Choisis un morceau, ou appuie sur lecture.'
    defil.querySelectorAll('.periode').forEach((d, i) => d.toggleAttribute('data-ici', PERIODES[i] === a))
  }
  pl.onclick = () => { const c = courant(); if (c && joue()) return stop(); if (c && PERIODES.some(x => x === P && x.l.includes(c))) return audio.play().catch(() => { }); lance(P.l, P.l.findIndex(x => typeof x[0] === 'number')) }
  av.onclick = () => saute(-1); ap2.onclick = () => saute(1)
  PERIODES.forEach((q, i) => {
    const d = el('article', 'periode'); d.style.setProperty('--c', q.c); d.dataset.t = q.t
    const h = el('div', 'p-h'); h.append(el('b', 'an', q.an), el('small', '', q.age || ''))
    d.append(h); if (q.i) { const im = photo(q.i); im.loading = 'lazy'; im.onerror = () => im.remove(); d.append(im) } d.append(el('h4', '', q.t), el('p', '', q.p), pistes(q.l)); defil.append(d); enVue(d, () => montre(q), '-45% 0px -45% 0px', true)
  })
  s.append(cote, defil); const f = () => { if (!s.isConnected && f.pose) return suivis.delete(f); maj() }; suivis.add(f); setTimeout(() => { f.pose = true; maj() }); return s
}
export function silence() { stop(); eteins(); sound.baisse(false) }
