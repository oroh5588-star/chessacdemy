import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Chess } from 'chess.js'
import Board from '../components/Board.jsx'
import Replay from '../components/Replay.jsx'
import Review from '../components/Review.jsx'
import { Burst } from '../components/Alive.jsx'
import { Star } from '../components/Piece.jsx'
import { doneMine, games, mine } from '../lib/diary.js'
import { useEngine } from '../lib/useEngine.js'
import { useProgress } from '../lib/progress.jsx'
import { play } from '../lib/sound.js'
import { rival } from '../data/rivals.js'

const LV = { easy: 'מחשב, קל', medium: 'מחשב, בינוני', hard: 'מחשב, קשה', grandmaster: 'מחשב, רב-אומן', friend: 'חבר לידי' }, RES = { win: 'ניצחון', loss: 'הפסד', draw: 'תיקו', duo: 'משחק לשניים' }
const name = (g, mode) => rival(g.level, mode)?.name || LV[g.level] || 'מחשב'
const pgn = g => { const c = new Chess(); for (const m of g.moves) c.move(m); const out = []; g.moves.forEach((m, i) => { if (i % 2 === 0) out.push(i / 2 + 1 + '.'); out.push(m) }); return out.join(' ') }
function Lessons({ think }) {
  const [list, setList] = useState(mine), [fen, setFen] = useState(() => (mine().find(p => !p.ok) || mine()[0])?.fen), p = list.find(x => x.fen === fen), [s, setS] = useState({ st: null }), { bonus } = useProgress()
  if (!p) return <div className="panel"><h2>כאן יופיעו חידות מהמשחקים שלכם</h2><p>שחקו נגד המחשב, ובסוף לחצו על "מה אפשר ללמוד מהמשחק הזה?". הרגעים שבהם היה מהלך טוב יותר יהפכו לחידות, ויחכו לכם כאן.</p><div className="row"><Link className="btn" to="/play">למשחק</Link></div></div>
  const open = f => { setFen(f); setS({ st: null }) }, side = fen.split(' ')[1]
  const move = async (from, to, promotion) => {
    const c = new Chess(fen), m = c.move({ from, to, promotion }); let ok = m.san === p.best; play(m.captured ? 'take' : 'move')
    setS({ st: 'wait', fen: c.fen(), last: m })
    if (!ok && !c.isCheckmate() && m.san !== p.played) { const a = await think(fen, 'scan'), b = c.isGameOver() ? { score: 0 } : await think(c.fen(), 'scan'); ok = a.score + b.score < 45 }
    if (c.isCheckmate()) ok = true
    play(ok ? 'good' : 'bad'); setS(ok ? { st: 'win', fen: c.fen(), last: m, same: m.san === p.best } : { st: 'no' }); if (ok) { doneMine(fen); bonus('mine-' + fen, 1); setList(mine()) }
  }
  const next = list.find(x => !x.ok && x.fen !== fen)
  return <div className="split"><div className="stage"><Board fen={s.fen || fen} side={side} canMove={s.st === 'win' || s.st === 'wait' || s.st === 'show' ? null : side} onMove={move} last={s.last} marks={s.st === 'show' ? { from: p.from, to: p.to } : null} /><Burst on={s.st === 'win'} /></div>
    <div className="panel"><h2>רגע מהמשחק שלכם</h2><p>במהלך {p.n} שיחקתם <bdi>{p.played}</bdi>. היה מהלך טוב יותר. מצאו אותו.</p><div role="status">{s.st === 'win' ? <p className="note good"><b>מצאתם!</b> {s.same ? 'זה גם המהלך של המחשב.' : <>זה טוב כמעט כמו <bdi>{p.best}</bdi>, המהלך של המחשב.</>}</p> : s.st === 'no' ? <p className="note bad">יש מהלך חזק יותר. נסו שוב.</p> : s.st === 'show' ? <p className="note">המהלך הטוב ביותר היה <bdi>{p.best}</bdi>.</p> : s.st === 'wait' && <p className="note">בודקים את המהלך</p>}</div>
      <div className="row">{next && <button className="btn" onClick={() => open(next.fen)}>לחידה הבאה</button>}{!['win', 'show', 'wait'].includes(s.st) && <button className="btn alt" onClick={() => setS({ st: 'show' })}>הצגת הפתרון</button>}{(s.st === 'win' || s.st === 'show') && <button className="btn alt" onClick={() => setS({ st: null })}>שוב</button>}</div>
      <ol className="grid">{list.map((x, i) => <li key={x.fen}><button aria-current={x.fen === fen ? 'true' : undefined} aria-label={`חידה ${i + 1}${x.ok ? ', נפתרה' : ''}`} onClick={() => open(x.fen)}>{x.ok ? <Star /> : i + 1}</button></li>)}</ol></div></div>
}
function Past({ think }) {
  const { mode } = useProgress()
  const [list] = useState(games), [at, setAt] = useState(null), [rev, setRev] = useState(false), [ok, setOk] = useState(false), g = list[at]
  if (!list.length) return <div className="panel"><h2>עוד אין משחקים שמורים</h2><p>כל משחק שתסיימו נגד המחשב, או עם חבר על אותו מסך, יישמר כאן. אפשר יהיה לעבור עליו מהלך אחרי מהלך.</p><div className="row"><Link className="btn" to="/play">למשחק</Link></div></div>
  if (g) return <><p className="small"><button className="link" onClick={() => { setAt(null); setRev(false); setOk(false) }}>לכל המשחקים</button></p><Replay moves={g.list || (g.list = g.moves.map(san => ({ san, text: '' })))} side={g.side} intro={<><h2>{name(g, mode)}: {RES[g.res]}</h2><p>לחצו על "הבא", או על אחד המהלכים.</p></>} /><div className="row">{g.res !== 'duo' && !rev && <button className="btn" onClick={() => setRev(true)}>מה אפשר ללמוד מהמשחק הזה?</button>}<button className="btn alt" onClick={() => navigator.clipboard?.writeText(pgn(g)).then(() => setOk(true), () => {})}>{ok ? 'המשחק הועתק' : 'העתקת המשחק ככתב'}</button></div>{rev && <Review moves={g.moves} side={g.side} think={think} />}</>
  return <ul className="past">{list.map((g, i) => <li key={g.d}><button onClick={() => setAt(i)}><b className={g.res}>{RES[g.res]}</b><span>{name(g, mode)}</span><span>{Math.ceil(g.moves.length / 2)} מהלכים</span><time>{new Date(g.d).toLocaleDateString('he-IL')}</time></button></li>)}</ul>
}
export default function Diary() {
  const [tab, setTab] = useState('mine'), think = useEngine()
  return <div className="page"><header className="head"><h1>היומן שלי</h1><p>המשחקים והטעויות שלכם הופכים לשיעור פרטי</p></header>
    <div className="tabs" role="group" aria-label="מה להציג"><button aria-pressed={tab === 'mine'} onClick={() => setTab('mine')}>חידות מהמשחקים</button><button aria-pressed={tab === 'past'} onClick={() => setTab('past')}>המשחקים שלי</button></div>
    {tab === 'mine' ? <Lessons think={think} /> : <Past think={think} />}<p className="small">היומן נשמר רק במכשיר הזה.</p></div>
}
