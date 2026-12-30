// משבצות שכלי יכול להגיע אליהן במשחק הכוכבים
export const F = 'abcdefgh', D = [[1, 1], [1, -1], [-1, 1], [-1, -1]], L = [[1, 0], [-1, 0], [0, 1], [0, -1]], N = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]
const at = (x, y) => x >= 0 && x < 8 && y >= 1 && y <= 8 ? F[x] + y : null
export function reach(t, s, stars) {
  const x = F.indexOf(s[0]), y = +s[1], out = []
  if (t === 'p') {
    const a = at(x, y + 1); if (a && !stars.includes(a)) { out.push(a); const b = at(x, y + 2); if (y === 2 && !stars.includes(b)) out.push(b) }
    for (const d of [-1, 1]) { const c = at(x + d, y + 1); if (stars.includes(c)) out.push(c) }
  } else if (t === 'n' || t === 'k') for (const [a, b] of t === 'n' ? N : [...D, ...L]) { const c = at(x + a, y + b); if (c) out.push(c) }
  else for (const [a, b] of t === 'b' ? D : t === 'r' ? L : [...D, ...L]) for (let i = 1, c; (c = at(x + a * i, y + b * i)); i++) { out.push(c); if (stars.includes(c)) break }
  return out
}
