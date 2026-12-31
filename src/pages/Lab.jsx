import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Chess } from 'chess.js'
import Board from '../components/Board.jsx'
import Pad, { squares } from '../components/Pad.jsx'
import Piece, { NAMES } from '../components/Piece.jsx'
import { GAMES } from '../data/games.js'
import { PLAN, REAL, STRUCTURES, STUDIES } from '../data/lab.js'
import { read, useProgress, write } from '../lib/progress.jsx'
import { play } from '../lib/sound.js'

const Src = ({ to: [t, u] }) => <a href={u} target="_blank" rel="noopener noreferrer">{t}</a>
function Structures() {
  const [x, setX] = useState(STRUCTURES[0]), [st, setSt] = useState(null), { bonus } = useProgress(), from = x.move.slice(0, 2), to = x.move.slice(2), done = st === 'ok' || st === 'show'
  const c = new Chess(x.fen), last = done ? c.move({ from, to }) : null
  return <><div className="chips">{STRUCTURES.map(s => <button key={s.id} aria-pressed={s === x} onClick={() => { setX(s); setSt(null) }}>{s.name}</button>)}</div>
    <div className="split"><div className="stage"><Board key={x.id} fen={c.fen()} side={x.side} canMove={done ? null : x.side} last={last} onMove={(f, t) => { const ok = f === from && t === to; play(ok ? 'good' : 'bad'); setSt(ok ? 'ok' : 'no'); if (ok) bonus('str-' + x.id, 1) }} label={x.name} /></div>
      <div className="panel"><h2>{x.name}</h2><p>מופיע ב{x.from}. על הלוח רק השלד: הרגלים והמלכים.</p>
        <div role="status">{done ? <p className="note good"><b><bdi>{last.san}</bdi> היא הפריצה האופיינית.</b> במשחק אמיתי מכינים אותה קודם, ומשחקים אותה כשהכלים מוכנים.</p> : st === 'no' ? <p className="note bad">זו לא הפריצה שמגדירה את המבנה. קראו שוב את התוכנית של {x.side === 'w' ? 'הלבן' : 'השחור'}.</p> : <p className="note">איזו פריצת רגלים מגדירה את התוכנית של {x.side === 'w' ? 'הלבן' : 'השחור'}? שחקו אותה על הלוח.</p>}</div>
        <dl className="plans"><div><dt>תוכנית הלבן</dt><dd>{x.white}</dd></div><div><dt>תוכנית השחור</dt><dd>{x.black}</dd></div><div><dt>טעות נפוצה</dt><dd>{x.slip}</dd></div></dl>
        <div className="row">{!done ? <button className="btn alt" onClick={() => setSt('show')}>הצגת הפריצה</button> : <button className="btn" onClick={() => { setX(STRUCTURES[(STRUCTURES.indexOf(x) + 1) % STRUCTURES.length]); setSt(null) }}>למבנה הבא</button>}</div><p className="small">להרחבה: <Src to={x.src} /></p></div></div></>
}
const mix = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1])
function real() {
  const [id, n] = REAL[Math.floor(Math.random() * REAL.length)], g = GAMES.find(x => x.id === id), c = new Chess()
  for (const m of g.moves.slice(0, n)) c.move(m.san)
  return { title: g.title, map: Object.fromEntries(c.board().flat().filter(Boolean).map(p => [p.square, p.type + p.color])) }
}
const scatter = map => { const free = mix(squares(8)), out = {}; for (const v of Object.values(map)) { const i = free.findIndex(s => v[0] !== 'p' || (s[1] > 1 && s[1] < 8)); out[free.splice(i, 1)[0]] = v } return out }
const KEY = 'chess-academy-memory-lab'
function Memory() {
  const [s, setS] = useState({ st: 'intro' }), [left, setLeft] = useState(0), [tool, setTool] = useState('pw'), [old, setOld] = useState(() => read(KEY, null))
  useEffect(() => { if (s.st !== 'look') return; if (!left) { setS({ ...s, st: 'build', put: {} }); return } const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t) }, [s, left])
  const look = x => { setS({ ...x, st: 'look', put: {} }); setLeft(10) }
  const start = () => { const a = real(), b = scatter(real().map); look({ round: 0, title: a.title, goals: [a.map, b], res: [] }) }
  const goal = s.goals?.[s.round], n = goal && Object.keys(goal).length
  const check = () => { const ok = Object.keys(goal).filter(q => s.put[q] === goal[q]).length, res = [...s.res, Math.round(ok / n * 100)]; play('star'); if (res.length === 2) { write(KEY, res); setOld(res) } setS({ ...s, st: 'after', res }) }
  const tap = q => { if (s.st !== 'build') return; const put = { ...s.put }; if (put[q] === tool || !tool) delete put[q]; else if (put[q] || Object.keys(put).length < n) put[q] = tool; play('move'); setS({ ...s, put }) }
  const show = s.st === 'build' ? s.put : s.st === 'look' || s.st === 'after' ? goal : {}
  return <div className="split"><div className="stage"><Pad label="לוח הניסוי" onTap={tap} cell={q => ({ p: show[q] ? [show[q][0], show[q][1]] : null, cls: s.st === 'after' ? goal[q] ? s.put[q] === goal[q] ? 'm-to' : 'm-threat' : '' : '' })} /></div>
    <div className="panel"><h2>ניסוי: מה זוכרים מעמדה?</h2>
      {s.st === 'intro' && <><p>אדריאן דה חרוט הראה לשחקנים עמדות לכמה שניות. רבי־אומן שחזרו עמדות אמיתיות כמעט בשלמות. בעמדות אקראיות היתרון שלהם כמעט נעלם. ההסבר: הם זוכרים תבניות מוכרות ולא כלים בודדים.</p><p>נסו על עצמכם. תראו עמדה ממשחק אמיתי ואחריה עמדה אקראית, כל אחת ל־10 שניות, ותשחזרו את שתיהן.</p>{old && <p className="note">בפעם הקודמת: {old[0]}% בעמדה האמיתית, {old[1]}% באקראית.</p>}<button className="btn" onClick={start}>לתחילת הניסוי</button><p className="small">מקורות: <Src to={['גובה וסיימון, 1998', 'https://pubmed.ncbi.nlm.nih.gov/9709441']} /></p></>}
      {s.st === 'look' && <><p>{s.round ? 'עמדה אקראית' : 'עמדה אמיתית'}, {n} כלים</p><p className="count" role="timer">{left}</p></>}
      {s.st === 'build' && <><p>שחזרו מה שאתם זוכרים. הונחו {Object.keys(s.put).length} מתוך {n}.</p><div className="kit">{['w', 'b'].map(c => <div key={c}>{['k', 'q', 'r', 'b', 'n', 'p'].map(t => <button key={t} aria-label={`${NAMES[t]} ${c === 'w' ? 'לבן' : 'שחור'}`} aria-pressed={tool === t + c} onClick={() => setTool(t + c)}><Piece type={t} color={c} /></button>)}</div>)}</div><div className="row"><button className="btn" onClick={check}>סיימתי</button><button className="btn alt" aria-pressed={!tool} onClick={() => setTool('')}>מחיקה</button></div></>}
      {s.st === 'after' && <><p role="status" className="note good"><b>{s.res.at(-1)}% מהכלים במקום.</b> {!s.round && <>העמדה מתוך: {s.title}.</>}</p>{!s.round ? <button className="btn" onClick={() => look({ ...s, round: 1 })}>לעמדה האקראית</button> : <><div className="versus">{[['עמדה אמיתית', s.res[0]], ['עמדה אקראית', s.res[1]]].map(([t, v]) => <div key={t}><span>{t}</span><div className="bar"><i style={{ width: v + '%' }} /></div><b>{v}%</b></div>)}</div><p>{s.res[0] > s.res[1] + 5 ? 'זכרתם טוב יותר את העמדה האמיתית, כמו השחקנים במחקר. זיהוי תבניות כבר עובד אצלכם.' : 'הפער קטן או הפוך. זה מקובל אצל מי שעוד בונה מאגר תבניות, וניסיון אחד אינו מדגם. חזרו על הניסוי בעוד חודש.'}</p><button className="btn" onClick={start}>ניסוי חדש</button></>}</>}</div></div>
}
const Studies = () => <ol className="studies">{STUDIES.map(s => <li key={s.id}><Piece type={s.piece} /><div><h2>{s.title}</h2><p>{s.found}</p><p className="but"><b>הסתייגות:</b> {s.but}</p><p className="act"><b>ליישום:</b> {s.act}</p><div className="row"><Link className="btn" to={s.to[0]}>{s.to[1]}</Link><p className="small">מקור: {s.src.map((x, i) => <span key={x[1]}>{i > 0 && ', '}<Src to={x} /></span>)}</p></div></div></li>)}</ol>
function Plan() {
  const [m, setM] = useState(() => read('chess-academy-plan', 30)), days = PLAN[m] || PLAN[30]
  return <><p>הצעה שלנו לשבוע מאוזן, ברוח הממצאים: מעט בכל יום, הרבה תרגול עצמי וחזרה על טעויות.</p><div className="chips" role="group" aria-label="זמן ליום">{[15, 30, 60].map(v => <button key={v} aria-pressed={v === m} onClick={() => { setM(v); write('chess-academy-plan', v) }}>{v} דקות ביום</button>)}</div>
    <ol className="week">{days.map(([d, t, to]) => <li key={d}><Link to={to}><b>{d}</b><span>{t}</span></Link></li>)}</ol></>
}
const TABS = [['str', 'מבני רגלים', Structures], ['mem', 'ניסוי הזיכרון', Memory], ['res', 'מה אומר המחקר', Studies], ['plan', 'תוכנית אימון', Plan]]
export default function Lab() {
  const [tab, setTab] = useState('str'), T = TABS.find(t => t[0] === tab)[2]
  return <div className="page lab"><header className="head"><h1>מעבדת השחמט</h1><p>אסטרטגיה ומחקר, עם מקורות</p></header>
    <div className="tabs" role="group" aria-label="נושא">{TABS.map(([id, t]) => <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{t}</button>)}</div><T /></div>
}
