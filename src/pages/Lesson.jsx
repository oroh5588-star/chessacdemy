import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Chess } from 'chess.js'
import Board from '../components/Board.jsx'
import Piece, { Star } from '../components/Piece.jsx'
import { Burst, ReadAloud } from '../components/Alive.jsx'
import { play } from '../lib/sound.js'
import Prose from '../components/Prose.jsx'
import Quest from '../components/Quest.jsx'
import { LEVELS, lessonsOf, pieceOf } from '../data/levels.js'
import { KIDS, QUESTS } from '../data/kids.js'
import { PLANS, minutes, shuffled } from '../data/plans.js'
import { useProgress } from '../lib/progress.jsx'
import { Gate } from './Auth.jsx'

export function Marks({ h }) {
  if (!h) return null
  return <p className="key">{h.from && <span className="k-from">הכלי</span>}{h.to && <span className="k-to">לאן הוא הולך</span>}{h.threat && <span className="k-threat">איום</span>}{h.note && ![h.from, h.to, h.to2].includes(h.note) && <span className="k-note">שימו לב</span>}</p>
}
const PARTS = { open: 'פתיחה', learn: 'הסבר', quest: 'תרגול', try: 'תרגול', slip: 'טעות נפוצה', quiz: 'בוחן', end: 'סיכום' }
const turnOf = fen => fen.split(' ')[1], after = (fen, u) => { const c = new Chess(fen), m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: 'q' }); return { fen: c.fen(), m } }

function Guide({ id }) {
  return <button className="guide" aria-label="לחצו עליי" onClick={e => { play(pieceOf(id)); const b = e.currentTarget; b.classList.remove('hopnow'); void b.offsetWidth; b.classList.add('hopnow') }}><Piece type={pieceOf(id)} /></button>
}
// "עכשיו אתם": מהלך אחד אמיתי על הלוח
function Try({ plan, kids }) {
  const [fen, ask, good, hint, why] = plan.do, side = turnOf(fen), [pos, setPos] = useState({ fen }), [st, setSt] = useState(null), [help, setHelp] = useState(0), best = good.split(' ')
  const show = (u, s) => { const x = after(fen, u); setPos({ fen: x.fen, m: x.m }); setSt(s); play(s === 'win' ? 'win' : 'move') }
  const move = (from, to) => { if (best.includes(from + to)) show(from + to, 'win'); else { play('bad'); setSt('no'); setPos({ fen, k: (pos.k || 0) + 1 }) } }
  const over = st === 'win' || st === 'show'
  return <div className="split"><div className="stage"><Board key={pos.k} fen={pos.fen} side={side} canMove={over ? null : side} onMove={move} last={pos.m} marks={help && !over ? { note: best[0].slice(0, 2) } : null} /><Burst on={st === 'win'} /></div>
    <div className="panel"><h2>עכשיו אתם</h2><p>{ask}</p>{kids && <ReadAloud text={ask} />}
      <div role="status">{st === 'win' ? <p className="note good"><b>מצוין!</b> {why}</p> : st === 'show' ? <p className="note"><b>כך עושים את זה.</b> {why}</p> : st === 'no' ? <p className="note bad">לא המהלך הזה. {help ? 'נסו שוב.' : hint}</p> : null}{!!help && !over && <p className="note">{hint}</p>}</div>
      <div className="row">{!over ? <button className="btn alt" onClick={() => help ? show(best[0], 'show') : setHelp(1)}>{help ? 'הצגת הפתרון' : 'רמז'}</button> : <button className="btn alt" onClick={() => { setPos({ fen }); setSt(null); setHelp(0) }}>עוד פעם</button>}</div></div></div>
}
function Slip({ plan, kids }) {
  const [fen, u, text] = plan.slip, x = useMemo(() => after(fen, u), [fen, u]), [done, setDone] = useState(false)
  useEffect(() => { const t = setTimeout(() => { setDone(true); play('move') }, 900); return () => clearTimeout(t) }, [])
  return <div className="split"><div className="stage"><Board fen={done ? x.fen : fen} side={turnOf(fen)} last={done ? x.m : null} marks={{ threat: u.slice(2, 4) }} /></div>
    <div className="panel slip"><h2>טעות נפוצה</h2><p>{text}</p>{kids && <ReadAloud text={text} />}<div className="row"><button className="btn alt" onClick={() => { setDone(false); setTimeout(() => { setDone(true); play('move') }, 700) }}>להציג שוב</button></div></div></div>
}
function Ask({ q, list, right, why, value, onPick, kids }) {
  const ok = value === right
  return <fieldset className="ask-q"><legend>{q}</legend>{kids && <ReadAloud text={q} />}<div>{list.map(a => <button type="button" key={a} disabled={value != null} className={value == null ? '' : a === right ? 'right' : a === value ? 'wrong' : ''} onClick={() => { play(a === right ? 'good' : 'bad'); onPick(a) }}>{a}</button>)}</div>{value != null && <p role="status" className={'note ' + (ok ? 'good' : 'bad')}><b>{ok ? 'נכון.' : 'לא בדיוק.'}</b> {why}</p>}</fieldset>
}
function Quiz({ id, plan, ans, setAns, kids }) {
  const [q, opts, why] = plan.quiz, [s, truth, because] = plan.yes, list = useMemo(() => shuffled(id, opts), [id])
  return <div className="panel quiz"><h2>בוחן קצר</h2><Ask q={q} list={list} right={opts[0]} why={why} value={ans[0]} onPick={a => setAns([a, ans[1]])} kids={kids} /><Ask q={`נכון או לא? ${s}`} list={['נכון', 'לא נכון']} right={truth ? 'נכון' : 'לא נכון'} why={because} value={ans[1]} onPick={a => setAns([ans[0], a])} /></div>
}

// כל שיעור נפתח מההתחלה, גם כשעוברים ישר מהשיעור הקודם
export default function Lesson() { const { lessonId } = useParams(); return <Plan key={lessonId} /> }
function Plan() {
  const { levelId, lessonId } = useParams(), { kids, mode, progress, completeLesson } = useProgress()
  const level = LEVELS.find(l => l.id === levelId), list = lessonsOf(levelId, mode), i = list.findIndex(l => l.id === lessonId), lesson = list[i]
  const [n, setN] = useState(0), [ans, setAns] = useState([])
  const plan = lesson && PLANS[lesson.id], quest = lesson && QUESTS[lesson.id], simple = kids && lesson && KIDS[lesson.id]
  const flow = useMemo(() => lesson ? [{ k: 'open' }, ...lesson.content.map((_, j) => ({ k: 'learn', j })), ...(quest ? [{ k: 'quest' }] : []), { k: 'try' }, { k: 'slip' }, { k: 'quiz' }, { k: 'end' }] : [], [lesson?.id])
  const at = flow[n] || flow[0], ending = at?.k === 'end'
  useEffect(() => { if (ending) { completeLesson(lesson.id); play('win') } }, [ending])
  if (!lesson || (kids && level.adult)) return <Navigate to="/" replace />
  const next = list[i + 1], done = progress.completedLessons.includes(lesson.id), go = k => { setN(k); document.querySelector('.steps')?.scrollIntoView({ block: 'nearest' }) }
  const groups = [...new Set(flow.map(f => PARTS[f.k]))].map(t => ({ t, ks: flow.flatMap((f, k) => PARTS[f.k] === t ? [k] : []) })), s = at.k === 'learn' && lesson.content[at.j], text = s && (simple?.[at.j] || s.text)
  const right = (ans[0] === plan.quiz[1][0]) + (ans[1] === (plan.yes[1] ? 'נכון' : 'לא נכון'))
  const step = {
    open: () => <div className="split"><div className="stage"><Board fen={lesson.content[0].fen || lesson.fen} marks={lesson.content[0].highlight} /></div><div className="panel">{kids && <Guide id={lesson.id} />}<h2>מה נלמד היום?</h2><p className="goal">{plan.goal}</p>{kids && <ReadAloud text={plan.goal} />}<dl className="facts"><div><dt>זמן</dt><dd>כ-{minutes(lesson)} דקות</dd></div><div><dt>רמה</dt><dd>{level.title}</dd></div><div><dt>בשיעור</dt><dd>הסבר, תרגול ובוחן</dd></div></dl></div></div>,
    learn: () => <div className="split"><div className="stage"><Board fen={s.fen || lesson.fen} marks={s.highlight} /><Marks h={s.highlight} /></div><div className="panel" key={n}>{kids && <Guide id={lesson.id} />}<Prose text={text} />{kids && <ReadAloud text={text} />}</div></div>,
    quest: () => <Quest quest={quest} onDone={() => {}} />,
    try: () => <Try key={lesson.id} plan={plan} kids={kids} />, slip: () => <Slip key={lesson.id} plan={plan} kids={kids} />, quiz: () => <Quiz id={lesson.id} plan={plan} ans={ans} setAns={setAns} kids={kids} />,
    end: () => <div className="split finish"><div className="panel"><h2>{kids ? 'סיימתם! כל הכבוד!' : 'סיכום השיעור'}</h2><ul className="gist">{plan.sum.map(x => <li key={x}>{x}</li>)}</ul>{ans.length > 0 && <p>בבוחן עניתם נכון על {right} מתוך 2.{right < 2 && <> <button className="link" onClick={() => { setAns([]); go(n - 1) }}>לנסות שוב</button></>}</p>}</div>
      <div className="medal"><Burst on /><Piece type={pieceOf(lesson.id)} /><p><Star /> השיעור הושלם</p>{next && <p className="then">בשיעור הבא: {PLANS[next.id].goal}</p>}</div></div>
  }[at.k]
  const label = { open: 'מתחילים', learn: flow[n + 1]?.k === 'learn' ? 'הבא' : 'לתרגול על הלוח', quest: 'ממשיכים', try: 'ממשיכים', slip: 'לבוחן', quiz: 'לסיכום' }[at.k]
  const body = <article className="lesson">
    <header className="head"><p><Link to={levelId === 'beginner' ? '/' : '/level/' + levelId}>{kids ? 'חזרה למפה' : `שיעורי ${level.title}`}</Link> <span>שיעור {i + 1} מתוך {list.length}</span></p><h1>{lesson.title}</h1></header>
    <nav className="steps" aria-label="חלקי השיעור">{groups.map(g => <button key={g.t} aria-current={g.ks.includes(n) ? 'step' : undefined} className={g.ks.at(-1) < n ? 'past' : ''} onClick={() => go(g.ks[0])}><span>{g.t}</span><i>{g.ks.map(k => <b key={k} className={k <= n ? 'on' : ''} />)}</i></button>)}</nav>
    {step()}
    <div className="pager"><button className="btn alt" disabled={!n} onClick={() => go(n - 1)}>הקודם</button>
      {!ending ? <button className="btn" onClick={() => go(n + 1)}>{label}</button> : next ? <Link className="btn" to={`/lesson/${levelId}/${next.id}`}>לשיעור הבא: {next.title}</Link> : <Link className="btn" to="/journey">סיימתם את הרמה. לתעודה</Link>}
      {done && !ending && <span className="ok">השיעור הושלם</span>}</div>
  </article>
  return level.locked ? <Gate>{body}</Gate> : body
}
