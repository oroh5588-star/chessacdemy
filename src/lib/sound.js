// כל הצלילים נוצרים בדפדפן, בלי קבצים
let ctx, on = true
const subs = new Set()
try { on = localStorage.getItem('chess-academy-sound') !== 'off' } catch { /* אין אחסון */ }
export const soundOn = () => on
const ears = new Set()
export const onPlay = f => { ears.add(f); return () => { ears.delete(f) } }
export const onSound = f => { subs.add(f); return () => subs.delete(f) }
export function setSound(v) { on = v; try { localStorage.setItem('chess-academy-sound', v ? 'on' : 'off') } catch { /* אין אחסון */ } subs.forEach(f => f()) }

function tone(f, t, d, { type = 'sine', v = 0.15, to = f } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(), at = ctx.currentTime + t
  o.type = type; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(to, at + d)
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(v, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, at + d)
  o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + d + 0.02)
}
// נקישת עץ: רעש קצר דרך מסנן, ומתחתיו צליל נמוך
function wood(t, f, v) {
  const n = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate * 0.06, ctx.sampleRate), x = b.getChannelData(0), p = ctx.createBiquadFilter(), g = ctx.createGain()
  for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 4
  p.type = 'bandpass'; p.frequency.value = f; p.Q.value = 1.8; g.gain.value = v; n.buffer = b
  n.connect(p).connect(g).connect(ctx.destination); n.start(ctx.currentTime + t); tone(f / 5, t, 0.09, { v: v * 0.35, to: f / 7 })
}
const tune = (notes, step, o) => notes.forEach((f, i) => tone(f, i * step, step * 2.4, o))
const SOUNDS = {
  move: () => wood(0, 1100, 0.7), take: () => { wood(0, 800, 0.9); wood(0.07, 1500, 0.5) }, lift: () => wood(0, 2000, 0.16),
  good: () => tune([523, 659, 784, 1047], 0.09), bad: () => tone(210, 0, 0.22, { to: 150, type: 'triangle' }), check: () => tune([440, 554], 0.1, { type: 'triangle', v: 0.1 }),
  win: () => { tune([523, 523, 659, 784, 659, 784, 1047], 0.12, { type: 'triangle' }); tune([262, 330, 392], 0.28, { v: 0.09 }) },
  burst: () => { wood(0, 1700, 1); tone(700, 0.01, 0.12, { to: 1500, v: 0.12 }) }, pop: () => tone(420, 0, 0.09, { to: 820, v: 0.1 }), star: () => tune([1047, 1319, 1568], 0.06, { v: 0.09 }),
  n: () => { [0, 0.11, 0.3, 0.41].forEach((t, i) => wood(t, i % 2 ? 1250 : 850, 0.7)); tone(300, 0.52, 0.25, { to: 640 }) },
  r: () => [0, 0.22, 0.44].forEach(t => tone(110, t, 0.2, { type: 'triangle', to: 60, v: 0.35 })),
  k: () => tune([392, 392, 523, 659], 0.13, { type: 'square', v: 0.045 }), q: () => tune([659, 784, 988, 1319], 0.1), b: () => tone(300, 0, 0.4, { to: 1100, v: 0.1 }), p: () => tune([880, 1100, 880], 0.08, { v: 0.09 }),
  day: () => tune([392, 494, 587, 784], 0.1), night: () => tune([784, 587, 494, 392], 0.14, { v: 0.09 })
}
export function play(kind) {
  ears.forEach(f => f(kind))
  if (!on) return
  try { ctx ||= new AudioContext(); if (ctx.state === 'suspended') ctx.resume(); SOUNDS[kind]?.() } catch { /* הדפדפן חוסם שמע */ }
}
