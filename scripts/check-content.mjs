// בודק שכל התוכן חוקי: מהלכי המשחקים והפתיחות, פתרונות החידות וסימוני השיעורים.
import { Chess } from 'chess.js'
import { PUZZLES } from '../src/data/puzzles.js'
import { GAMES } from '../src/data/games.js'
import { OPENINGS } from '../src/data/openings.js'
import { LESSONS } from '../src/data/lessons.js'
import { search, Position } from '../src/lib/engine.js'
import { QUESTS } from '../src/data/kids.js'
import { reach } from '../src/lib/reach.js'
import { FILMS, step } from '../src/data/films.js'
import { ENDGAMES } from '../src/data/values.js'
import { TRAPS } from '../src/data/traps.js'
import { PRO } from '../src/data/pro.js'
let bad = 0
const fail = (...a) => { bad++; console.log('✗', ...a) }
for (const f of FILMS) { const c = new Chess(); try { for (const s of f.scenes) { if (s.set) c.load(s.set, { skipValidation: true }); if (s.move) { const m = step(c, s.move); if (m.san !== s.move) fail('סרט', f.id, 'כתיב', m.san) } } } catch (e) { fail('סרט', f.id, e.message) } }
for (const [set, items, parts] of [[PRO.FILM, FILMS, f => f.scenes], [PRO.LESSON, Object.values(LESSONS).flat(), l => l.content]]) for (const [id, t] of Object.entries(set)) { const x = items.find(i => i.id === id); if (!x) fail('נוסח מבוגרים', id, 'לא קיים'); else if (t.length > 1 && t.length !== parts(x).length + 1) fail('נוסח מבוגרים', id, t.length - 1, 'מתוך', parts(x).length) }
for (const e of ENDGAMES) try { new Chess(e.fen) } catch (x) { fail('סיום', e.id, x.message) }
for (const p of PUZZLES) {
  if (p.id > 100) { try { const c = new Chess(p.fen); for (const m of p.solution) c.move(m); if (!c.isCheckmate() || c.history().join() !== p.solution.join()) fail('חידה', p.id) } catch (e) { fail('חידה', p.id, e.message) } continue }
  try {
    const c = new Chess(p.fen), best = search(p.fen, { depth: 8, ms: 700 })
    const mates = c.moves().filter(m => m.endsWith('#')).length
    const first = c.move(p.solution[0])
    if (first.from !== best.from || first.to !== best.to) fail('חידה', p.id, p.title, 'המנוע מעדיף', best)
    if (first.san.endsWith('#') && mates !== 1) fail('חידה', p.id, 'יש', mates, 'מטים')
    for (const m of p.solution.slice(1)) c.move(m)
    if (c.history().join() !== p.solution.join()) fail('חידה', p.id, 'כתיב', c.history())
  } catch (e) { fail('חידה', p.id, p.title, e.message) }
}
for (const [kind, list, key] of [['משחק', GAMES, 'moves'], ['פתיחה', OPENINGS, 'steps'], ['מלכודת', TRAPS, 'moves']]) for (const g of list) {
  const c = new Chess()
  try { for (const m of g[key]) { const r = c.move(m.san); if (r.san !== m.san) fail(kind, g.id, 'כתיב', m.san, r.san) } } catch (e) { fail(kind, g.id, e.message) }
}
const sq = n => (8 - +n[1]) * 16 + n.charCodeAt(0) - 97
for (const [k, ls] of Object.entries(LESSONS)) for (const l of ls) l.content.forEach((s, i) => {
  const f = (s.fen || l.fen).split(' '), h = s.highlight; if (!h?.from) return
  const probe = new Position(f.join(' ')), piece = probe.b[sq(h.from)]
  if (!piece) { fail('שיעור', k, l.id, i + 1, 'אין כלי ב-' + h.from); return }
  const pos = new Position([f[0], piece > 0 ? 'w' : 'b', f[2], '-'].join(' '))
  const to = pos.moves(false).filter(m => m.f === sq(h.from)).map(m => m.t)
  for (const t of [h.to, h.to2]) if (t && !to.includes(sq(t))) fail('שיעור', k, l.id, i + 1, h.from + '→' + t, 'לא מהלך אפשרי')
})
for (const [id, q] of Object.entries(QUESTS)) {
  let todo = [[q.from, q.stars]], win = false; const seen = new Set()
  while (todo.length && !win) { const next = []; for (const [s, l] of todo) for (const t of reach(q.piece, s, l)) { const r = l.filter(x => x !== t), k = t + r; if (!r.length) win = true; if (!seen.has(k)) { seen.add(k); next.push([t, r]) } } todo = next }
  if (!win) fail('משחק כוכבים', id, 'לא פתיר')
}
console.log(bad ? bad + ' בעיות' : 'כל התוכן תקין: ' + PUZZLES.length + ' חידות, ' + GAMES.length + ' משחקים, ' + OPENINGS.length + ' פתיחות')
process.exit(bad ? 1 : 0)
