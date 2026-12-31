import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Chess } from 'chess.js'
import Board from '../components/Board.jsx'
import Board3D from '../components/Board3D.jsx'
import Piece from '../components/Piece.jsx'
import { Burst } from '../components/Alive.jsx'
import { PREVIEW, useAuth } from '../lib/auth.jsx'
import { read, write } from '../lib/progress.jsx'
import { play } from '../lib/sound.js'
import { VIEW, first } from './Play.jsx'

const KEY = 'chess-academy-friend-games', lib = () => import('../lib/friend.js'), other = c => c === 'w' ? 'b' : 'w'
const OFF = 'המשחק מול חבר עוד לא זמין. נסו שוב מאוחר יותר.'
function Create() {
  const { user } = useAuth(), go = useNavigate(), [side, setSide] = useState('w'), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  async function make() {
    if (PREVIEW) return setErr('זו תצוגה מקדימה. המשחק מול חבר פועל באתר עצמו.')
    setBusy(true); setErr('')
    try { const host = side === '?' ? (Math.random() < 0.5 ? 'w' : 'b') : side, id = await (await lib()).create(host); write(KEY, { ...read(KEY, {}), [id]: host }); go('/friend/' + id) } catch { setErr(OFF); setBusy(false) }
  }
  return <div className="split invite"><div className="medal"><div className="duel"><Piece type="k" /><Piece type="k" color="b" /></div></div><div className="panel"><h2>מזמינים חבר</h2><ol className="how"><li>בוחרים צבע ויוצרים משחק.</li><li>שולחים את הקישור לחבר.</li><li>הוא פותח אותו, ומשחקים, כל אחד מהמכשיר שלו.</li></ol>
    <fieldset><legend>באיזה צבע תשחקו?</legend><div className="chips">{[['w', 'לבן'], ['b', 'שחור'], ['?', 'הפתעה']].map(([v, t]) => <button key={v} aria-pressed={side === v} onClick={() => setSide(v)}>{t}</button>)}</div></fieldset>
    {err && <p className="note bad" role="alert">{err}</p>}
    {user || PREVIEW ? <div className="row"><button className="btn" disabled={busy} onClick={make}>{busy ? 'רגע' : 'יוצרים קישור'}</button></div> : <><p>כדי ליצור משחק צריך להיות רשומים. החבר שמקבל את הקישור לא צריך להירשם.</p><div className="row"><Link className="btn" to="/auth" state={{ from: '/friend' }}>הרשמה או כניסה</Link></div></>}
    <p className="small"><Link to="/play">משחק נגד המחשב, או שניים על אותו מסך</Link></p></div></div>
}
function Table({ id }) {
  const [g, setG] = useState(undefined), [err, setErr] = useState(''), [me, setMe] = useState(() => read(KEY, {})[id]), [copied, setCopied] = useState(false), [sure, setSure] = useState(false), [view] = useState(first), api = useRef(), heard = useRef(null)
  useEffect(() => { let off = false, stop; lib().then(m => { if (off) return; api.current = m; stop = m.watch(id, setG, () => setErr(OFF)) }).catch(() => setErr(OFF)); return () => { off = true; stop?.() } }, [id])
  const c = useMemo(() => { const x = new Chess(); try { for (const m of g?.moves || []) x.move(m) } catch { /* מהלך פגום */ } return x }, [g?.moves.join(' ')]), hist = c.history({ verbose: true }), last = hist.at(-1), turn = c.turn()
  useEffect(() => { if (!g) return; const n = g.moves.length; if (heard.current != null && n > heard.current) { play(last?.captured ? 'take' : 'move'); if (c.isCheckmate()) setTimeout(() => play(turn === me ? 'bad' : 'win'), 250); else if (c.inCheck()) setTimeout(() => play('check'), 140) } heard.current = n }, [g?.moves.length])
  if (err) return <p className="note bad" role="alert">{err}</p>
  if (g === undefined) return <p className="wait">טוען את המשחק</p>
  if (g === null) return <div className="panel"><h2>המשחק לא נמצא</h2><p>בדקו שהקישור הועתק במלואו.</p><div className="row"><Link className="btn" to="/friend">משחק חדש</Link></div></div>
  const url = location.origin + location.pathname + '#/friend/' + id, enter = async () => { try { await api.current.join(id); const s = other(g.host); write(KEY, { ...read(KEY, {}), [id]: s }); setMe(s) } catch { setErr('לא הצלחנו להצטרף. ייתכן שמישהו כבר נכנס דרך הקישור.') } }
  const copy = async () => { try { await navigator.clipboard.writeText(url); setCopied(true) } catch { document.getElementById('link')?.select() } }
  if (!g.joined && !me) return <div className="panel"><h2>הוזמנתם למשחק!</h2><p>תשחקו בכלים ה{g.host === 'w' ? 'שחורים' : 'לבנים'}.</p><div className="row"><button className="btn" onClick={enter}>מצטרפים</button></div></div>
  const win = g.over || (c.isCheckmate() ? other(turn) : null), ended = win || c.isGameOver(), colour = x => x === 'w' ? 'הלבן' : 'השחור', View = view === '3d' ? Board3D : Board
  const move = (from, to, promotion) => { const x = new Chess(c.fen()), m = x.move({ from, to, promotion }); api.current.send(id, [...g.moves, m.san]).catch(() => setErr('המהלך לא נשלח. רעננו את העמוד ונסו שוב.')) }
  const status = win ? (me ? (win === me ? 'ניצחתם!' : 'החבר ניצח.') : colour(win) + ' ניצח.') + (g.over ? (win === me ? ' החבר נכנע.' : me ? ' נכנעתם.' : '') : ' מט!') : ended ? 'תיקו.' : !g.joined ? 'מחכים לחבר' : (c.inCheck() ? 'שח! ' : '') + (me ? (turn === me ? 'התור שלכם' : 'התור של החבר') : 'תור ' + colour(turn))
  return <div className={'split play ' + (view === '3d' ? 'deep' : '')}><div className="stage"><View fen={c.fen()} side={me || 'w'} canMove={g.joined && !ended && turn === me ? me : null} onMove={move} last={last} /><Burst on={!!win && win === me} /></div>
    <div className="panel"><p className={'status ' + (ended ? 'end' : '')} role="status">{status}</p>
      {!g.joined && <div className="share"><label>שלחו את הקישור לחבר<input id="link" dir="ltr" readOnly value={url} onFocus={e => e.target.select()} /></label><div className="row"><button className="btn" onClick={copy}>{copied ? 'הועתק' : 'העתקת הקישור'}</button>{navigator.share && <button className="btn alt" onClick={() => navigator.share({ title: 'משחק שחמט', text: 'בואו לשחק איתי שחמט', url }).catch(() => {})}>שיתוף</button>}</div><p>אפשר לסגור את העמוד ולחזור לאותו קישור מהמכשיר הזה.</p></div>}
      {!me && <p>אתם צופים במשחק. שני המקומות תפוסים.</p>}
      {me && g.joined && <p>אתם {me === 'w' ? 'לבן' : 'שחור'}.</p>}
      {!!hist.length && <div className="moves" tabIndex="0" aria-label="רשימת המהלכים"><ol dir="ltr">{hist.filter((_, i) => i % 2 === 0).map((m, i) => <li key={i}><i>{i + 1}.</i><span>{m.san}</span><span>{hist[i * 2 + 1]?.san}</span></li>)}</ol></div>}
      <div className="row">{ended ? <Link className="btn" to="/friend">משחק חדש</Link> : me && g.joined && !!hist.length && <button className="btn alt" onClick={() => sure ? api.current.resign(id, other(me)).catch(() => setErr(OFF)) : setSure(true)}>{sure ? 'בטוח? לחצו שוב לכניעה' : 'כניעה'}</button>}</div></div></div>
}
export default function Friend() {
  const { id } = useParams()
  return <div className="page"><header className="head"><h1>משחק מול חבר</h1><p>כל אחד מהמכשיר שלו, דרך קישור</p></header>{id ? <Table key={id} id={id} /> : <Create />}</div>
}
