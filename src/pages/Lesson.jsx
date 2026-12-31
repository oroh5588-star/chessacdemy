import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Board from '../components/Board.jsx'
import Piece from '../components/Piece.jsx'
import { ReadAloud } from '../components/Alive.jsx'
import { play } from '../lib/sound.js'
import Prose from '../components/Prose.jsx'
import Quest from '../components/Quest.jsx'
import { LEVELS, lessonsOf, pieceOf } from '../data/levels.js'
import { KIDS, QUESTS } from '../data/kids.js'
import { useProgress } from '../lib/progress.jsx'
import { Gate } from './Auth.jsx'

export function Marks({ h }) {
  if (!h) return null
  return <p className="key">{h.from && <span className="k-from">הכלי</span>}{h.to && <span className="k-to">לאן הוא הולך</span>}{h.threat && <span className="k-threat">איום</span>}{h.note && ![h.from, h.to, h.to2].includes(h.note) && <span className="k-note">שימו לב</span>}</p>
}
export default function Lesson() {
  const { levelId, lessonId } = useParams(), { kids, mode, progress, completeLesson } = useProgress()
  const level = LEVELS.find(l => l.id === levelId), list = lessonsOf(levelId, mode), i = list.findIndex(l => l.id === lessonId), lesson = list[i]
  const [n, setN] = useState(0)
  useEffect(() => setN(0), [lessonId])
  if (!lesson || (kids && level.adult)) return <Navigate to="/" replace />
  const quest = QUESTS[lesson.id], simple = kids && KIDS[lesson.id], steps = lesson.content, total = steps.length + (quest ? 1 : 0), s = steps[n], last = n >= total - 1
  const next = list[i + 1], done = progress.completedLessons.includes(lesson.id)
  const body = <article className="lesson">
    <header className="head"><p><Link to={levelId === 'beginner' ? '/' : '/level/' + levelId}>{kids ? 'חזרה למפה' : `שיעורי ${level.title}`}</Link></p><h1>{lesson.title}</h1></header>
    <div className="steps" role="group" aria-label="שלבי השיעור">{Array.from({ length: total }, (_, k) => <button key={k} aria-current={k === n ? 'step' : undefined} className={k < n ? 'past' : ''} onClick={() => setN(k)}>{k === steps.length ? 'תרגול' : k + 1}</button>)}</div>
    {s ? <div className="split"><div className="stage"><Board fen={s.fen || lesson.fen} marks={s.highlight} /><Marks h={s.highlight} /></div><div className="panel" key={n}>{kids && <button className="guide" aria-label="לחצו עליי" onClick={e => { play(pieceOf(lesson.id)); const b = e.currentTarget; b.classList.remove("hopnow"); void b.offsetWidth; b.classList.add("hopnow") }}><Piece type={pieceOf(lesson.id)} /></button>}<Prose text={simple?.[n] || s.text} />{kids && <ReadAloud text={simple?.[n] || s.text} />}</div></div> : <Quest quest={quest} onDone={() => completeLesson(lesson.id)} />}
    <div className="pager"><button className="btn alt" disabled={!n} onClick={() => setN(n - 1)}>הקודם</button>
      {!last ? <button className="btn" onClick={() => setN(n + 1)}>{n === steps.length - 1 ? 'לתרגול על הלוח' : 'הבא'}</button>
        : next ? <Link className="btn" to={`/lesson/${levelId}/${next.id}`} onClick={() => completeLesson(lesson.id)}>סיימתי. הבא: {next.title}</Link>
          : <Link className="btn" to="/practice" onClick={() => completeLesson(lesson.id)}>סיימתי את הרמה. לחידות</Link>}
      {last && !done && <button className="link" onClick={() => completeLesson(lesson.id)}>סימון כהושלם</button>}{done && <span className="ok">השיעור הושלם</span>}</div>
  </article>
  return level.locked ? <Gate>{body}</Gate> : body
}
