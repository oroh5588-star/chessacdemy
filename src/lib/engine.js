// מנוע שחמט קטן ומהיר: לוח 0x88, אלפא-בטא, חיפוש שקט, טבלת עמדות והעמקה הדרגתית.
// כלים: 1 רגלי, 2 פרש, 3 רץ, 4 צריח, 5 מלכה, 6 מלך. לבן חיובי, שחור שלילי.
const CODES = { p: 1, n: 2, b: 3, r: 4, q: 5, k: 6 }
const VALUE = [0, 100, 320, 335, 500, 900, 0]
const KNIGHT = [-33, -31, -18, -14, 14, 18, 31, 33]
const KING = [-17, -16, -15, -1, 1, 15, 16, 17]
const DIAG = [-17, -15, 15, 17]
const LINE = [-16, -1, 1, 16]
const MATE = 100000

const mirror = rows => rows.flatMap(r => [...r, ...[...r].reverse()])
const PST = [
  null,
  mirror([[0, 0, 0, 0], [50, 50, 50, 50], [10, 10, 20, 30], [5, 5, 10, 26], [0, 0, 5, 22], [5, -3, -6, 2], [5, 10, 8, -22], [0, 0, 0, 0]]),
  mirror([[-50, -40, -30, -30], [-40, -20, 0, 0], [-30, 0, 12, 16], [-30, 5, 16, 20], [-30, 2, 15, 20], [-30, 5, 12, 14], [-40, -20, 0, 5], [-50, -35, -30, -30]]),
  mirror([[-20, -10, -10, -10], [-10, 0, 0, 0], [-10, 0, 5, 10], [-10, 5, 6, 10], [-10, 2, 10, 10], [-10, 10, 9, 8], [-10, 8, 0, 3], [-20, -10, -12, -10]]),
  mirror([[0, 0, 0, 0], [8, 12, 12, 12], [-5, 0, 0, 0], [-5, 0, 0, 0], [-5, 0, 0, 0], [-5, 0, 0, 0], [-5, 0, 0, 0], [-2, 0, 4, 7]]),
  mirror([[-20, -10, -10, -5], [-10, 0, 0, 0], [-10, 0, 5, 5], [-5, 0, 5, 5], [-5, 0, 5, 5], [-10, 2, 4, 4], [-10, 0, 2, 2], [-20, -10, -8, -2]]),
  mirror([[-30, -40, -40, -50], [-30, -40, -40, -50], [-30, -40, -40, -50], [-30, -40, -40, -50], [-20, -30, -30, -40], [-10, -20, -20, -20], [15, 15, -5, -10], [20, 32, 10, 0]])
]
const KING_END = mirror([[-50, -35, -25, -20], [-30, -15, 0, 5], [-20, 0, 20, 28], [-20, 0, 28, 36], [-20, 0, 28, 36], [-20, 0, 18, 26], [-30, -18, 0, 4], [-50, -35, -28, -25]])

let seed = 20461
const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) | 0; return (seed ^ (seed >>> 13)) | 0 }
const Z1 = Array.from({ length: 13 }, () => Int32Array.from({ length: 128 }, rnd))
const Z2 = Array.from({ length: 13 }, () => Int32Array.from({ length: 128 }, rnd))
const ZS1 = rnd(), ZS2 = rnd()
const ZC1 = Int32Array.from({ length: 16 }, rnd), ZC2 = Int32Array.from({ length: 16 }, rnd)

const sq = name => (8 - +name[1]) * 16 + name.charCodeAt(0) - 97
const nameOf = s => 'abcdefgh'[s & 7] + (8 - (s >> 4))

export class Position {
  constructor(fen) {
    this.b = new Int8Array(128); this.kings = [0, 0]; this.h1 = 0; this.h2 = 0; this.stack = []
    const [place, side, castle, ep] = fen.split(' ')
    let s = 0
    for (const c of place) {
      if (c === '/') s = (s & 0x70) + 16
      else if (c >= '1' && c <= '8') s += +c
      else { const l = c.toLowerCase(); this.put(s, c === l ? -CODES[l] : CODES[l]); s++ }
    }
    this.side = side === 'w' ? 1 : -1
    this.castle = (castle.includes('K') ? 1 : 0) | (castle.includes('Q') ? 2 : 0) | (castle.includes('k') ? 4 : 0) | (castle.includes('q') ? 8 : 0)
    this.ep = ep && ep !== '-' ? sq(ep) : -1
  }
  put(s, p) { this.b[s] = p; this.h1 ^= Z1[p + 6][s]; this.h2 ^= Z2[p + 6][s]; if (p === 6) this.kings[0] = s; else if (p === -6) this.kings[1] = s }
  lift(s) { const p = this.b[s]; this.b[s] = 0; this.h1 ^= Z1[p + 6][s]; this.h2 ^= Z2[p + 6][s]; return p }
  key() { return (this.h1 ^ ZC1[this.castle] ^ (this.side > 0 ? ZS1 : 0) ^ (this.ep + 1) * 7919) | 0 }
  key2() { return (this.h2 ^ ZC2[this.castle] ^ (this.side > 0 ? ZS2 : 0) ^ (this.ep + 1) * 104729) | 0 }
  attacked(s, by) {
    const b = this.b
    for (const d of [15, 17]) { const t = s + d * by; if (!(t & 0x88) && b[t] === by) return true }
    for (const d of KNIGHT) { const t = s + d; if (!(t & 0x88) && b[t] === 2 * by) return true }
    for (const d of KING) { const t = s + d; if (!(t & 0x88) && b[t] === 6 * by) return true }
    for (const d of DIAG) { let t = s + d; while (!(t & 0x88)) { const p = b[t]; if (p) { if (p === 3 * by || p === 5 * by) return true; break } t += d } }
    for (const d of LINE) { let t = s + d; while (!(t & 0x88)) { const p = b[t]; if (p) { if (p === 4 * by || p === 5 * by) return true; break } t += d } }
    return false
  }
  inCheck(side = this.side) { return this.attacked(this.kings[side > 0 ? 0 : 1], -side) }
  moves(loud) {
    const { b, side } = this, out = []
    const add = (f, t, pr = 0, fl = 0) => out.push({ f, t, p: b[f], c: fl === 1 ? -side : b[t], pr, fl, s: 0 })
    for (let f = 0; f < 128; f++) {
      if (f & 0x88) { f += 7; continue }
      const p = b[f] * side
      if (p <= 0) continue
      if (p === 1) {
        const last = side > 0 ? 0 : 7, home = side > 0 ? 6 : 1, up = -16 * side
        const go = (t, fl) => { if (t >> 4 === last) for (const q of [5, 2, 4, 3]) { if (!loud || q === 5) add(f, t, q) } else add(f, t, 0, fl) }
        let t = f + up
        if (!(t & 0x88) && !b[t]) {
          if (!loud || t >> 4 === last) go(t, 0)
          if (!loud && f >> 4 === home && !b[t + up]) add(f, t + up, 0, 2)
        }
        for (const d of [up - 1, up + 1]) { t = f + d; if (t & 0x88) continue; if (b[t] * side < 0) go(t, 0); else if (t === this.ep) add(f, t, 0, 1) }
      } else if (p === 2 || p === 6) {
        for (const d of p === 2 ? KNIGHT : KING) { const t = f + d; if (t & 0x88) continue; const c = b[t] * side; if (c < 0 || (!c && !loud)) add(f, t) }
        if (p === 6 && !loud) {
          const k = side > 0 ? 1 : 4, q = k * 2
          if (this.castle & (k | q) && !this.attacked(f, -side)) {
            if (this.castle & k && !b[f + 1] && !b[f + 2] && !this.attacked(f + 1, -side)) add(f, f + 2, 0, 3)
            if (this.castle & q && !b[f - 1] && !b[f - 2] && !b[f - 3] && !this.attacked(f - 1, -side)) add(f, f - 2, 0, 4)
          }
        }
      } else {
        for (const d of p === 3 ? DIAG : p === 4 ? LINE : KING) {
          let t = f + d
          while (!(t & 0x88)) { const c = b[t] * side; if (c > 0) break; if (c < 0) { add(f, t); break } if (!loud) add(f, t); t += d }
        }
      }
    }
    return out
  }
  // מבצע מהלך; מחזיר false (ומבטל) אם המלך נשאר בשח
  make(m) {
    const { side } = this
    this.stack.push([this.castle, this.ep, this.h1, this.h2])
    if (m.fl === 1) this.lift(m.t + 16 * side); else if (m.c) this.lift(m.t)
    this.lift(m.f); this.put(m.t, m.pr ? m.pr * side : m.p)
    if (m.fl === 3) this.put(m.t - 1, this.lift(m.t + 1))
    if (m.fl === 4) this.put(m.t + 1, this.lift(m.t - 2))
    this.ep = m.fl === 2 ? (m.f + m.t) >> 1 : -1
    if (this.castle) for (const s of [m.f, m.t]) {
      if (s === 116) this.castle &= ~3; else if (s === 4) this.castle &= ~12
      else if (s === 119) this.castle &= ~1; else if (s === 112) this.castle &= ~2
      else if (s === 7) this.castle &= ~4; else if (s === 0) this.castle &= ~8
    }
    this.side = -side
    if (this.attacked(this.kings[side > 0 ? 0 : 1], -side)) { this.undo(m); return false }
    return true
  }
  undo(m) {
    const side = this.side = -this.side, b = this.b
    if (m.fl === 3) { b[m.t + 1] = b[m.t - 1]; b[m.t - 1] = 0 }
    if (m.fl === 4) { b[m.t - 2] = b[m.t + 1]; b[m.t + 1] = 0 }
    b[m.f] = m.p; b[m.t] = m.fl === 1 ? 0 : m.c
    if (m.fl === 1) b[m.t + 16 * side] = m.c
    if (m.p === 6) this.kings[0] = m.f; else if (m.p === -6) this.kings[1] = m.f
    ;[this.castle, this.ep, this.h1, this.h2] = this.stack.pop()
  }
  legal() { return this.moves(false).filter(m => { const ok = this.make(m); if (ok) this.undo(m); return ok }) }
  evaluate() {
    const b = this.b; let v = 0, heavy = 0, wb = 0, bb = 0
    for (let s = 0; s < 128; s++) {
      if (s & 0x88) { s += 7; continue }
      const p = b[s]; if (!p) continue
      const a = p > 0 ? p : -p
      if (a > 1 && a < 6) heavy += VALUE[a]
      if (a === 6) continue
      const i = p > 0 ? (s >> 4) * 8 + (s & 7) : (7 - (s >> 4)) * 8 + (s & 7)
      v += (VALUE[a] + PST[a][i]) * (p > 0 ? 1 : -1)
      if (p === 3) wb++; else if (p === -3) bb++
    }
    v += (wb > 1 ? 30 : 0) - (bb > 1 ? 30 : 0)
    const table = heavy < 2700 ? KING_END : PST[6], [w, k] = this.kings
    v += table[(w >> 4) * 8 + (w & 7)] - table[(7 - (k >> 4)) * 8 + (k & 7)]
    if (heavy < 2700 && Math.abs(v) > 250) { // ביתרון ברור: לדחוק את המלך היריב לקצה ולקרב מלכים
      const weak = v > 0 ? k : w, edge = Math.max(3 - (weak & 7), (weak & 7) - 4) + Math.max(3 - (weak >> 4), (weak >> 4) - 4)
      const gap = Math.abs((w & 7) - (k & 7)) + Math.abs((w >> 4) - (k >> 4))
      v += (edge * 10 + (14 - gap) * 4) * (v > 0 ? 1 : -1)
    }
    return v * this.side
  }
}

const TT = 1 << 18
class Stop extends Error {}

export function search(fen, { depth = 4, ms = 2000, seen = [], all = false } = {}) {
  const pos = new Position(fen), end = Date.now() + ms
  const k1 = new Int32Array(TT), kd = new Int16Array(TT), kv = new Int32Array(TT), kf = new Int8Array(TT), km = new Int32Array(TT)
  const killers = [], hist = new Int32Array(1 << 14)
  const past = new Set(seen.map(f => { const p = new Position(f); return p.key() + ':' + p.key2() })), line = []
  let nodes = 0
  const id = m => (m.f << 7) | m.t | (m.pr << 14)
  const order = (ms, best, ply) => {
    for (const m of ms) {
      const i = id(m)
      m.s = i === best ? 1e9 : m.c ? 1e6 + VALUE[Math.abs(m.c)] * 16 - VALUE[Math.abs(m.p)] : m.pr ? 9e5 + m.pr : killers[ply] === i ? 8e5 : hist[i & 16383]
    }
    return ms.sort((a, b) => b.s - a.s)
  }
  const tick = () => { if ((++nodes & 2047) === 0 && Date.now() > end) throw new Stop() }
  const quiet = (a, b) => {
    tick()
    const stand = pos.evaluate()
    if (stand >= b) return stand
    if (stand > a) a = stand
    for (const m of order(pos.moves(true), 0, 99)) {
      if (!m.pr && stand + VALUE[Math.abs(m.c)] + 150 < a) continue
      if (!pos.make(m)) continue
      let v; try { v = -quiet(-b, -a) } finally { pos.undo(m) }
      if (v >= b) return v
      if (v > a) a = v
    }
    return a
  }
  const walk = (d, a, b, ply) => {
    tick()
    const key = pos.key(), slot = key & (TT - 1), check = pos.inCheck()
    if (ply) { const full = key + ':' + pos.key2(); if (past.has(full) || line.includes(full)) return 0 }
    if (check) d++
    if (d <= 0) return quiet(a, b)
    const hit = k1[slot] === pos.key2() && kf[slot]
    if (ply && hit && kd[slot] >= d) { const v = kv[slot]; if (hit === 1 || (hit === 2 && v >= b) || (hit === 3 && v <= a)) return v }
    line.push(key + ':' + pos.key2())
    let best = -Infinity, bm = 0, a0 = a, n = 0
    try {
      for (const m of order(pos.moves(false), hit ? km[slot] : 0, ply)) {
        if (!pos.make(m)) continue
        n++
        let v
        try {
          const cut = n > 4 && d > 2 && !m.c && !m.pr && !check ? 1 : 0
          if (n === 1) v = -walk(d - 1, -b, -a, ply + 1)
          else { v = -walk(d - 1 - cut, -a - 1, -a, ply + 1); if (v > a) v = -walk(d - 1, -b, -a, ply + 1) }
        } finally { pos.undo(m) }
        if (v > best) { best = v; bm = id(m) }
        if (v > a) a = v
        if (a >= b) { if (!m.c) { killers[ply] = bm; hist[bm & 16383] += d * d } break }
      }
    } finally { line.pop() }
    if (!n) return check ? -MATE + ply : 0
    if (Math.abs(best) < MATE - 200) { k1[slot] = pos.key2(); kd[slot] = d; kv[slot] = best; km[slot] = bm; kf[slot] = best >= b ? 2 : best > a0 ? 1 : 3 }
    return best
  }
  let roots = pos.legal().map(m => ({ m, v: 0 })), done = 0
  if (!roots.length) return null
  try {
    for (let d = 1; d <= depth; d++) {
      const next = []; let a = -Infinity
      line.push(pos.key() + ':' + pos.key2())
      try {
        for (const r of roots) {
          pos.make(r.m); let v
          try { v = all || a === -Infinity ? -walk(d - 1, -Infinity, Infinity, 1) : -walk(d - 1, -a - 1, -a, 1); if (!all && a !== -Infinity && v > a) v = -walk(d - 1, -Infinity, -a, 1) } finally { pos.undo(r.m) }
          next.push({ m: r.m, v }); if (v > a) a = v
        }
      } finally { line.pop() }
      roots = next.sort((x, y) => y.v - x.v); done = d
      if (Math.abs(roots[0].v) > MATE - 200) break
    }
  } catch (e) { if (!(e instanceof Stop)) throw e }
  if (all) return roots.map(({ m, v }) => ({ from: nameOf(m.f), to: nameOf(m.t), promotion: m.pr ? ' nbrq'[m.pr - 1] : undefined, score: v, piece: Math.abs(m.p), took: Math.abs(m.c), castle: m.fl > 2, check: (pos.make(m), (x => (pos.undo(m), x))(pos.inCheck())), up: (m.f >> 4) - (m.t >> 4) }))
  const { m, v } = roots[0]
  return { from: nameOf(m.f), to: nameOf(m.t), promotion: m.pr ? ' nbrq'[m.pr - 1] : undefined, score: v, depth: done, nodes }
}

export const LEVELS = {
  easy: { depth: 1, ms: 300, slip: 0.35 },
  medium: { depth: 3, ms: 900, slip: 0.08 },
  scan: { depth: 5, ms: 260, slip: 0 },
  hard: { depth: 6, ms: 1500, slip: 0 },
  grandmaster: { depth: 24, ms: 3000, slip: 0 }
}

// לכל יריב יש אופי: תוספת קטנה למהלכים שהוא אוהב. מט תמיד קודם לכול.
export const STYLES = {
  pawn: { depth: 2, ms: 500, slip: 0.16, like: m => m.piece === 1 ? 45 : 0 },
  knight: { depth: 2, ms: 600, slip: 0.08, like: m => m.piece === 2 ? 60 : 0 },
  queen: { depth: 3, ms: 900, slip: 0.05, like: m => m.took ? 70 : 0 },
  bishop: { depth: 4, ms: 1100, slip: 0.02, like: (m, s) => (m.check ? 60 : 0) + (m.up * s > 0 && m.piece > 1 && m.piece < 6 ? 22 : 0) },
  rook: { depth: 4, ms: 1400, slip: 0, like: (m, s) => (m.castle ? 90 : 0) + (m.took ? -25 : 0) + (m.up * s > 2 ? -20 : 0) + (m.piece === 6 && !m.castle ? -30 : 0) },
  king: { depth: 8, ms: 2000, slip: 0, like: () => 0 }
}
export function think(fen, level = 'medium', seen = []) {
  const y = STYLES[level]
  if (y && level !== 'king') {
    const s = fen.split(' ')[1] === 'w' ? 1 : -1, l = search(fen, { depth: y.depth, ms: y.ms, seen, all: true }); if (!l) return null
    if (Math.random() < y.slip && l[0].score < MATE - 200) return l[Math.floor(Math.random() * l.length)]
    const val = m => m.score + (Math.abs(m.score) > MATE - 200 ? 0 : y.like(m, s) + Math.random() * 12)
    return l.map(m => [val(m), m]).sort((a, b) => b[0] - a[0])[0][1]
  }
  const o = y || LEVELS[level] || LEVELS.medium
  if (Math.random() < o.slip) {
    const l = new Position(fen).legal(), m = l[Math.floor(Math.random() * l.length)]
    if (m) return { from: nameOf(m.f), to: nameOf(m.t), promotion: m.pr ? 'q' : undefined }
  }
  return search(fen, { ...o, seen })
}
export function perft(pos, d) { if (!d) return 1; let n = 0; for (const m of pos.moves(false)) if (pos.make(m)) { n += perft(pos, d - 1); pos.undo(m) } return n }
