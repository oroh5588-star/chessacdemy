import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Piece, { Star } from './Piece.jsx'
import { missions } from '../lib/missions.js'
import { today } from '../lib/habit.js'
import { useProgress } from '../lib/progress.jsx'
export default function Missions() {
  const { progress, bonus, mode } = useProgress(), list = missions(progress, mode), all = list.every(m => m.got >= m.n)
  useEffect(() => { if (all) bonus('day-' + today(), 5) }, [all])
  return <section className="missions"><h2>{mode === 'adults' ? 'תוכנית להיום' : 'שלוש משימות להיום'}</h2><p>{all ? 'סיימתם את כולן וקיבלתם 5 כוכבים. מחר יחכו משימות חדשות.' : 'מי שמסיים את שלושתן מקבל 5 כוכבים.'}</p>
    <ol>{list.map((m, i) => { const done = m.got >= m.n, body = <><Piece type={m.piece} color={i % 2 && mode !== 'adults' ? 'b' : 'w'} /><span><b>{m.text}</b><small>{done ? 'הושלם' : m.n > 1 ? `${m.got} מתוך ${m.n}` : 'עוד לא'}</small></span>{done && <Star />}</>
      return <li key={m.id} className={done ? 'done' : ''}>{m.daily ? <button onClick={() => document.querySelector('.dayboard')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>{body}</button> : <Link to={m.to} onClick={() => m.to === '/' && document.querySelector('.levels')?.scrollIntoView({ behavior: 'smooth' })}>{body}</Link>}</li> })}</ol></section>
}
