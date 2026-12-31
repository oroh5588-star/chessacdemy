// מלחמת רגלים: רק רגלים על הלוח. מנצח מי שמגיע ראשון לקצה, או מי שהיריב שלו נתקע.
// לוח של 64: 0 הוא a8. לבן 1, שחור -1.
export const sq = i => 'abcdefgh'[i % 8] + (8 - (i >> 3)), at = s => (8 - +s[1]) * 8 + s.charCodeAt(0) - 97
export const start = () => ({ b: Array.from({ length: 64 }, (_, i) => i >> 3 === 6 ? 1 : i >> 3 === 1 ? -1 : 0), side: 1, ep: -1 })
export function moves({ b, side, ep }) {
  const l = [], up = -8 * side
  for (let f = 0; f < 64; f++) if (b[f] === side) {
    const c = f % 8, t = f + up
    if (!b[t]) { l.push([f, t, 0]); if (f >> 3 === (side > 0 ? 6 : 1) && !b[t + up]) l.push([f, t + up, 0]) }
    for (const d of [-1, 1]) if (c + d >= 0 && c + d < 8) { if (b[t + d] === -side) l.push([f, t + d, 1]); else if (t + d === ep) l.push([f, t + d, 2]) }
  }
  return l
}
export function apply({ b, side }, [f, t, k]) { const n = b.slice(); n[f] = 0; n[t] = side; if (k === 2) n[t + 8 * side] = 0; return { b: n, side: -side, ep: Math.abs(t - f) === 16 ? (f + t) / 2 : -1 } }
// 1 או -1 כשהמשחק נגמר, אחרת 0
export function winner(p) { for (let i = 0; i < 8; i++) { if (p.b[i] === 1) return 1; if (p.b[56 + i] === -1) return -1 } return moves(p).length ? 0 : -p.side }
function value({ b, side }) {
  let v = 0
  for (let i = 0; i < 64; i++) if (b[i]) {
    const s = b[i], run = s > 0 ? 6 - (i >> 3) : (i >> 3) - 1, c = i % 8; let free = true
    for (let j = i - 8 * s; j >= 0 && j < 64 && free; j -= 8 * s) for (const d of [-1, 0, 1]) if (c + d >= 0 && c + d < 8 && b[j + d] === -s) { free = false; break }
    v += s * (100 + run * run * 3 + (free ? 60 + run * run * 14 : 0))
  }
  return v * side
}
export function best(p, depth = 6, slip = 0, ms = 900) {
  const l = moves(p); if (!l.length) return null; if (Math.random() < slip) return l[Math.floor(Math.random() * l.length)]
  const end = Date.now() + ms, sort = x => x.sort((a, b) => b[2] - a[2])
  const go = (q, d, a, z) => {
    if (Date.now() > end) throw 0
    const w = winner(q); if (w) return w === q.side ? 9000 + d : -9000 - d
    if (!d) return value(q)
    for (const m of sort(moves(q))) { const v = -go(apply(q, m), d - 1, -z, -a); if (v >= z) return v; if (v > a) a = v }
    return a
  }
  let roots = sort(l)
  try { for (let d = 1; d <= depth; d++) { let a = -Infinity; const n = []; for (const m of roots) { const v = -go(apply(p, m), d - 1, -Infinity, -a + 1); n.push([v, m]); if (v > a) a = v } roots = n.sort((x, y) => y[0] - x[0]).map(x => x[1]) } } catch (e) { if (e !== 0) throw e }
  return roots[0]
}
export const fen = ({ b, side }) => { let s = ''; for (let r = 0; r < 8; r++) { let e = 0; for (let c = 0; c < 8; c++) { const x = b[r * 8 + c]; if (!x) e++; else { if (e) s += e; e = 0; s += x > 0 ? 'P' : 'p' } } if (e) s += e; if (r < 7) s += '/' } return `${s} ${side > 0 ? 'w' : 'b'} - - 0 1` }
