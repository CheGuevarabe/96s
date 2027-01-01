// Deux boucles originales, calculées dans le navigateur puis jouées comme une bande :
// quand on retourne le site, la bande ralentit vraiment.
const hz = m => 440 * 2 ** ((m - 69) / 12)
import { bruits } from './froisse.js'
let ac, bus, pap, papiers, bruitBlanc, filt, ana, bins, stems = {}, on = false, face = 0, rate = 1, ready = null
const noiseBuf = (c, s) => { const b = c.createBuffer(1, c.sampleRate * s, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b }

function kit(c, dest) {
  const nb = c === ac ? bruitBlanc || (bruitBlanc = noiseBuf(c, 1)) : noiseBuf(c, 1)
  const env = (g, t, a, d, v) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d) }
  const osc = (type, f, t, a, d, v, to = dest, det = 0) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; env(g, t, a, d, v); o.connect(g).connect(to); o.start(t); o.stop(t + a + d + .05); return o }
  const hiss = (t, d, v, type, f, q = 1, to = dest) => { const s = c.createBufferSource(), g = c.createGain(), b = c.createBiquadFilter(); s.buffer = nb; b.type = type; b.frequency.value = f; b.Q.value = q; env(g, t, .002, d, v); s.connect(b).connect(g).connect(to); s.start(t, Math.random() * .4); s.stop(t + d + .1) }
  const kick = (t, v = .9, len = .32) => { const o = osc('sine', 130, t, .002, len, v); o.frequency.exponentialRampToValueAtTime(46, t + .09); hiss(t, .02, .25 * v, 'lowpass', 2400) }
  const snare = (t, v = .5) => { hiss(t, .17, v, 'bandpass', 1900, .6); hiss(t, .06, v * .5, 'highpass', 4200); osc('triangle', 190, t, .002, .10, v * .5).frequency.exponentialRampToValueAtTime(120, t + .1) }
  const keys = (m, t, d, v, to = dest) => { // piano électrique, synthèse FM
    const o = c.createOscillator(), mo = c.createOscillator(), mg = c.createGain(), g = c.createGain(), f = hz(m)
    o.frequency.value = f; mo.frequency.value = f * 2; mg.gain.setValueAtTime(f * 1.1, t); mg.gain.exponentialRampToValueAtTime(f * .06, t + .6)
    mo.connect(mg).connect(o.frequency); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(v * .3, t + d * .6); g.gain.linearRampToValueAtTime(.0001, t + d)
    o.connect(g).connect(to); o.start(t); mo.start(t); o.stop(t + d + .05); mo.stop(t + d + .05) }
  return { osc, hiss, kick, snare, keys, nb }
}
async function render(bars, bpm, compose) {
  const beat = 60 / bpm, len = bars * 4 * beat, sr = 32000, c = new OfflineAudioContext(2, Math.ceil((len + 2) * sr), sr), k = kit(c, c.destination)
  compose(c, k, beat, len)
  const b = await c.startRendering(), n = Math.floor(len * sr), r = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: sr })
  for (let ch = 0; ch < 2; ch++) { const s = b.getChannelData(ch), d = r.getChannelData(ch); d.set(s.subarray(0, n)); for (let i = n; i < s.length; i++) d[i - n] += s[i] } // la queue revient au début
  return r
}
const pan = (c, p) => { const n = c.createStereoPanner(); n.pan.value = p; n.connect(c.destination); return n }
const compositions = {
  a1: () => render(8, 82, (c, k, b) => {
    const ch = [[50, 60, 64, 65, 69], [43, 59, 64, 65, 69], [48, 59, 62, 64, 67], [45, 60, 61, 64, 67]], L = pan(c, -.25), D = pan(c, .3)
    for (let bar = 0; bar < 8; bar++) {
      const h = ch[bar % 4], t = bar * 4 * b
      h.slice(1).forEach((m, i) => { k.keys(m, t + i * .018, b * 2.6, .085, i % 2 ? L : D); k.keys(m, t + 2.5 * b + i * .012, b * 1.3, .055, i % 2 ? D : L) })
      ;[[0, h[0], 1.4], [1.75, h[0], .5], [2.5, h[0] + 7, .8], [3.5, h[0] + 12, .4]].forEach(([q, m, d]) => k.osc('triangle', hz(m - 12), t + q * b, .01, d * b, .30))
    } }),
  a2: () => render(8, 82, (c, k, b) => {
    for (let bar = 0; bar < 8; bar++) { const t = bar * 4 * b, sw = .11
      ;[0, 1.5 + sw, 2.5 + (bar % 2 ? sw : 0)].forEach((q, i) => k.kick(t + q * b, i ? .55 : .8)); [1, 3].forEach(q => k.snare(t + q * b + .012, .34)); if (bar % 4 === 3) k.snare(t + 3.72 * b, .16)
      for (let q = 0; q < 8; q++) k.hiss(t + (q / 2 + (q % 2 ? sw : 0)) * b, q === 5 ? .16 : .035, q % 2 ? .05 : .09, 'highpass', 7800) } }),
  a3: () => render(8, 82, (c, k, b, len) => {
    const D = pan(c, .35), G = pan(c, -.35), mel = [[2, 76], [2.5, 74], [3, 72], [5, 69], [6.5, 72], [7, 74], [10, 79], [10.5, 76], [11.5, 74], [13, 72], [14, 73], [15, 76], [18, 81], [19, 79], [19.5, 76], [21, 74], [22.5, 72], [26, 76], [26.5, 79], [27.5, 74], [29, 72], [30.5, 69]]
    mel.forEach(([q, m], i) => { k.keys(m, q * b, b * 1.8, .075, i % 2 ? D : G); k.keys(m, (q + .75) * b, b, .02, i % 2 ? G : D) })
    for (let i = 0; i < len * 9; i++) k.hiss(Math.random() * len, .004, Math.random() ** 3 * .11, 'highpass', 2600) }),
  b1: () => render(8, 72, (c, k, b) => {
    const r = [38, 38, 34, 33]
    for (let bar = 0; bar < 8; bar++) { const t = bar * 4 * b, m = r[Math.floor(bar / 2)]
      ;[[0, m, 1.6], [1.75, m, .4], [2.25, m + 1, .3], [2.5, m, 1.3]].forEach(([q, n, d], i) => { const o = k.osc('sine', hz(n - 2 + (i ? 0 : 12)), t + q * b, .004, d * b, .55); o.frequency.exponentialRampToValueAtTime(hz(n - 2), t + q * b + .07) })
      const L = pan(c, -.4), D = pan(c, .4); [62, 69, 70, 74].forEach((n, i) => { k.osc('sawtooth', hz(n - 12 + (m - 38)), t, .8, 4.4 * b, .012, i % 2 ? L : D, i * 7 - 10) }) } }),
  b2: () => render(8, 72, (c, k, b) => {
    for (let bar = 0; bar < 8; bar++) { const t = bar * 4 * b; k.kick(t, .85, .4); k.kick(t + 1.75 * b, .6); k.kick(t + 2.5 * b, .75); k.snare(t + 2 * b, .46); if (bar % 2) k.snare(t + 3.75 * b, .2)
      for (let q = 0; q < 16; q++) k.hiss(t + q * b / 4, .028, q % 4 ? .05 : .10, 'highpass', 8600); const f = bar % 4 === 1 ? 3 : bar % 4 === 3 ? 1.5 : -1; if (f > 0) for (let q = 0; q < 6; q++) k.hiss(t + (f + q / 12) * b, .02, .03 + q * .012, 'highpass', 9000) } }),
  b3: () => render(8, 72, (c, k, b) => {
    const D = pan(c, .3), G = pan(c, -.3), p = [74, 0, 81, 0, 82, 0, 81, 77, 0, 74, 0, 75, 0, 74, 0, 0]
    for (let bar = 0; bar < 8; bar++) p.forEach((n, i) => { if (!n || bar % 4 === 3 && i > 8) return; const t = (bar * 4 + i / 4) * b, m = n + (bar % 4 > 1 ? -4 : 0), to = i % 2 ? G : D; k.osc('sine', hz(m), t, .003, .7, .055, to); k.osc('sine', hz(m) * 2.76, t, .002, .25, .018, to); k.osc('sine', hz(m), t + b * .75, .003, .5, .016, i % 2 ? D : G) }) }),
}
function start(name, buf) {
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.loop = true; g.gain.value = 0; s.connect(g).connect(filt); s.start()
  stems[name] = { s, g }
}
// La table de mixage s'ouvre au premier geste ; la musique se calcule plus tard.
function ouvre() {
  if (ac) return
  ac = new (window.AudioContext || window.webkitAudioContext)()
  bus = ac.createGain(); bus.gain.value = 0; filt = ac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 9000
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; ana = ac.createAnalyser(); ana.fftSize = 512; ana.smoothingTimeConstant = .55; bins = new Uint8Array(256)
  filt.connect(bus); bus.connect(ana); bus.connect(comp).connect(ac.destination)
  // le papier a sa propre voie : fort, sec, à peine saturé, jamais écrasé par la musique
  pap = ac.createGain(); pap.gain.value = 0; const sat = ac.createWaveShaper(), cc = new Float32Array(1025); for (let i = 0; i < 1025; i++) cc[i] = Math.tanh((i / 512 - 1) * 2.4) * .92; sat.curve = cc; pap.connect(sat).connect(ac.destination)
  papiers = {}; const B = bruits(ac.sampleRate); for (const n in B) papiers[n] = B[n].map(d => { const b = ac.createBuffer(1, d.length, ac.sampleRate); b.copyToChannel(d, 0); return b })
}
async function init() {
  const all = Object.keys(compositions), bufs = []
  for (const n of all) bufs.push(await compositions[n]())
  all.forEach((n, i) => start(n, bufs[i])); mix(current)
}
let current = null, bas = false
const niveau = () => on && !bas ? .8 : 0
export function mix(id) {
  current = id; if (!stems.a1) return
  // quelles pistes jouent dans quelle pièce
  const M = { entree: [.7, .0, .8], lumiere: [.9, 0, .5], rivage: [.45, 0, .9], rembobine: [.8, .55, .9], mur: [1, 1, .8], sortie: [.7, .3, .6], 'six-step': [.8, 1, .6], encre: [1, .9, 1], impact: [1, 1, .25], foule: [.7, .5, .9] }[id] || [.8, .6, .8]
  for (const n in stems) stems[n].g.gain.setTargetAtTime((n[0] === 'a') === (face === 0) ? M[n[1] - 1] : 0, ac.currentTime, .5)
}
export const sound = {
  get on() { return on },
  async toggle() {
    on = !on; if (on) ouvre()
    if (on && !ready) ready = init()
    if (ac) { if (on) await ac.resume(); bus.gain.setTargetAtTime(niveau(), ac.currentTime, .15); pap.gain.setTargetAtTime(on ? 1.25 : 0, ac.currentTime, .05); if (on) this.papier('dechire', 1) }
    await ready
    return on
  },
  // Au premier geste : le papier tout de suite, la musique une fois arrivé
  entree() { on = true; ouvre(); ac.resume(); bus.gain.value = niveau(); pap.gain.value = 1.25; this.papier('dechire', 1) },
  // Un film ou un morceau démarre : la musique du site se tait
  baisse(v) { bas = v; if (ac) bus.gain.setTargetAtTime(niveau(), ac.currentTime, .12) },
  musique() { if (on && !ready) ready = init() },
  papier(nom, v = .7) {
    if (!on || !ac) return
    const l = papiers[nom], s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(); s.buffer = l[Math.random() * l.length | 0]; s.playbackRate.value = .84 + Math.random() * .34; g.gain.value = v; p.pan.value = (Math.random() - .5) * .9
    s.connect(g).connect(p).connect(pap); s.start()
    if (ac.state !== 'running') ac.resume()
  },
  tape(v) { rate = v; if (stems.a1) for (const n in stems) stems[n].s.playbackRate.setTargetAtTime(Math.max(v, .001), ac.currentTime, .05) },
  muffle(f) { if (filt) filt.frequency.setTargetAtTime(f, ac.currentTime, .3) },
  face(f) { face = f; mix(current) },
  kick() { if (!on || !ana) return 0; ana.getByteFrequencyData(bins); return Math.max(0, (bins[1] + bins[2]) / 510 - .55) * 2.2 },
  fx(type, v = 1) {
    if (type === 'papier') return this.papier('dechire', v * .8)
    if (!on || !ac) return
    const g = ac.createGain(); g.gain.value = .5 * v; g.connect(bus); const k = kit(ac, g), t = ac.currentTime + .01
    if (type === 'clac') { k.hiss(t, .03, .9, 'bandpass', 1500, 2); k.hiss(t + .09, .05, .7, 'bandpass', 720, 2); k.osc('square', 95, t + .09, .001, .05, .25) }
    if (type === 'feu') { const p = t + .95; k.osc('sine', 70, p, .004, 1.1, .8).frequency.exponentialRampToValueAtTime(28, p + .7); k.hiss(p, .9, .35, 'lowpass', 700); for (let i = 0; i < 26; i++) k.hiss(p + .5 + Math.random() * 1.6, .012, Math.random() * .14, 'highpass', 3000) }
    if (type === 'choc') { k.kick(t, 1.4, .7); k.hiss(t, .28, .8, 'lowpass', 1300); k.hiss(t, .06, .6, 'bandpass', 2600) }
    if (type === 'tic') k.hiss(t, .018, .5, 'bandpass', 2300, 3)
    if (type === 'encre') k.hiss(t, .10, .35, 'bandpass', 500 + Math.random() * 900, 4)
  },
}
