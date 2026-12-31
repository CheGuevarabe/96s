import { engine } from './gl.js'
import * as S from './shaders.js'
import { FACES } from './data.js'
import ROWS from './mur.js'
import { crowd } from './crowd.js'
import { sound, mix } from './audio.js'
import * as papier from './paper.js'

const $ = q => document.querySelector(q), root = document.documentElement
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) }
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const touch = matchMedia('(pointer: coarse)').matches
const PI = Math.PI

// Livret : il existe même sans WebGL
const duree = s => s < 60 ? Math.round(s) + ' secondes' : Math.floor(s / 60) + ' min ' + String(Math.round(s % 60)).padStart(2, '0')
FACES.forEach((f, k) => {
  const ol = $(k ? '.faces .b ol' : '.faces .a ol')
  for (const p of f.pieces) {
    const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('small'), t = document.createElement('p')
    b.type = 'button'; b.textContent = p.titre; b.dataset.va = p.id; s.textContent = p.apres
    t.textContent = p.lignes.filter(l => l[0] !== '[').join(' ').replace(', depuis {duree}', '')
    li.append(b, s, t); ol.append(li)
  }
})

// Le papier et les lettres découpées
const polices = papier.pret().then(() => {
  root.style.setProperty('--kraft', `url(${papier.kraft()})`)
  const h = $('#lt'), pose = () => { const l = $('#livret').clientWidth - 2 * parseFloat(getComputedStyle(h.parentNode).paddingLeft); if (l < 100) return; const m = papier.mot('Nonante-six', innerWidth < 760 ? l : l * .84, 260, innerWidth < 760 ? 2 : 1, 5); m.boite.setAttribute('aria-hidden', 'true'); h.setAttribute('aria-label', 'Nonante-six'); h.replaceChildren(m.boite) }
  new ResizeObserver(pose).observe($('#livret'))
})
const canvas = $('#toile'), G = engine(canvas)
if (!G) { root.classList.add('sansgl'); $('#livret').show?.() }
else boot(G).catch(e => { console.error(e); root.classList.add('sansgl'); $('#livret').setAttribute('open', '') })

async function boot({ gl, program, target, texture, mip, use, draw, vao, share }) {
  const params = new URLSearchParams(location.search)
  // ── Chargement : de 00 à 96, au rythme réel de la préparation
  const charge = $('#charge'), num = charge.querySelector('b'); let done = 0, lettres = false
  const prog = {}
  const pause = () => new Promise(r => setTimeout(r, 0))
  const list = [['hero', S.HERO], ['lumiere', S.LUMIERE], ['rivage', S.RIVAGE], ['feux', S.FEUX_F, S.FEUX_V], ['rembobine', S.REMBOBINE], ['mur', S.MUR], ['six-step', S.SIXSTEP], ['sim', S.ENCRE_SIM], ['encre', S.ENCRE], ['impact', S.IMPACT], ['aube', S.AUBE], ['gens', S.GENS_F, S.GENS_V], ['passe', S.PASSE], ['fin', S.FIN]]
  const total = list.length + 4
  const step = () => { done++; compte(Math.round(done / total * 96)) }
  const compte = v => { const t = String(v).padStart(2, '0'); if (!lettres) return; const n = papier.mot(t, Math.min(innerWidth * .62, innerHeight * .95), innerHeight * .6, 1, done); n.boite.style.width = 'max-content'; const w = n.pieces.reduce((a, p) => Math.max(a, parseFloat(p.el.style.left) + parseFloat(p.el.style.width)), 0); n.boite.style.width = w + 'px'; num.replaceChildren(n.boite) }
  await Promise.all([polices, document.fonts.load('100px Dela', '混沌花火'), document.fonts.load('500 20px Instrument')]).catch(() => {}); lettres = true; step()
  for (const [n, f, v] of list) { prog[n] = v ? program(f, v) : program(f); step(); await pause() }

  // ── Textures dessinées
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] }
  const fit = (x, txt, cx, cy, w, h, font) => { x.save(); x.font = `200px ${font}`; x.textBaseline = 'alphabetic'; const m = x.measureText(txt), th = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight; x.translate(cx, cy); x.scale(w / tw, h / th); x.fillText(txt, m.actualBoundingBoxLeft - tw / 2, m.actualBoundingBoxAscent - th / 2); x.restore() }
  const [numC, nx] = cv(1024, 512); nx.fillStyle = '#000'; nx.fillRect(0, 0, 1024, 512); nx.fillStyle = '#fff'; fit(nx, '3', 270, 256, 440, 440, 'Alfa'); fit(nx, '1', 770, 256, 300, 440, 'Alfa')
  const tNum = texture(numC, { mips: true, mode: gl.CLAMP_TO_EDGE })
  const [wc, wx] = cv(4096, 768); wx.fillStyle = '#000'; wx.fillRect(0, 0, 4096, 768); wx.fillStyle = '#fff'
  const words = ['TOPROCK • SIX-STEP • FREEZE • ', 'NINETY • WINDMILL • HEADSPIN • ', 'OLLIE • KICKFLIP • MANUAL • NOSEGRIND • ', 'QUATRE-VINGT-SEIZE • NONANTE-SIX • ', 'MUGEN BOUGE COMME S’IL DANSAIT SUR LE BITUME • ', 'REMBOBINE • À RAS DU BITUME • ÇA SE DANSE • TOUTE LA JOURNÉE DEHORS • ']
  words.forEach((t, i) => { wx.save(); wx.font = '122px Alfa'; wx.translate(0, i * 128 + 111); wx.scale(4096 / wx.measureText(t).width, 1.02); wx.beginPath(); wx.rect(0, -109, 9999, 124); wx.clip(); wx.fillText(t, 0, 0); wx.restore() })
  const tWords = texture(wc, { mips: true })
  const tTrace = texture(null, { mode: gl.CLAMP_TO_EDGE }), [trC, tr] = cv(1024, 576), tSrc = texture(null, { mode: gl.CLAMP_TO_EDGE })
  step(); await pause()
  const tMur = texture(null, { mips: true })
  const small = touch || Math.min(innerWidth, innerHeight) < 700 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096
  const image = src => new Promise(ok => { const i = new Image(); i.onload = async () => { await i.decode?.().catch(() => {}); ok(i) }; i.onerror = () => ok(null); i.src = src })
  const first = await image('img/mur-s.webp'); if (first) tMur.set(first); step()
  if (!small) image('img/mur.webp').then(i => i && tMur.set(i))
  const rows = new Float32Array(128); ROWS.forEach(([c, y, h]) => { let k = c * 7; while (rows[k * 2 + 1]) k++; rows[k * 2] = y; rows[k * 2 + 1] = h })
  const legend = ROWS.reduce((m, [c, y, h, t]) => { let k = c * 7; while (m[k]) k++; m[k] = { c, y, h, t }; return m }, [])

  // ── Cibles de rendu
  const F = { x: target(4, 4), y: target(4, 4, { mips: true }), a: target(4, 4, { mips: true }), b: target(4, 4, { mips: true }), w9: target(4, 4, { mips: true, wide: true }), w6: target(4, 4, { mips: true, wide: true }), big: target(4, 4, { wide: true }), s0: target(4, 4, { half: true, rest: [0, 0, .5, .5] }), s1: target(4, 4, { half: true, rest: [0, 0, .5, .5] }) }
  let W, H, A, q = +params.get('q') || Math.min(devicePixelRatio || 1, innerWidth > 1600 ? 1.2 : 1.5), C9, port, FL, D0, DE
  const LEN = [1.7, 2.8, 3.3, 3.0, 3.0, 2.0], TOT = LEN.reduce((a, b) => a + b), START = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0)), MAX = TOT - 1
  let vh = innerHeight
  function resize() {
    const keep = y / MAX || 0
    W = innerWidth; vh = innerHeight; H = canvas.clientHeight || vh; A = W / H
    $('#bande').style.height = TOT * vh + 'px'
    canvas.width = Math.round(W * q); canvas.height = Math.round(H * q)
    const w = canvas.width, h = canvas.height
    for (const k of ['x', 'y', 'a', 'b']) F[k].size(w, h)
    share.AS = A; share.EX = Math.hypot(A, 1) / .96
    const n = Math.max(w, h); F.w9.size(n * .42, n * .42); F.w6.size(n * .42, n * .42); F.big.size(Math.min(n * 1.05, 1900), Math.min(n * 1.05, 1900))
    const s = A > 1 ? [640, 640 / A] : [640 * A, 640]; F.s0.size(...s); F.s1.size(...s)
    port = A < .92; C9 = port ? [0, 1.64] : [-1.02, .315]; FL = port ? -2.61 : -1.285
    D0 = .36 + 1.6 * (port ? Math.max(.97 / (A * .80), 2.61 / .69) : Math.max(1.99 / (A * .72), 1.285 / .60))
    DE = 1.6 * .96 * .49 / Math.hypot(A, 1)
    // 混沌, « chaos », la source qui saigne dans Encre
    const [c, x] = cv(A > 1 ? 1024 : 1024 * A, A > 1 ? 1024 / A : 1024); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'
    const u = A > 1 ? c.height * .54 : c.width * .72
    ;[...'混沌'].forEach((g, i) => A > 1 ? fit(x, g, c.width * (.5 + (i - .5) * .40), c.height * .47, u, u, 'Dela') : fit(x, g, c.width * .5, c.height * (.31 + i * .31), u, u * .8, 'Dela'))
    tSrc.set(c); titres.clear(); cur = undefined; dernier = null; coupe()
    if (keep) { scrollTo(0, keep * MAX * vh); y = keep * MAX }
  }

  // ── État
  let face = 0, y = 0, T = 0, last = performance.now(), born = last, flip = null, twist = 0, twistV = 0, kickS = 0
  const m = { x: 0, y: 0, tx: 0, ty: 0, px: .5, py: .5, inside: false }, prev = { x: .5, y: .5 }; let still = 0, drag = null, moved = 0
  const st = { sky: 0, skyT: 0, day: 0, bursts: new Float32Array(24).fill(-1), hue: new Float32Array(6), nb: 0, nextB: 0, wall: [0, 0], wv: [.05, .02], hot: -1, zoom: 1, rot: new Float32Array(6), spin: .10, hits: new Float32Array(32), nh: 0, hold: 0, holdAt: [0, 0], lastHit: 0, head: 0, rew: 0, scrub: 0, warmed: 0, simT: 0 }
  const gens = crowd(calm ? 700 : touch ? 750 : 1250), gBuf = gl.createBuffer(), gVao = gl.createVertexArray()
  gl.bindVertexArray(gVao); gl.bindBuffer(gl.ARRAY_BUFFER, gBuf); gl.bufferData(gl.ARRAY_BUFFER, gens.n * 16, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 1); gl.bindVertexArray(null)
  const rec = [] // [secondes, x, y] : reste en mémoire, dans cet onglet seulement

  const at = y => { let i = 5; while (i && y < START[i]) i--; const p = (y - START[i]) / LEN[i]; return { i, p, tr: i > 0 && i < 4 ? clamp((y - (START[i + 1] - .85)) / .85) : 0 } }
  const piece = (f, i) => i > 0 && i < 5 ? FACES[f].pieces[i - 1] : null

  // ── Les huit pièces
  const L9 = [[1, .62, .34], [.20, .62, .52]], L6 = [[.98, .30, .46], [1, .20, .08]]
  let dt = .016
  const M = () => [calm ? 0 : m.x, calm ? 0 : m.y]
  const scenes = {
    lumiere(o, p) { draw(prog.lumiere, { M: M(), T, P: p, K: kickS, SKY: st.sky + p * 1.5 + 20 + (calm ? 0 : m.x * .35) }, o) },
    rivage(o, p) {
      const calme = smooth(1, 3, still); let flash = 0
      for (let i = 0; i < 6; i++) { const te = T - st.bursts[i * 4 + 2] - .95; if (st.bursts[i * 4 + 2] > 0 && te > 0) flash += Math.exp(-te * 3) }
      draw(prog.rivage, { M: M(), T, P: p, DAY: st.day, CALM: calme, FLASH: Math.min(flash, 2) }, o)
      for (const f of [1, 0]) { use(prog.feux, { T, S: st.bursts, HUE: st.hue, FLIP: f }, o); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(vao); gl.drawArrays(gl.POINTS, 0, 5400) }
      gl.disable(gl.BLEND)
    },
    rembobine(o, p) { trace(); draw(prog.rembobine, { M: M(), T, P: p, TRACE: tTrace, REW: st.rew }, o) },
    mur(o, p) { draw(prog.mur, { M: M(), T, P: p, ATLAS: tMur, O: st.wall, V: [clamp(st.wv[0] * .25, -1, 1), clamp(st.wv[1] * .25, -1, 1)], Z: wallZ(), HOT: st.hot, ROW: rows, DEEP: 1 + p * 1.6 }, o) },
    'six-step'(o, p) { draw(prog['six-step'], { M: M(), T, P: p, C9: [-1.02, .315], WORDS: tWords, ROT: st.rot, SPIN: st.spin }, o) },
    encre(o) { draw(prog.encre, { M: M(), T, S: F.s0 }, o) },
    impact(o, p) { draw(prog.impact, { M: M(), T, P: p, K: kickS, NUM: tNum, HIT: st.hits, HOLD: [...st.holdAt, st.hold] }, o) },
    foule(o, p) {
      draw(prog.aube, { M: M(), T }, o)
      gl.bindBuffer(gl.ARRAY_BUFFER, gBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, st.people || (st.people = gens.step(.016, 'marche', A, [9, 9], T, port ? [0, 1.98] : C9, port)))
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
      for (const s of [1, 0]) { use(prog.gens, { OMB: s, TA: (port ? .080 : .118) }, o); gl.bindVertexArray(gVao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, gens.n) }
      gl.disable(gl.BLEND); gl.bindVertexArray(null)
    },
  }
  const wallZ = () => (A > 1 ? 5.6 : 2.5) / (2 * A) * st.zoom
  function trace() {
    const end = (performance.now() - born) / 1000
    tr.globalCompositeOperation = 'source-over'; tr.fillStyle = '#000'; tr.fillRect(0, 0, 1024, 576); tr.lineCap = tr.lineJoin = 'round'; tr.globalCompositeOperation = 'lighter'
    const n = rec.length, step = Math.max(1, Math.floor(n / 1800)); let px, py
    for (let i = 0; i < n; i += step) {
      const [t, x, yy] = rec[i]; if (t > st.head) break
      const X = x * 1024, Y = yy * 576, age = st.head - t
      if (px !== undefined) { const a = .16 + .84 * Math.exp(-age * .35); tr.strokeStyle = `rgba(${255 * a | 0},${age < .8 ? 200 * (1 - age / .8) | 0 : 0},0,1)`; tr.lineWidth = 2.5 + 9 * Math.exp(-age * .5); tr.beginPath(); tr.moveTo(px, py); tr.lineTo(X, Y); tr.stroke() }
      px = X; py = Y
    }
    if (px !== undefined) { tr.fillStyle = '#ff0'; tr.beginPath(); tr.arc(px, py, 13, 0, 7); tr.fill() }
    st.end = end; tTrace.set(trC)
  }
  // Avance des simulations de la pièce visible
  function live(id, p) {
    if (id === 'lumiere') st.sky = lerp(st.sky, st.skyT, 1 - Math.exp(-dt * 2.2))
    if (id === 'rivage') {
      const night = still > 2.2 && p > .40 && p < .85, goal = night ? 2 : p * 1.35; st.day = lerp(st.day, goal, 1 - Math.exp(-dt * (night ? 1.1 : .8)))
      if (night && st.day > 1.45 && T > st.nextB) {
        const i = st.nb++ % 6; st.bursts.set([(Math.random() - .42) * Math.min(A, 1.5) * 1.15, .42 + Math.random() * .36, T, 1 + Math.random() * 50], i * 4); st.hue[i] = Math.random(); st.nextB = T + (calm ? 3 : .7 + Math.random() * 1.1); sound.fx('feu', .8)
      }
      $('#kanji').classList.toggle('vu', night && st.day > 1.6)
    }
    if (id === 'rembobine') {
      const end = (performance.now() - born) / 1000
      if (drag) { st.head = clamp(st.head + st.scrub * end * 1.4, 0, end); st.rew = lerp(st.rew, clamp(Math.abs(st.scrub) * 40), .3); sound.tape(clamp(1 + st.scrub * 60, .15, 2.4)); st.scrub = 0; st.was = true }
      else { st.head += dt * Math.max(1, end / 14); if (st.head > end + 1.2) { st.head = 0; st.rew = 1 } st.rew = lerp(st.rew, .04, 1 - Math.exp(-dt * 3)); if (st.was) { st.was = false; sound.tape(1) } }
    }
    if (id === 'mur') {
      if (!drag) { st.wv[0] = lerp(st.wv[0], calm ? 0 : .10, 1 - Math.exp(-dt * 1.6)); st.wv[1] = lerp(st.wv[1], calm ? 0 : -.05, 1 - Math.exp(-dt * 1.6)); st.wall[0] += st.wv[0] * dt * (st.zoom < 1 ? .1 : 1); st.wall[1] += st.wv[1] * dt * (st.zoom < 1 ? .1 : 1) }
      st.zoom = lerp(st.zoom, st.close ? .55 : 1, 1 - Math.exp(-dt * 4)); st.hot = !touch && m.inside || touch && st.close ? pickWall() : -1
    }
    if (id === 'six-step') {
      if (!drag) st.spin = lerp(st.spin, calm ? 0 : .10, 1 - Math.exp(-dt * .55))
      for (let i = 0; i < 6; i++) st.rot[i] = (st.rot[i] + dt * st.spin * [1, -.62, .5, -.36, .3, -.22][i]) % 1
    }
    if (id === 'encre') {
      const k = Math.min(dt, .033), nx = m.px, ny = 1 - m.py; let seg = [prev.x, prev.y, nx, ny], v = [clamp((nx - prev.x) / k * .22, -1, 1), clamp((ny - prev.y) / k * .22, -1, 1)], ink = Math.hypot(nx - prev.x, ny - prev.y) > .0005 ? 1 : 0, rad = .030 + Math.min(.05, Math.hypot(...v) * .06)
      if (drag) rad *= 1.7
      const n = st.warmed++ < 40 ? 3 : 1 // déjà vivante quand on arrive
      for (let i = 0; i < n; i++) { draw(prog.sim, { M: M(), T: T + i * k, S: F.s0, SRC: tSrc, SEG: seg, VEL: v, INK: m.inside ? ink : 0, DT: k, RAD: rad }, F.s1);[F.s0, F.s1] = [F.s1, F.s0] }
      prev.x = nx; prev.y = ny; if (ink && Math.random() < .06) sound.fx('encre')
    } else { prev.x = m.px; prev.y = 1 - m.py }
    if (id === 'impact') {
      for (let i = 0; i < 8; i++) st.hits[i * 4 + 2] += dt
      if (st.holding) st.hold = Math.min(1, st.hold + dt * 1.1); else st.hold = lerp(st.hold, 0, 1 - Math.exp(-dt * 14))
      if (!st.holding && T - st.lastHit > 4.5 && p > .08) hit([(Math.random() - .5) * 2, (Math.random() - .5) * .9], .5)
      if (st.holding) st.holdAt = unproject(p)
    }
    if (id === 'foule') st.people = gens.step(calm ? 0.016 : dt, p < .30 ? 'marche' : p < .60 ? 'cercle' : '96', A, m.inside ? [m.px * 2 * A - A, 1 - m.py * 2] : [9, 9], T, port ? [0, 1.98] : C9, port, p < .60 ? [[0, 1, A * 1.2, .20], [0, -.86, A * 1.2, .24], ...(p < .40 && p > 0 ? [[0, .34, A * 1.2, .52]] : [])] : [])
  }
  function hit(pos, s) { st.hits.set([pos[0], pos[1], 0, s], st.nh++ % 8 * 4); st.lastHit = T; if (s > .55) sound.fx('choc', s) }
  function unproject(p) {
    const ti = lerp(.62, .22, smooth(0, .8, p)), c = Math.cos(ti), s = Math.sin(ti), r = (yy, z) => [c * yy + s * z, -s * yy + c * z] // même rotation que le shader (vecteur * matrice colonne)
    const nx = (m.px * 2 - 1) * A, ny = 1 - m.py * 2, l = Math.hypot(nx, ny, 1.7), ro = r(0, 2), rd = r(ny / l, -1.7 / l), t = -ro[1] / rd[1]
    return [nx / l * t, ro[0] + rd[0] * t]
  }
  function pickWall() {
    let nx = (m.px * 2 - 1) * A, ny = 1 - m.py * 2; const r2 = nx * nx + ny * ny, k = 1 + .045 * r2, z = wallZ(), wx = nx * k * z + st.wall[0], wy = ny * k * z + st.wall[1], c = Math.floor(wx), yy = (((-(wy + (1 + here.p * 1.6) * Math.sin(c * 2.4) + c * .37) / 8) % 1) + 1) % 1, col = ((c % 8) + 8) % 8
    return legend.findIndex(e => e && e.c === col && yy >= e.y && yy < e.y + e.h)
  }

  // ── Une face entière, à une position donnée, vers une cible
  function paint(f, yy, out) {
    const { i, p, tr } = at(yy), P = FACES[f].pieces
    if (i === 0 || i === 5) {
      const enter = i === 0, nine = enter ? f === 0 : f === 1 // face A : on entre par le 9, on sort par le 6
      const D1 = !enter && f === 1 && port ? D0 * 1.55 : D0, lift = !enter && f === 1 ? (port ? 2.25 : .34) : port ? .30 : .20 // la fin laisse la place au texte
      let d = enter ? smooth(.0, 1, clamp((p - .30) / .70)) : 1 - smooth(0, 1, clamp(p * LEN[5] / .95)), DZ = D1 * (DE / D1) ** d, k = 1 - (DZ - DE) / (D1 - DE), s = nine ? 1 : -1
      const id9 = nine ? (enter ? P[0].id : P[3].id) : FACES[1 - f].pieces[0].id, id6 = nine ? FACES[1 - f].pieces[0].id : (enter ? P[0].id : P[3].id)
      const pp = enter ? 0 : 1, big = d > .5
      for (const [id, w, main] of [[id9, F.w9, nine], [id6, F.w6, !nine]]) {
        if (big && !main) continue
        const t = big ? F.big : w; if (id === 'encre' || id === 'mur' || id === 'foule') warm(id); scenes[id](t, main ? pp : 0); if (!big) mip(w)
      }
      const l9 = LIGHT[id9], l6 = LIGHT[id6]
      draw(prog.hero, { M: M(), T, C9, FL, DZ, AIM: [C9[0] * s * k, C9[1] * s * k - lift * (1 - k)], DIVE: d, NIGHT: f, W9: big && nine ? F.big : F.w9, W6: big && !nine ? F.big : F.w6, L9: l9, L6: l6 }, out)
      return
    }
    if (tr <= 0) return scenes[P[i - 1].id](out, p)
    scenes[P[i - 1].id](F.x, p); warm(P[i].id); scenes[P[i].id](F.y, 0); mip(F.y)
    draw(prog.passe, { M: M(), T, A: F.x, B: F.y, K0: tr, KIND: (i + f) % 3 }, out)
  }
  // Part de photocopie rouge et noire, selon l'endroit de la face B
  const duo = (f, yy) => { if (!f) return 0; const { i, p, tr } = at(yy); return i === 0 ? 1 - smooth(.72, .98, p) : i > 3 ? 1 : i === 3 ? smooth(.35, .75, tr) : 0 }
  const LIGHT = { lumiere: [1, .50, .30], mur: [.95, .55, .48], 'six-step': [1, .22, .08], foule: [.95, .95, .95] }
  const warmAt = {}; function warm(id) { if (warmAt[id] !== T) { warmAt[id] = T; live(id, 0) } }

  // ── Titres et sous-titres
  // Face A : des lettres découpées. Face B : une affiche, gros titre jaune coupé par le papier noir.
  const title = $('#titre'), tb = title.querySelector('div'), ts = title.querySelector('small'), sous = $('#sous'), dit = $('#dit'), haut = $('#haut'), fin = $('#fin'), osd = $('#osd'); let cur = null, line = '', actif = null, dernier = null
  const titres = new Map(), marge = () => parseFloat(getComputedStyle(title).getPropertyValue('--m')) || 24
  function coupe() {
    haut.replaceChildren(papier.dechire(W, 118, { bas: true, sel: 8 })); const n = $('#noir'); n.querySelector('canvas')?.remove(); n.prepend(papier.dechire(W, 420, { sel: 4 }))
    const f = $('#affiche'); if (f) { const l = Math.min(W - 2 * marge(), W * (port ? .92 : .46)), m = papier.mot('Trivières', l, 200, 1, 3); f.replaceChildren(m.boite); $('#pour').replaceChildren(papier.bande('Pour filmer les gens de Trivières', Math.min(l / 13.9, 40), 'jaune')) }
  }
  function titre(pc, f) {
    if (titres.has(pc.id)) return titres.get(pc.id)
    const o = { f, boite: null, pieces: [] }, T = pc.titre.toUpperCase()
    if (!f) { const m = papier.mot(T, W - 2 * marge(), Math.min(H * .40, W * .5), port ? 2 : 1); Object.assign(o, m) }
    else {
      const rangs = port ? { 'six-step': ['SIX-', 'STEP'], encre: ['EN', 'CRE'], impact: ['IM', 'PACT'], foule: ['LA', 'FOULE'] }[pc.id] : [T], d = document.createElement('div'); let h = 0
      const x = document.createElement('canvas').getContext('2d'); x.font = '100px Alfa'
      for (const t of rangs) { const b = document.createElement('b'), fs = Math.min(W * 1.03 / x.measureText(t).width * 100, port ? H * .27 : H * .62), w = x.measureText(t).width * fs / 100; b.textContent = t; b.style.cssText = `font-size:${fs}px;height:${fs * (port ? .81 : .76)}px;line-height:${fs * .76}px;transform:scaleX(${W * 1.025 / w})`; d.append(b); h += fs * (port ? .81 : .76) }
      o.boite = d; o.h = h
    }
    const px = clamp(W * .0145, 15, 24); o.apres = papier.lignes(pc.apres, px, W * .8, f ? 'Alfa' : 'Elite').map((l, i) => papier.bande(l, px, f ? 'noir' : 'os', f ? 'Alfa' : 'Elite', i))
    titres.set(pc.id, o); return o
  }
  // Les phrases. Face A : des bandes jaunes. Face B : le bas de page noir.
  function say(t) {
    if (t === line) return; line = t; sous.classList.remove('vu'); $('#noir').classList.remove('vu'); clearTimeout(say.t)
    if (t) say.t = setTimeout(() => {
      const geste = t[0] === '[', txt = t.replace(/^\[|\]$/g, ''); dit.textContent = txt; root.classList.toggle('geste', geste)
      if (face) { const p = $('#noir p'); p.textContent = txt.replace(/-/g, '\u2060-\u2060'); $('#noir').classList.add('vu'); return }
      const px = clamp(Math.min(W * .0215, H * .040), 21, 38), l = papier.lignes(txt, px, Math.min(W - 2 * marge() - px * 1.4, px * 27))
      sous.replaceChildren(...l.map((x, i) => { const s = document.createElement('span'); s.style.setProperty('--i', i); s.append(papier.bande(x, px, geste ? 'rouge' : 'jaune', 'Anton', i)); return s })); sous.offsetWidth; sous.classList.add('vu')
    }, 240)
  }
  const hms = s => { s = Math.max(0, s | 0); return `${s / 3600 | 0}:${String((s / 60 | 0) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` }
  function camescope(on) {
    osd.classList.toggle('vu', on); if (!on) return
    const rew = st.rew > .25; osd.classList.toggle('rew', rew); osd.querySelector('b').textContent = rew ? 'REW' : 'PLAY'; osd.querySelector('i').textContent = 'SP  ' + hms(st.head)
    const d = new Date(performance.timeOrigin + born + st.head * 1000 - 0); osd.querySelector('em').textContent = d.toLocaleDateString('fr-BE', { day: '2-digit', month: '2-digit', year: 'numeric' }).replaceAll('/', '. ') + '\n' + d.toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' })
  }
  function words2(f, w, seq) {
    const pc = piece(f, w.tr > .5 ? w.i + 1 : w.i), k = w.tr > .5 ? 0 : w.p
    if (pc !== cur) {
      cur = pc; actif = null
      if (pc) { actif = titre(pc, f); title.className = f ? port ? 'b p' : 'b' : 'a'; if (dernier !== actif) { dernier = actif; tb.replaceChildren(actif.boite); ts.replaceChildren(...actif.apres) } sound.muffle(9000) }
      canvas.style.setProperty('--main', { mur: 'grab', 'six-step': 'grab', rembobine: 'ew-resize', impact: 'crosshair', lumiere: 'pointer', encre: 'crosshair' }[pc?.id] || (pc ? 'default' : 'grab'))
      mix(pc ? pc.id : w.i === 0 ? 'entree' : 'sortie')
    }
    camescope(pc?.id === 'rembobine' && k > .40)
    if (pc) {
      const e = smooth(-.01, .15, w.tr > .5 ? (w.tr - .5) * .05 : k), x = smooth(.32, .44, k); title.style.visibility = x < 1 && e > 0 ? 'visible' : 'hidden'; haut.classList.toggle('vu', !!f && x < .6)
      if (x < 1) {
        if (f) { const h = actif.h * 1.1, yy = calm ? 0 : -h * (1 - smooth(0, .85, e)) - h * x * x; tb.style.transform = `translateY(${yy.toFixed(1)}px)`; tb.style.opacity = calm ? e * (1 - x) : 1 }
        else { const n = actif.pieces.length; actif.pieces.forEach((q, i) => { // chaque lettre est claquée sur l'image, puis arrachée
          const a = smooth(i / n * .55, i / n * .55 + .40, e), z = smooth(i / n * .45, i / n * .45 + .55, x), u = 1 - a
          q.el.style.opacity = calm ? e * (1 - x) : clamp(a * 5); q.el.style.transform = calm ? `rotate(${q.rot}deg)` : `translate(${(q.dx * 60 * u + q.dx * W * .12 * z).toFixed(1)}px,${(-q.dy * 90 * u - q.dy * (actif.h + H * .5) * z * z).toFixed(1)}px) rotate(${(q.rot + q.dr * u * .6 + q.dr * 1.6 * z).toFixed(2)}deg) scale(${(1 + .7 * u).toFixed(3)})` }) }
        ts.style.opacity = (smooth(.6, 1, e) * (1 - smooth(0, .4, x))).toFixed(3)
      }
    } else { title.style.visibility = 'hidden'; haut.classList.remove('vu') }
    // lignes : chacune reste le temps de la lire
    let t = '', lines = w.i === 0 ? FACES[f].entree : w.i === 5 ? FACES[f].sortie : pc?.lignes
    if (lines?.length) {
      const a = w.i === 0 ? 0 : w.i === 5 ? .42 : .12, b = w.i === 0 ? .52 : w.i === 5 ? 1.01 : .70 + .02 * lines.length, len = lines.map(l => 26 + l.length), sum = len.reduce((p, c) => p + c)
      let c = a; if (w.i === 0 ? k < b : k >= a && k < b && !w.tr) for (let i = 0; i < lines.length; i++) { c += len[i] / sum * (b - a); if (k < c || i === lines.length - 1) { t = lines[i]; break } }
      if (w.i === 0 && !scrollY && seq) t = lines[Math.min(lines.length - 1, Math.floor((T - seq) / 3.4))] // au repos, l'entrée se raconte seule
    }
    if (pc?.id === 'mur' && st.hot >= 0 && !drag && k > .05) t = legend[st.hot].t
    if (pc?.id === 'rivage' && $('#kanji').classList.contains('vu')) t = 'Hana-bi. Hana, la fleur. Bi, le feu.'
    if (t.includes('{duree}')) t = line.startsWith('Alors la bande') ? line : t.replace('{duree}', duree((performance.now() - born) / 1000))
    say(t)
    const end = f === 1 && w.i === 5 && w.p > .42; fin.classList.toggle('vu', end); fin.inert = !end
    root.classList.toggle('appel', w.i === 5 && w.p > .42)
  }
  const cell = () => Math.max(1, canvas.height / 820)
  const reels = [...document.querySelectorAll('.bobine')]
  function tapeLogo(f, k) { // la bande passe d'une bobine à l'autre, à longueur constante
    const h = .13, R = .395, r = v => Math.sqrt(h * h + v * (R * R - h * h)); const full = f ? k : 1 - k
    ;[full, 1 - full].forEach((v, i) => { const o = r(v) + .012; reels[i].setAttribute('r', ((h + o) / 2).toFixed(3)); reels[i].setAttribute('stroke-width', (o - h).toFixed(3)) })
  }

  // ── Retourner la cassette
  let turns = 0
  function turn(dir = 1, to) {
    if (flip) return
    const y1 = to ?? MAX - y; dir = twist < 0 ? -1 : twist > 0 ? 1 : dir
    flip = { from: face, y0: y, to: 1 - face, y1, t: 0, a0: twist, dir }; twist = 0
    turns += dir; $('#logo svg').style.setProperty('--tour', turns * 180 + 'deg'); sound.tape(0); sound.fx('clac'); say(''); title.style.visibility = 'hidden'; haut.classList.remove('vu'); osd.classList.remove('vu'); sound.fx('papier'); fin.classList.remove('vu')
  }
  function landed() {
    face = flip.to; y = flip.y1; scrollTo(0, y * vh); flip = null; cur = undefined; sound.face(face); sound.tape(1); sound.fx('clac', .8)
    root.classList.toggle('nuit', !!face); $('#logo').setAttribute('aria-label', `Retourner la cassette vers la face ${face ? 'A' : 'B'}`); $('meta[name=theme-color]').content = face ? '#0a0607' : '#f0628a'; root.style.background = face ? '#0a0607' : '#f0628a'
  }
  function go(id) {
    if (id === 'debut') { if (face) turn(1, 0); else scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); return }
    for (let f = 0; f < 2; f++) { const i = FACES[f].pieces.findIndex(p => p.id === id); if (i < 0) continue; const to = START[i + 1] + LEN[i + 1] * .13; if (f !== face) turn(1, to); else { scrollTo(0, to * vh); y = to } }
  }

  // ── Gestes
  const free = e => !e.target.closest?.('button,a,dialog')
  addEventListener('pointermove', e => {
    const px = e.clientX / W, py = e.clientY / H, d = Math.hypot(e.clientX - m.cx, e.clientY - m.cy) || 0; m.cx = e.clientX; m.cy = e.clientY
    if (d > 2) still = 0
    if (!m.inside) { prev.x = px; prev.y = 1 - py }
    if (drag) {
      const dx = px - m.px, dy = py - m.py; moved += d; const id = here.id
      if (id === 'debut') twist = clamp(twist + dx * PI * .9, -PI * .8, PI * .8)
      if (id === 'mur') { const z = wallZ() * 2; st.wall[0] -= dx * z * A; st.wall[1] += dy * z; const k = 1 / Math.max(dt, .008); st.wv = [lerp(st.wv[0], -dx * z * A * k, .4), lerp(st.wv[1], dy * z * k, .4)]; if (moved > 8) st.close = false }
      if (id === 'rembobine') st.scrub += dx
      if (id === 'six-step') { const a = (x, yy) => Math.atan2(.5 - yy, (x - .5) * A); let da = a(px, py) - a(m.px, m.py); da = Math.atan2(Math.sin(da), Math.cos(da)) / (2 * PI); for (let i = 0; i < 6; i++) st.rot[i] -= -da * [1, -.62, .5, -.36, .3, -.22][i]; st.spin = lerp(st.spin, clamp(da / Math.max(dt, .008), -4, 4), .35); if (Math.random() < .2) sound.fx('tic', .5) }
    }
    m.px = px; m.py = py; m.tx = px * 2 - 1; m.ty = 1 - py * 2; m.inside = true
  }, { passive: true })
  addEventListener('pointerdown', e => {
    if (!free(e) || flip) return
    m.px = e.clientX / W; m.py = e.clientY / H; m.cx = e.clientX; m.cy = e.clientY; m.tx = m.px * 2 - 1; m.ty = 1 - m.py * 2; prev.x = m.px; prev.y = 1 - m.py; m.inside = true
    drag = true; moved = 0; if (here.id === 'impact') { st.holding = true; st.holdAt = unproject(here.p) } canvas.style.cursor = here.id === 'mur' || here.id === 'six-step' || here.id === 'debut' ? 'grabbing' : ''
  })
  const up = e => {
    if (!drag) return; drag = null; canvas.style.cursor = ''; const id = here.id
    if (id === 'debut' && Math.abs(twist) > PI * .3) turn()
    if (e.type === 'pointerup' && moved < 8) act(id)
    if (st.holding) { st.holding = false; if (e.type === 'pointerup') { hit(st.holdAt, .55 + .75 * st.hold) } }
    if (e.pointerType === 'touch') m.inside = false
  }
  function act(id) { if (id === 'lumiere') { st.skyT += 1; sound.fx('tic') } if (id === 'mur') { st.close = !st.close; if (st.close) { const z = wallZ() * .45; st.wall[0] += m.tx * A * z; st.wall[1] += m.ty * z } } if (id === 'six-step') st.spin += .9 }
  addEventListener('pointerup', up); addEventListener('pointercancel', up); document.addEventListener('pointerleave', () => m.inside = false)
  canvas.addEventListener('contextmenu', e => { if (touch) e.preventDefault() })
  addEventListener('scroll', () => { if (Math.abs(scrollY / vh - y) > .02) still = Math.min(still, .4) }, { passive: true })
  addEventListener('keydown', e => {
    if (e.target.closest?.('dialog') || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key.toLowerCase() === 'r') turn()
    if (e.key === 'Enter' && e.target === document.body) { act(here.id); if (here.id === 'impact') hit([(Math.random() - .5) * 1.6, (Math.random() - .5) * .8], 1.1); if (here.id === 'rembobine') { st.head = Math.max(0, st.head - 5); st.rew = 1 } }
  })
  $('#logo').onclick = () => turn(); $('[data-flip]').onclick = () => turn(1, 0)
  $('.nom').onclick = e => { e.preventDefault(); go('debut') }
  $('#son').onclick = async e => { const b = e.currentTarget; b.setAttribute('aria-pressed', !sound.on); const p = sound.toggle(); sound.face(face); await p }
  const livret = $('#livret'); $('#ouvre').onclick = () => { livret.showModal(); livret.scrollTop = 0; root.classList.add('fige') }; livret.addEventListener('close', () => root.classList.remove('fige'))
  livret.addEventListener('click', e => { const b = e.target.closest('[data-va]'); if (b) { livret.close(); go(b.dataset.va) } })
  addEventListener('hashchange', () => { const id = location.hash.slice(1); if (id) go(id) })
  addEventListener('resize', () => { if (touch && innerWidth === W && Math.abs(innerHeight - vh) < 140) return; resize() }) // la barre d'adresse mobile ne compte pas
  document.addEventListener('visibilitychange', () => { last = performance.now(); if (document.hidden && sound.on) $('#son').click() })
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload() })

  // ── Boucle
  let here = { id: 'debut', p: 0 }, slow = 0, frames = 0, intro = 0, recAt = 0
  function frame(now) {
    requestAnimationFrame(frame)
    const real = (now - last) / 1000; last = now; if (real > 1) return
    dt = clamp(real, .001, .05); T += dt * (calm ? .25 : 1); still += real
    if (livret.open) return
    // finesse adaptée à la machine
    if (!params.has('q') && frames++ > 50) { slow = lerp(slow, real, .04); if (slow > .026 && q > .55 && frames > 100) { q *= .82; frames = 0; slow = .016; resize() } }
    const ease = 1 - Math.exp(-dt * (drag ? 14 : 5)); m.x = lerp(m.x, m.tx, ease); m.y = lerp(m.y, m.ty, ease); kickS = lerp(kickS, sound.kick(), .4)
    if (now - recAt > 40 && rec.length < 20000) { // ta main, ou ton défilement si tu n'as pas de souris
      recAt = now; const s = (now - born) / 1000, x = m.cx !== undefined ? m.px : .5 + .32 * Math.sin(s * .8), yy = m.cy !== undefined && !touch ? m.py : .5 + .38 * Math.sin(y * 2.2), l = rec[rec.length - 1]
      if (!l || Math.hypot(l[1] - x, l[2] - yy) > .003) rec.push([s, x, yy])
    }
    if (flip) {
      flip.t += dt / (calm ? .5 : 1.75); const t = clamp(flip.t), e = t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2, mixb = calm ? smooth(.44, .56, t) : smooth(.26, .76, t), ang = calm ? 0 : lerp(flip.a0, PI * flip.dir, e)
      if (mixb < 1) { paint(flip.from, flip.y0, F.a); mip(F.a) }
      if (mixb > 0) { paint(flip.to, flip.y1, F.b); mip(F.b) }
      draw(prog.fin, { M: M(), T, A: F.a, B: F.b, ANG: calm ? (mixb > .5 ? PI : 0) : ang, MIXB: calm ? (mixb > .5 ? 1 : 0) : mixb, GR: .05, LITE: 0, SPI: calm ? 0 : 1, CELL: cell(), SA: [flip.from, duo(flip.from, flip.y0)], SB: [flip.to, duo(flip.to, flip.y1)] }); tapeLogo(mixb > .5 ? flip.to : flip.from, (mixb > .5 ? flip.y1 : flip.y0) / MAX)
      if (t >= 1) landed(); return
    }
    const ty = clamp(scrollY / vh, 0, MAX); y = calm ? ty : lerp(y, ty, 1 - Math.exp(-dt * 7)); if (Math.abs(y - ty) < .0005) y = ty
    const w = at(y), pc = piece(face, w.i); here = { id: pc ? pc.id : 'debut', p: w.p }
    if (!drag && twist) { twistV = lerp(twistV, -twist * 9, .2); twist += twistV * dt; if (Math.abs(twist) < .002) twist = 0 }
    if (pc) live(pc.id, w.p); if (pc?.id !== 'rivage') $('#kanji').classList.remove('vu')
    paint(face, y, F.a); mip(F.a)
    draw(prog.fin, { M: M(), T, A: F.a, B: F.a, ANG: twist, MIXB: 0, GR: here.id === 'rembobine' ? .10 : .055, LITE: 0, SPI: calm ? 0 : 1, CELL: cell(), SA: [face, duo(face, y)], SB: [face, 0] })
    words2(face, w, intro); tapeLogo(face, y / MAX)
  }
  history.scrollRestoration = 'manual'; resize(); scrollTo(0, 0); step()
  if (FACES.some(f => f.pieces.some(p => '#' + p.id === location.hash))) { const id = location.hash.slice(1), f = FACES[0].pieces.some(p => p.id === id) ? 0 : 1; if (f) { face = 1; root.classList.add('nuit'); sound.face(1); turns = 1; $('#logo svg').style.setProperty('--tour', '180deg'); root.style.background = '#0a0607' } go(id) }
  if (params.has('q')) window.__96 = { st, m, set still(v) { still = v }, get y() { return y }, go, turn, START, LEN, get q() { return q } }
  requestAnimationFrame(t => { last = t; requestAnimationFrame(frame) })
  const cx = port ? 50 : 50 + C9[0] / (D0 - .3) * 1.6 / A * 50, cy = 50 - C9[1] / (D0 - .3) * 1.6 * 50; charge.style.setProperty('--cx', cx + '%'); charge.style.setProperty('--cy', cy + '%')
  compte(96); setTimeout(() => { charge.classList.add('parti'); intro = T || .001; setTimeout(() => charge.remove(), 1300) }, 350)
}
