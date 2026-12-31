import { useState } from 'react'
import Piece, { Star } from '../components/Piece.jsx'
import { LESSONS } from '../data/lessons.js'
import { OPENINGS } from '../data/openings.js'
import { PUZZLES } from '../data/puzzles.js'
import { Link } from 'react-router-dom'
import { LEVELS, lessonsOf } from '../data/levels.js'
import { missed, streak } from '../lib/habit.js'
import { FILMS } from '../data/films.js'
import { ENDGAMES } from '../data/values.js'
import Skins from '../components/Skins.jsx'
import { useProgress } from '../lib/progress.jsx'
export const RANKS = [[0, 'p', 'רגלי'], [15, 'n', 'פרש'], [40, 'b', 'רץ'], [80, 'r', 'צריח'], [140, 'q', 'מלכה'], [220, 'k', 'מלך']]
export default function Journey() {
  const { progress, mode, kids: small } = useProgress(), [cert, setCert] = useState('rank'), levels = LEVELS.filter(l => !(small && l.adult)), isDone = x => progress.completedLessons.includes(x.id), full = levels.filter(l => lessonsOf(l.id).every(isDone)), won = full.find(l => l.id === cert)
  const at = levels.find(l => !lessonsOf(l.id).every(isDone)), lesson = at && lessonsOf(at.id, mode).find(x => !isDone(x)), again = missed().length, run = streak()
  const { progress: p, kids } = useProgress(), [name, setName] = useState(''), i = RANKS.findLastIndex(r => p.stars >= r[0]), [from, piece, title] = RANKS[i], next = RANKS[i + 1]
  const all = Object.entries(LESSONS).filter(([k]) => !(kids && k === 'expert')).flatMap(x => x[1]).length, rows = [['שיעורים', p.completedLessons.length, all], ['סרטונים', p.watchedFilms.length, FILMS.filter(f => !kids || f.kids).length], ['חידות', p.solvedPuzzles.length, PUZZLES.length], ['סיומים', p.wonEndgames.length, ENDGAMES.length], ['ציד הכוכבים', p.hunts.length, 30], ['יריבים', p.rivals.length, 6], ...(kids ? [] : [['פתיחות', p.completedOpenings.length, OPENINGS.length]])]
  return <div className="page"><header className="head"><h1>הדרך שלי</h1><p className="stars"><Star />{p.stars} כוכבים</p></header>
    <div className="rank"><Piece type={piece} /><div><h2>הדרגה שלכם: {title}</h2>{next ? <><p>עוד {next[0] - p.stars} כוכבים לדרגת {next[2]}</p><div className="bar"><i style={{ width: (p.stars - from) / (next[0] - from) * 100 + '%' }} /></div></> : <p>הגעתם לדרגה הגבוהה ביותר!</p>}</div></div>
    <section className="todo"><h2>מה כדאי לעשות עכשיו</h2><div>{lesson && <Link to={`/lesson/${at.id}/${lesson.id}`}><b>השיעור הבא</b><span>{lesson.title}</span></Link>}{again > 0 && <Link to="/practice" state={{ again: true }}><b>חזרה על טעויות</b><span>{again === 1 ? 'חידה אחת מחכה לתיקון' : `${again} חידות מחכות לתיקון`}</span></Link>}<Link to="/"><b>חידת היום</b><span>{run ? `הרצף שלכם: ${run}` : 'מתחילים רצף ימים'}</span></Link></div></section>
    <ol className="ranks">{RANKS.map((r, k) => <li key={r[1]} className={k <= i ? 'got' : ''}><Piece type={r[1]} color={k <= i ? 'w' : 'b'} /><b>{r[2]}</b><span>{r[0]}</span></li>)}</ol>
    <ul className="rows">{rows.map(([t, a, b]) => <li key={t}><b>{t}</b><div className="bar"><i style={{ width: Math.min(100, a / b * 100) + '%' }} /></div><span>{Math.min(a, b)} מתוך {b}</span></li>)}</ul>
    <Skins />
    <section className="cert-wrap"><form onSubmit={e => { e.preventDefault(); window.print() }}><h2>תעודה להדפסה</h2>{!!full.length && <div className="chips"><button type="button" aria-pressed={!won} onClick={() => setCert('rank')}>הדרגה שלי</button>{full.map(l => <button type="button" key={l.id} aria-pressed={won === l} onClick={() => setCert(l.id)}>סיום רמת {l.title}</button>)}</div>}{!full.length && <p>בסיום כל השיעורים של רמה תיפתח כאן תעודת סיום.</p>}<label>השם שיופיע בתעודה<input value={name} onChange={e => setName(e.target.value)} maxLength="30" required /></label><button className="btn">הדפסת התעודה</button></form>
      <div className="cert"><Piece type={won ? won.piece : piece} /><p>בית הספר לשחמט מעניק תעודה זו ל</p><h3>{name || 'השם שלכם'}</h3>{won ? <><p>על סיום כל השיעורים ברמת <b>{won.title}</b></p><p>{lessonsOf(won.id).length} שיעורים</p></> : <><p>על הגעה לדרגת <b>{title}</b></p><p>{p.completedLessons.length} שיעורים, {p.solvedPuzzles.length} חידות</p></>}<p>{new Date().toLocaleDateString('he-IL')}</p></div></section></div>
}
