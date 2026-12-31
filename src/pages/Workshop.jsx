import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Chess } from 'chess.js'
import Board, { parseFen } from '../components/Board.jsx'
import Pad from '../components/Pad.jsx'
import Piece, { NAMES } from '../components/Piece.jsx'
import { Burst } from '../components/Alive.jsx'
import { ONE, TWO } from '../data/mates.js'
import { PREVIEW } from '../lib/auth.jsx'
import { dropMade, made, saveMade } from '../lib/diary.js'
import { defend, mates, pack, solve, unpack, wrong } from '../lib/mate.js'
import { useProgress } from '../lib/progress.jsx'
import { play } from '../lib/sound.js'

const toFen = (m, side) => { let s = ''; for (let r = 8; r; r--) { let e = 0; for (const c of 'abcdefgh') { const p = m[c + r]; if (!p) e++; else { if (e) s += e; e = 0; s += p.color === 'w' ? p.type.toUpperCase() : p.type } } if (e) s += e; if (r > 1) s += '/' } return `${s} ${side} - - 0 1` }
const EMPTY = '4k3/8/8/8/8/8/8/4K3 w - - 0 1', words = n => n === 1 ? 'מט במהלך אחד' : 'מט בשני מהלכים'
export const linkOf = code => location.origin + location.pathname + '#/puzzle/' + code
export default function Workshop() {
  const [map, setMap] = useState(() => parseFen(EMPTY)), [side, setSide] = useState('w'), [tool, setTool] = useState(['q', 'w']), [res, setRes] = useState(null), [list, setList] = useState(made), [ok, setOk] = useState(null)
  const fen = toFen(map, side), bad = useMemo(() => wrong(fen), [fen]), code = pack(fen), nav = useNavigate()
  const set = m => { setMap(m); setRes(null) }
  const tap = s => { const m = { ...map }; const p = m[s]; if (!tool || (p && p.type === tool[0] && p.color === tool[1])) delete m[s]; else { if (tool[0] === 'k') for (const x in m) if (m[x].type === 'k' && m[x].color === tool[1]) delete m[x]; m[s] = { type: tool[0], color: tool[1] } } play(p ? 'take' : 'move'); set(m) }
  const load = f => { set(parseFen(f)); setSide(f.split(' ')[1]) }
  const idea = () => { const l = Math.random() < 0.6 ? ONE : TWO; load(l[Math.floor(Math.random() * l.length)][0]) }
  const check = () => { const r = solve(fen); setRes(r || 'none'); play(r ? 'good' : 'bad'); if (r) { saveMade({ code, n: r.n }); setList(made()) } }
  const share = async c => { const url = linkOf(c); try { if (navigator.share) await navigator.share({ title: 'חידת שחמט בשבילכם', url }); else { await navigator.clipboard.writeText(url); setOk(c) } } catch { /* המשתמש ביטל */ } }
  return <div className="page"><header className="head"><h1>סדנת החידות</h1><p>בונים עמדה, המחשב בודק שהיא פתירה, ושולחים בקישור.</p></header>
    <div className="split"><div className="stage"><Pad label="הלוח של הסדנה" onTap={tap} cell={s => ({ p: map[s] ? [map[s].type, map[s].color] : null })} /></div>
      <div className="panel"><h2>בוחרים כלי ומניחים על הלוח</h2>
        <div className="kit">{['w', 'b'].map(c => <div key={c}>{['k', 'q', 'r', 'b', 'n', 'p'].map(t => <button key={t} aria-label={`${NAMES[t]} ${c === 'w' ? 'לבן' : 'שחור'}`} aria-pressed={!!tool && tool[0] === t && tool[1] === c} onClick={() => setTool([t, c])}><Piece type={t} color={c} /></button>)}</div>)}</div>
        <div className="chips"><button aria-pressed={!tool} onClick={() => setTool(null)}>מחק</button><button aria-pressed={side === 'w'} onClick={() => { setSide('w'); setRes(null) }}>תור הלבן</button><button aria-pressed={side === 'b'} onClick={() => { setSide('b'); setRes(null) }}>תור השחור</button></div>
        <div role="status">{bad ? <p className="note">{bad}</p> : res === 'none' ? <p className="note bad">ל{side === 'w' ? 'לבן' : 'שחור'} אין כאן מט בתוך שני מהלכים. נסו להוסיף כלי תוקף או לסגור למלך את דרך הבריחה.</p> : res ? <p className="note good"><b>יש חידה: {words(res.n)}.</b> {res.first.length === 1 ? 'יש רק מהלך פותח אחד. בדיוק כמו חידה של אלופים!' : `יש ${res.first.length} מהלכים שפותחים נכון. חידה עם פתרון יחיד יפה עוד יותר.`}</p> : <p className="note">העמדה חוקית. עכשיו בודקים אם יש בה מט.</p>}</div>
        <div className="row">{res && res !== 'none' ? <><button className="btn" onClick={() => share(code)}>{ok === code ? 'הקישור הועתק' : 'שליחה לחבר'}</button><button className="btn alt" onClick={() => nav('/puzzle/' + code)}>לנסות בעצמי</button></> : <button className="btn" disabled={!!bad} onClick={check}>בדיקת החידה</button>}</div>
        {PREVIEW && res && res !== 'none' && <p className="small">בתצוגה המקדימה הקישור לא נפתח אצל אחרים. באתר עצמו הוא יעבוד.</p>}
        <p className="small"><button className="link" onClick={idea}>תנו לי רעיון</button><button className="link" onClick={() => load(EMPTY)}>לוח ריק</button></p></div></div>
    {!!list.length && <section><h2>החידות שבניתי</h2><ul className="shots">{list.map(p => <li key={p.code}><button className="shot" onClick={() => { load(unpack(p.code)); scrollTo({ top: 0, behavior: 'smooth' }) }} aria-label="פתיחה בסדנה"><Board fen={unpack(p.code)} label={words(p.n)} /></button><b>{words(p.n)}</b><p className="small"><button className="link" onClick={() => share(p.code)}>{ok === p.code ? 'הועתק' : 'שליחה'}</button><Link className="link" to={'/puzzle/' + p.code}>פתרון</Link><button className="link" onClick={() => { dropMade(p.code); setList(made()) }}>מחיקה</button></p></li>)}</ul></section>}</div>
}

// חידה שהגיעה בקישור
export function Shared() {
  const { code } = useParams(); return <Solve key={code} code={code} />
}
function Solve({ code }) {
  const start = unpack(code), info = useMemo(() => { try { return wrong(start) ? null : solve(start) } catch { return null } }, [start]), side = start.split(' ')[1], { bonus } = useProgress()
  const [s, setS] = useState({ fen: start, n: info?.n, st: null, last: null }), [show, setShow] = useState(false)
  if (!info) return <div className="page"><header className="head"><h1>החידה לא נפתחה</h1></header><p>הקישור לא שלם, או שהעמדה לא חוקית. בקשו מהחבר לשלוח שוב.</p><p><Link className="btn" to="/workshop">לסדנת החידות</Link></p></div>
  const reset = () => setS({ fen: start, n: info.n, st: null, last: null })
  const move = (from, to, promotion) => {
    if (!mates(s.fen, s.n).some(m => m.from === from && m.to === to && (m.promotion || undefined) === promotion)) { play('bad'); setS({ ...s, st: 'no' }); return }
    const c = new Chess(s.fen), m = c.move({ from, to, promotion }); play(m.captured ? 'take' : 'move')
    if (c.isCheckmate()) { setS({ fen: c.fen(), n: 0, st: 'win', last: m }); setTimeout(() => play('win'), 160); bonus('puz-' + code, 1); return }
    setS({ fen: c.fen(), n: s.n, st: 'wait', last: m })
    setTimeout(() => { const d = c.move(defend(c.fen())); play('move'); setS({ fen: c.fen(), n: s.n - 1, st: 'go', last: d }) }, 700)
  }
  const first = info.first[0]
  return <div className="page"><header className="head"><h1>חידה בשבילכם</h1><p>{words(info.n)}</p></header>
    <div className="split"><div className="stage"><Board fen={s.fen} side={side} canMove={s.st === 'win' || s.st === 'wait' ? null : side} onMove={move} last={s.last} marks={show && s.fen === start ? { from: first.from, to: first.to } : null} /><Burst on={s.st === 'win'} /></div>
      <div className="panel"><h2>{side === 'w' ? 'הלבן' : 'השחור'} בתור. {words(info.n)}.</h2><p>החידה הזאת נבנתה בסדנת החידות, והמחשב בדק שיש לה פתרון.</p>
        <div role="status">{s.st === 'win' ? <p className="note good"><b>מט! פתרתם.</b> עכשיו תורכם לשלוח חידה בחזרה.</p> : s.st === 'no' ? <p className="note bad">זה לא מוביל למט {s.n === 1 ? 'במהלך אחד' : 'בשני מהלכים'}. נסו שוב.</p> : s.st === 'go' ? <p className="note good">מצוין. עכשיו המט.</p> : null}</div>
        <div className="row"><Link className="btn" to="/workshop">לבנות חידה משלי</Link>{s.st !== 'win' && <button className="btn alt" onClick={() => { reset(); setShow(true) }}>רמז</button>}{s.last && <button className="btn alt" onClick={reset}>מההתחלה</button>}</div></div></div></div>
}
