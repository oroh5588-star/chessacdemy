// פותר מטים מדויק: בודק את כל האפשרויות, בלי הערכות. משמש את סדנת החידות.
import { Chess } from 'chess.js'
import { Position } from './engine.js'
const NAME = s => 'abcdefgh'[s & 7] + (8 - (s >> 4)), out = m => ({ from: NAME(m.f), to: NAME(m.t), promotion: m.pr ? ' nbrq'[m.pr - 1] : undefined })
const forced = (p, n) => { // התור של המגן: האם כל תשובה מובילה למט תוך n מהלכים נוספים
  const l = p.legal(); if (!l.length) return p.inCheck()
  if (!n) return false
  for (const m of l) { p.make(m); const ok = wins(p, n, true).length; p.undo(m); if (!ok) return false }
  return true
}
function wins(p, n, one) {
  const res = []
  for (const m of p.legal()) { p.make(m); const ok = forced(p, n - 1); p.undo(m); if (ok) { res.push(m); if (one) break } }
  return res
}
export const mates = (fen, n) => wins(new Position(fen), n).map(out)
// כמה מהלכים צריך למט (1 או 2), ובכמה דרכים אפשר לפתוח
export function solve(fen) { for (const n of [1, 2]) { const l = mates(fen, n); if (l.length) return { n, first: l } } return null }
// התשובה שמחזיקה הכי הרבה: עדיף מהלך שמשאיר למתקיף דרך אחת בלבד
export function defend(fen) {
  const p = new Position(fen); let best = null, min = Infinity
  for (const m of p.legal()) { p.make(m); const k = wins(p, 1).length; p.undo(m); if (k < min) { min = k; best = m } }
  return best && out(best)
}
// חידה בתוך קישור: העמדה והתור, בלי שמות ובלי טקסט חופשי
export const pack = fen => { const [b, s] = fen.split(' '); return b.replaceAll('/', '_') + '.' + s }
export function unpack(code) { const [b = '', s = 'w'] = String(code).split('.'); return `${b.replaceAll('_', '/')} ${s === 'b' ? 'b' : 'w'} - - 0 1` }
export function wrong(fen) { // למה העמדה לא חוקית, או null
  const [b, s] = fen.split(' '), n = c => b.split(c).length - 1
  if (n('K') !== 1 || n('k') !== 1) return 'צריך מלך אחד לכל צד.'
  if (/[pP]/.test(b.split('/')[0] + b.split('/')[7])) return 'רגלי לא יכול לעמוד בשורה הראשונה או האחרונה.'
  if (n('P') > 8 || n('p') > 8) return 'לכל צד יש עד שמונה רגלים.'
  if ((b.match(/[A-Z]/g) || []).length > 16 || (b.match(/[a-z]/g) || []).length > 16) return 'לכל צד יש עד 16 כלים.'
  try { new Chess(fen) } catch { return 'העמדה הזאת לא חוקית.' }
  const p = new Position(fen); if (p.inCheck(-p.side)) return `המלך ה${s === 'w' ? 'שחור' : 'לבן'} כבר מאוים, אבל התור של היריב. הזיזו כלי או החליפו תור.`
  return null
}
