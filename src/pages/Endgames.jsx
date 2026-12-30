import { useEffect, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import Board from '../components/Board.jsx'
import { Burst } from '../components/Alive.jsx'
import { ENDGAMES } from '../data/values.js'
import { useEngine } from '../lib/useEngine.js'
import { useProgress } from '../lib/progress.jsx'
import { play } from '../lib/sound.js'
import { Hub } from './Practice.jsx'

export default function Endgames() {
  const [e, setE] = useState(ENDGAMES[0]), [moves, setMoves] = useState([]), think = useEngine(), { progress, winEndgame } = useProgress(), run = useRef(0)
  const c = new Chess(e.fen); for (const m of moves) c.move(m)
  const me = e.goal === 'win' ? 'w' : 'b', count = Math.ceil(moves.length / 2), late = e.goal === 'draw' && count >= 20, end = c.isGameOver() || late, won = end && (e.goal === 'win' ? c.isCheckmate() && c.turn() !== me : !c.isCheckmate())
  const lost = e.goal === 'draw' && c.board().flat().some(p => p?.color === 'w' && 'qr'.includes(p.type))
  useEffect(() => { if (won) { play('win'); winEndgame(e.id) } else if (end) play('bad') }, [end])
  useEffect(() => { if (end || lost || c.turn() === me) return; const id = ++run.current; think(c.fen(), 'hard', c.history({ verbose: true }).map(m => m.before)).then(m => setTimeout(() => { if (id === run.current && m) push(m) }, 300)); return () => { run.current++ } }, [moves, e])
  const push = m => { const r = c.move({ from: m.from, to: m.to, promotion: m.promotion }); play(r.captured ? 'take' : 'move'); setMoves(x => [...x, r.san]) }
  const pick = x => { run.current++; setE(x); setMoves([]) }
  return <div className="page"><Hub /><header className="head"><h1>אימון סיומים</h1><p>{progress.wonEndgames.length} מתוך {ENDGAMES.length} הושלמו</p></header>
    <div className="split"><div className="stage"><Board fen={c.fen()} side={me} canMove={end || lost || c.turn() !== me ? null : me} onMove={(from, to, promotion) => push({ from, to, promotion })} last={c.history({ verbose: true }).at(-1)} /><Burst on={won} /></div>
      <div className="panel"><h2>{e.title}</h2><p>{e.goal === 'win' ? 'אתם לבן. תנו מט למחשב.' : 'אתם שחור. אל תתנו ללבן להכתיר במשך 20 מהלכים.'}</p><p className="note">{e.tip}</p>
        <div role="status">{won ? <p className="note good"><b>כל הכבוד!</b> סיימתם ב-{count} מהלכים.</p> : end ? <p className="note bad">{c.isStalemate() ? 'פט. למלך לא נשאר מהלך, וזה תיקו.' : 'תיקו. נסו שוב.'}</p> : lost ? <p className="note bad">הלבן הכתיר. נסו שוב.</p> : <p>מהלך {count + 1}</p>}</div>
        <div className="row"><button className="btn" onClick={() => pick(e)}>מחדש</button><button className="btn alt" disabled={moves.length < 2 || c.turn() !== me && !end} onClick={() => { run.current++; setMoves(m => m.slice(0, c.turn() === me ? -2 : -1)) }}>ביטול מהלך</button></div>
        <ul className="pick one">{ENDGAMES.map(x => <li key={x.id}><button aria-pressed={x === e} onClick={() => pick(x)}>{x.title}{progress.wonEndgames.includes(x.id) ? ' ✓' : ''}</button></li>)}</ul></div></div></div>
}
