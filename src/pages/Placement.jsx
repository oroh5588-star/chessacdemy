import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Chess } from 'chess.js'
import Board from '../components/Board.jsx'
import { Burst } from '../components/Alive.jsx'
import Piece from '../components/Piece.jsx'
import { LEVELS, lessonsOf } from '../data/levels.js'
import { PLANS, shuffled } from '../data/plans.js'
import { useProgress, write } from '../lib/progress.jsx'
import { play } from '../lib/sound.js'

// שלוש משימות לכל רמה. מי שטועה בשתיים, מתחיל ברמה הזאת
const TASKS = [['?bishop', 'knight-horse', 'check-and-checkmate'], ['tactical-fork-double-attack', 'back-rank-mate', 'skewer'], ['deflection-decoy', 'pawn-structure-and-outpost', 'lucena-bridge'], ['smothered-mate-pattern', 'endgame-passed-pawn-and-opposition', 'philidor-defense-endgame']]
const Move = ({ plan, done }) => { const [fen, , good] = plan.do, side = fen.split(' ')[1]; return <Board fen={fen} side={side} canMove={side} onMove={(a, b) => { const c = new Chess(fen); c.move({ from: a, to: b, promotion: 'q' }); done(good.split(' ').includes(a + b) || c.isCheckmate()) }} label="משימה במבחן" /> }
export default function Placement() {
  const { kids, mode } = useProgress(), top = kids ? 3 : 4, [tier, setTier] = useState(0), [k, setK] = useState(0), [miss, setMiss] = useState(0), [res, setRes] = useState(null), [on, setOn] = useState(false)
  const id = TASKS[tier][k], text = id[0] === '?', plan = PLANS[text ? id.slice(1) : id], finish = t => { setRes(t); write('chess-academy-level', LEVELS[t].id); play('win') }
  function done(ok) {
    play(ok ? 'good' : 'move'); const m = miss + !ok
    if (m > 1) return finish(tier)
    if (k < 2) { setK(k + 1); setMiss(m); return }
    if (tier === top - 1) return finish(tier); setTier(tier + 1); setK(0); setMiss(0)
  }
  const l = LEVELS[res ?? 0], start = lessonsOf(l.id, mode)[0]
  return <div className="page"><header className="head"><h1>מאיפה מתחילים?</h1><p>מבחן קצר שמוצא את הרמה שלכם</p></header>
    {res != null ? <div className="split finish"><div className="panel"><h2>הרמה שמתאימה לכם: {l.title}</h2><p>{l.sub}. {res === 0 ? 'נתחיל מהיסודות, צעד אחרי צעד.' : 'את הרמות הקודמות אפשר לדלג, או לחזור אליהן מתי שרוצים.'}{l.locked && ' הרמה הזאת נפתחת בהרשמה חינם.'}</p><div className="row"><Link className="btn" to={`/lesson/${l.id}/${start.id}`}>לשיעור הראשון: {start.title}</Link><button className="btn alt" onClick={() => { setRes(null); setTier(0); setK(0); setMiss(0) }}>מבחן חוזר</button></div></div><div className="medal"><Burst on /><Piece type={l.piece} /></div></div>
      : !on ? <div className="split finish"><div className="panel"><h2>כמה משימות על הלוח</h2><p>המשימות נעשות קשות יותר ככל שמתקדמים. לא יודעים? אפשר לדלג. בסוף תקבלו המלצה מאיפה להתחיל.</p><div className="row"><button className="btn" onClick={() => setOn(true)}>מתחילים</button><Link className="btn alt" to="/">אני רוצה להתחיל מההתחלה</Link></div></div><div className="medal"><Piece type="n" /></div></div>
        : <div className="split"><div className="stage" key={id}>{text ? <Board fen="4k3/8/8/8/2B5/8/8/4K3 w - - 0 1" /> : <Move plan={plan} done={done} />}</div><div className="panel"><p>משימה {tier * 3 + k + 1}</p><h2 className="task">{text ? plan.quiz[0] : plan.do[1]}</h2>{text && <div className="ask-q"><div>{shuffled(id, plan.quiz[1]).map(a => <button key={a} onClick={() => done(a === plan.quiz[1][0])}>{a}</button>)}</div></div>}<div className="row"><button className="btn alt" onClick={() => done(false)}>אני לא יודע, הלאה</button></div></div></div>}</div>
}
