// ציד הכוכבים: שלושים שלבים שנוצרים מאותו זרע, ולכן זהים אצל כולם. לכל שלב מחושב הפתרון הקצר ביותר.
import { F, reach } from './reach.js'
const ALL = [...F].flatMap(f => [1, 2, 3, 4, 5, 6, 7, 8].map(r => f + r)), color = s => (F.indexOf(s[0]) + +s[1]) % 2
const rng = a => () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
// קיר ושומר חוסמים את הדרך. כוכב אפשר לאסוף, ואי אפשר לעבור דרכו
export const targets = (l, s, left) => { const stop = [...l.walls, ...(l.guard ? [l.guard.at] : [])]; return reach(l.piece, s, [...left, ...stop]).filter(t => !stop.includes(t)) }
export const danger = l => l.guard ? reach(l.guard.piece, l.guard.at, l.walls).filter(t => !l.walls.includes(t)) : []
export function solve(l) {
  const bad = new Set(danger(l)), full = (1 << l.stars.length) - 1, seen = new Set([l.from + 0])
  let row = [[l.from, 0]]
  for (let n = 1; row.length && n < 20; n++) {
    const next = []
    for (const [s, got] of row) for (const t of targets(l, s, l.stars.filter((_, i) => !(got >> i & 1)))) {
      if (bad.has(t)) continue
      const i = l.stars.indexOf(t), g = i < 0 ? got : got | 1 << i, k = t + g
      if (g === full) return n
      if (!seen.has(k)) { seen.add(k); next.push([t, g]) }
    }
    row = next
  }
  return null
}
function make(n) {
  const part = Math.floor(n / 10), piece = 'rbnqkrnbqn'[n % 10], guards = 'rbn'[n % 3], count = 3 + Math.floor(n % 10 / 4), least = count + (piece === 'q' ? 0 : 1)
  for (let seed = n * 1000 + 7; ; seed++) {
    const r = rng(seed), free = [...ALL], take = ok => { const l = ok ? free.filter(ok) : free, s = l[Math.floor(r() * l.length)]; free.splice(free.indexOf(s), 1); return s }
    const from = take(s => +s[1] < 3), same = piece === 'b' ? s => color(s) === color(from) : null
    const l = { id: n + 1, piece, from, walls: [], guard: null, stars: [], show: n < 25 }
    if (part) l.walls = Array.from({ length: 4 + n % 4 }, () => take())
    if (part > 1) l.guard = { piece: guards, at: take(s => +s[1] > 3) }
    const bad = danger(l); if (bad.includes(from)) continue
    l.stars = Array.from({ length: count }, () => take(s => (!same || same(s)) && !bad.includes(s))); if (l.stars.includes(undefined)) continue
    l.best = solve(l); if (l.best && l.best >= least && l.best <= 9) return l
  }
}
let cache; export const hunts = () => cache ??= Array.from({ length: 30 }, (_, n) => make(n))
export const grade = (l, n) => n <= l.best ? 3 : n <= l.best + 2 ? 2 : 1
export function huntFen(l, s) {
  const m = { [s]: l.piece.toUpperCase() }; l.walls.forEach(w => { m[w] = 'P' }); if (l.guard) m[l.guard.at] = l.guard.piece
  return [8, 7, 6, 5, 4, 3, 2, 1].map(r => [...F].map(f => m[f + r] || 1).join('').replace(/1+/g, x => x.length)).join('/') + ' w - - 0 1'
}
