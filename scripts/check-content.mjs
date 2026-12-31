// בודק שכל התוכן חוקי: מהלכי המשחקים והפתיחות, פתרונות החידות וסימוני השיעורים.
import { STORIES } from '../src/data/stories.js'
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
import { hunts, solve, danger } from '../src/lib/hunt.js'
import { PLANS } from '../src/data/plans.js'
import { REAL, STRUCTURES } from '../src/data/lab.js'
let bad = 0
const fail = (...a) => { bad++; console.log('✗', ...a) }
for (const f of FILMS) { const c = new Chess(); try { for (const s of f.scenes) { if (s.set) c.load(s.set, { skipValidation: true }); if (s.move) { const m = step(c, s.move); if (m.san !== s.move) fail('סרט', f.id, 'כתיב', m.san) } } } catch (e) { fail('סרט', f.id, e.message) } }
for (const [set, items, parts] of [[PRO.FILM, FILMS, f => f.scenes], [PRO.LESSON, Object.values(LESSONS).flat(), l => l.content]]) for (const [id, t] of Object.entries(set)) { const x = items.find(i => i.id === id); if (!x) fail('נוסח מבוגרים', id, 'לא קיים'); else if (t.length > 1 && t.length !== parts(x).length + 1) fail('נוסח מבוגרים', id, t.length - 1, 'מתוך', parts(x).length) }
for (const l of Object.values(LESSONS).flat()) {
  const p = PLANS[l.id]; if (!p) { fail('מערך שיעור חסר', l.id); continue }
  const at = (fen, u) => { const c = new Chess(fen); c.move({ from: u.slice(0, 2), to: u.slice(2, 4) }); return c }
  try { p.do[2].split(' ').forEach(u => at(p.do[0], u)); at(p.slip[0], p.slip[1]) } catch (e) { fail('מערך שיעור', l.id, e.message) }
  if (p.do.length !== 5 || p.slip.length !== 3 || p.quiz[1].length !== 3 || p.yes.length !== 3 || p.sum.length !== 3 || !p.goal) fail('מערך שיעור לא שלם', l.id)
}
for (const l of hunts()) if (solve(l) !== l.best || danger(l).some(s => s === l.from || l.stars.includes(s)) || new Set([l.from, ...l.stars, ...l.walls]).size !== 1 + l.stars.length + l.walls.length) fail('ציד הכוכבים', l.id)
for (const s of STRUCTURES) try { new Chess(s.fen).move({ from: s.move.slice(0, 2), to: s.move.slice(2) }) } catch (x) { fail('מבנה', s.id, x.message) }
for (const [id, n] of REAL) if (!(GAMES.find(g => g.id === id)?.moves.length >= n)) fail('עמדת ניסוי', id)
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
for (const s of STORIES) s.pages.forEach((p, i) => p[1].forEach(f => { try { new Chess(f) } catch (e) { fail('סיפור', s.id, i + 1, e.message) } }))
console.log(bad ? bad + ' בעיות' : 'כל התוכן תקין: ' + PUZZLES.length + ' חידות, ' + GAMES.length + ' משחקים, ' + OPENINGS.length + ' פתיחות')
process.exit(bad ? 1 : 0)
