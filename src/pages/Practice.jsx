import { useEffect, useMemo, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import Board from '../components/Board.jsx'
import Piece, { Star } from '../components/Piece.jsx'
import { LEVELS } from '../data/levels.js'
import { PUZZLES } from '../data/puzzles.js'
import { useProgress } from '../lib/progress.jsx'
import { missed } from '../lib/habit.js'
import { usePuzzle } from '../lib/usePuzzle.js'
import { Burst } from '../components/Alive.jsx'

export const Hub = () => <nav className="hub" aria-label="סוגי אימון">{[['/practice', 'חידות', 'q'], ['/rush', 'חידות על זמן', 'n'], ['/endgames', 'אימון סיומים', 'r'], ['/stars', 'ציד הכוכבים', 'b']].map(([to, t, p]) => <NavLink key={to} to={to} className=""><Piece type={p} />{t}</NavLink>)}</nav>

export default function Practice() {
  const { state } = useLocation(), { progress } = useProgress(), solved = id => progress.solvedPuzzles.includes(id)
  const [level, setLevel] = useState(state?.again && missed().length ? 'again' : 'all'), [id, setId] = useState(() => state?.id || (state?.again && PUZZLES.find(p => missed().includes(p.id))?.id) || PUZZLES.find(p => !solved(p.id))?.id || PUZZLES[0].id)
  const [again, setAgain] = useState(missed)
  const list = useMemo(() => level === 'again' ? PUZZLES.filter(p => again.includes(p.id)) : level === 'all' ? PUZZLES : PUZZLES.filter(p => p.level === level), [level, again])
  const p = PUZZLES.find(x => x.id === id), { st, over, side, reset, show, board } = usePuzzle(p), [hint, setHint] = useState(false)
  useEffect(() => setHint(false), [id])
  useEffect(() => { if (level === 'again' && st === null) setAgain(missed()) }, [id])
  const next = () => { if (level === 'again') { const l = PUZZLES.filter(x => missed().includes(x.id)), at = l.find(x => x.id > id) || l[0]; setAgain(missed()); if (at) setId(at.id); else setLevel('all'); return } const i = list.findIndex(x => x.id === id); setId((list.slice(i + 1).find(x => !solved(x.id)) || list[(i + 1) % list.length]).id) }
  const total = Math.ceil(p.solution.length / 2)
  return <div className="page"><Hub /><header className="head"><h1>חידות</h1><p>{progress.solvedPuzzles.filter(x => PUZZLES.some(q => q.id === x)).length} מתוך {PUZZLES.length} נפתרו</p></header>
    <div className="chips">{[{ id: 'all', title: 'הכול' }, ...LEVELS].map(l => <button key={l.id} aria-pressed={level === l.id} onClick={() => { setLevel(l.id); if (l.id !== 'all') setId((PUZZLES.find(x => x.level === l.id && !solved(x.id)) || PUZZLES.find(x => x.level === l.id)).id) }}>{l.title}</button>)}{!!missed().length && <button aria-pressed={level === 'again'} onClick={() => { const l = missed(); setAgain(l); setLevel('again'); setId(PUZZLES.find(x => l.includes(x.id)).id) }}>חזרה על טעויות ({missed().length})</button>}</div>
    <div className="split"><div className="stage"><Board {...board} /><Burst on={st === 'win'} /></div>
      <div className="panel"><h2>{p.title}</h2><p className="ask">{side === 'w' ? 'הלבן' : 'השחור'} בתור. {total > 1 ? `מצאו את הרצף (${total} מהלכים שלכם).` : 'מצאו את המהלך הטוב ביותר.'}</p>
        <div role="status">{st === 'win' && <p className="note good"><b>נכון!</b> {p.explanation}</p>}{st === 'no' && <p className="note bad">זה לא המהלך. נסו שוב.</p>}{st === 'go' && <p className="note good">מצוין, ממשיכים.</p>}{st === 'show' && <p className="note"><b>הפתרון:</b> <bdi>{p.solution.join(' ')}</bdi>. {p.explanation}</p>}{hint && st !== 'win' && st !== 'show' && <p className="note">{p.hint}</p>}</div>
        <div className="row"><button className="btn" onClick={next}>לחידה הבאה</button>{st !== 'win' && st !== 'show' && <button className="btn alt" onClick={() => setHint(true)} disabled={hint}>רמז</button>}{hint && st !== 'win' && st !== 'show' && <button className="btn alt" onClick={show}>הצגת הפתרון</button>}{(st === 'win' || st === 'show') && <button className="btn alt" onClick={reset}>שוב</button>}</div>
        <ol className="grid">{list.map(x => <li key={x.id}><button aria-current={x.id === id ? 'true' : undefined} aria-label={x.title + (solved(x.id) ? ', נפתרה' : '')} onClick={() => setId(x.id)}>{solved(x.id) ? <Star /> : list.indexOf(x) + 1}</button></li>)}</ol></div></div>
  </div>
}
