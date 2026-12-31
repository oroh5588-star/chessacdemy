import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LEVELS, lessonsOf } from '../data/levels.js'
import { PUZZLES } from '../data/puzzles.js'
import { FILMS } from '../data/films.js'
import { ENDGAMES } from '../data/values.js'
import { missed, streak } from '../lib/habit.js'
import { useProgress } from '../lib/progress.jsx'

export default function Parents() {
  const { progress: p } = useProgress(), [ok, setOk] = useState(false), days = streak(), again = missed().length
  const rows = [...LEVELS.map(l => { const ls = lessonsOf(l.id); return ['שיעורים, ' + l.title, ls.filter(x => p.completedLessons.includes(x.id)).length, ls.length] }), ['חידות', p.solvedPuzzles.filter(i => PUZZLES.some(q => q.id === i)).length, PUZZLES.length], ['סרטונים', p.watchedFilms.length, FILMS.length], ['סיומים מול המחשב', p.wonEndgames.length, ENDGAMES.length], ['ציד הכוכבים', p.hunts.length, 30]]
  const text = ['דוח התקדמות, בית הספר לשחמט, ' + new Date().toLocaleDateString('he-IL'), ...rows.map(([t, a, b]) => `${t}: ${a} מתוך ${b}`), `כוכבים: ${p.stars}`, `רצף ימים: ${days}`, `חידות לחזרה: ${again}`].join('\n')
  const share = async () => { try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); setOk(true) } } catch { /* המשתמש ביטל */ } }
  return <div className="page parents"><header className="head"><h1>להורים ולבתי ספר</h1><p>איך לומדים כאן, ומה כבר נעשה</p></header>
    <section className="panel"><h2>דוח התקדמות</h2><p>הדוח מראה את מה שנעשה במכשיר הזה ובדפדפן הזה.</p><ul className="rows">{rows.map(([t, a, b]) => <li key={t}><b>{t}</b><div className="bar"><i style={{ width: a / b * 100 + '%' }} /></div><span>{a} מתוך {b}</span></li>)}</ul><p>{p.stars} כוכבים. רצף ימים: {days}. חידות שכדאי לחזור אליהן: {again}.</p><div className="row"><button className="btn" onClick={share}>{ok ? 'הדוח הועתק' : 'שליחת הדוח'}</button><Link className="btn alt" to="/journey">לתעודות</Link></div></section>
    <div className="pros2"><section><h2>איך בנוי שיעור</h2><p>כל שיעור פותח במטרה, עובר להסבר על הלוח, ואז לתרגיל שהתלמיד מבצע בעצמו. אחריו מגיעים טעות נפוצה, בוחן של שתי שאלות וסיכום.</p></section>
      <section><h2>מפגש בכיתה, 45 דקות</h2><p>עשר דקות להסבר על המסך, עשר לתרגיל ולבוחן יחד, עשרים למשחק בזוגות, וחמש לחידת היום.</p></section>
      <section><h2>שלוש דרכים ללמוד</h2><p>לילדים יש מפה, דמויות והקראה. לנוער שיעורים קצרים. למבוגרים ניסוח מקצועי ורמת מומחה.</p></section>
      <section><h2>בטיחות</h2><p>במשחק מול חבר אין צ׳אט ואין שמות. נכנסים אליו רק דרך קישור ששולחים לחבר. באתר אין פרסומות.</p></section></div>
    <p><Link className="btn alt" to="/worksheets">דפי עבודה להדפסה</Link> <Link className="btn" to="/level-test">למבחן התאמת הרמה</Link></p></div>
}
