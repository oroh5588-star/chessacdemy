import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Board from '../components/Board.jsx'
import Prose from '../components/Prose.jsx'
import Replay from '../components/Replay.jsx'
import { LESSONS } from '../data/lessons.js'
import { TRAPS } from '../data/traps.js'
import { useProgress } from '../lib/progress.jsx'
import { Gate } from './Auth.jsx'
import { Marks } from './Lesson.jsx'
const ALL = [...LESSONS.advanced, ...LESSONS.expert]
function Tactics() {
  const [l, setL] = useState(ALL[0]), [n, setN] = useState(0), s = l.content[n]
  return <><div className="split tricks"><div className="stage"><Board fen={s.fen || l.fen} marks={s.highlight} /><Marks h={s.highlight} /></div>
      <div className="panel"><h2>{l.title}</h2><div key={n}><Prose text={s.text} /></div><div className="pager"><button className="btn alt" disabled={!n} onClick={() => setN(n - 1)}>הקודם</button><span>{n + 1} מתוך {l.content.length}</span><button className="btn" disabled={n === l.content.length - 1} onClick={() => setN(n + 1)}>הבא</button></div></div></div>
    <ul className="pick">{ALL.map(x => <li key={x.id}><button aria-pressed={x === l} onClick={() => { setL(x); setN(0) }}>{x.title}</button></li>)}</ul></>
}
function Traps() {
  const [x, setX] = useState(TRAPS[0]), moves = useMemo(() => x.moves, [x])
  return <><div className="chips">{TRAPS.map(k => <button key={k.id} aria-pressed={k === x} onClick={() => setX(k)}>{k.title}</button>)}</div>
    <Replay moves={moves} side={x.side} intro={<><h3>{x.title}</h3><p>{x.idea}</p><p>לחצו על "הבא" וצפו איך המלכודת נסגרת.</p></>} /><p className="note"><b>איך לא ליפול בה:</b> {x.avoid}</p></>
}
export default function Secrets() {
  const [tab, setTab] = useState('traps'), pro = useProgress().mode === 'adults'
  return <div className="page"><header className="head"><h1>{pro ? 'מלכודות ותבניות' : 'טריקים ומלכודות'}</h1><p>{pro ? 'מלכודות פתיחה נפוצות, והדרך להימנע מהן' : 'תכירו אותם לפני שמישהו ישחק אותם נגדכם'}</p></header>
    <div className="tabs" role="group" aria-label="סוג"><button aria-pressed={tab === 'traps'} onClick={() => setTab('traps')}>מלכודות בפתיחה</button><button aria-pressed={tab === 'tactics'} onClick={() => setTab('tactics')}>{pro ? 'תבניות מתקדמות' : 'תכסיסים של אלופים'}</button></div>
    {tab === 'traps' ? <Traps /> : <Gate><Tactics /></Gate>}</div>
}
