// שלוש משימות לכל יום. נבחרות לפי התאריך, ונמדדות מול המצב בתחילת היום.
import { days, today } from './habit.js'
import { stats } from './diary.js'
import { read, write } from './progress.jsx'
import { LESSONS } from '../data/lessons.js'
import { PUZZLES } from '../data/puzzles.js'
import { FILMS } from '../data/films.js'
const KEY = 'chess-academy-missions', LESSON_N = Object.values(LESSONS).flat().length
const count = p => ({ ...stats(), lessons: p.completedLessons.length, puzzles: p.solvedPuzzles.length, films: p.watchedFilms.length, hunts: p.hunts.length, daily: days().includes(today()) ? 1 : 0 })
const POOL = [
  { id: 'lessons', n: 1, text: 'לסיים שיעור', to: '/', piece: 'k', open: p => p.completedLessons.length < LESSON_N - 12 },
  { id: 'puzzles', n: 3, text: 'לפתור שלוש חידות חדשות', to: '/practice', piece: 'n', open: p => p.solvedPuzzles.length < PUZZLES.length - 5 },
  { id: 'games', n: 1, text: 'לשחק משחק שלם', to: '/play', piece: 'r', open: () => true },
  { id: 'arcade', n: 2, text: 'לנצח פעמיים במגרש', pro: 'להשלים שני תרגילי מיומנות', to: '/arcade', piece: 'p', open: () => true },
  { id: 'hunts', n: 2, text: 'לעבור שני שלבים בציד הכוכבים', to: '/stars', piece: 'q', young: true, open: p => p.hunts.length < 28 },
  { id: 'films', n: 1, text: 'לראות סרטון חדש', to: '/films', piece: 'q', open: p => p.watchedFilms.length < FILMS.length - 6 },
  { id: 'made', n: 1, text: 'לבנות חידה בסדנה', to: '/workshop', piece: 'b', open: () => true }
]
export function missions(progress, mode) {
  const d = today(), now = count(progress); let s = read(KEY, null)
  if (s?.d !== d || !s.base || !s.by) { s = { d, by: {}, base: { ...now, daily: 0 } }; write(KEY, s) }
  if (!s.by[mode]) {
    const l = POOL.filter(m => m.open(progress) && !(m.young && mode === 'adults')), ids = ['daily']
    for (let i = 0; ids.length < 3 && i < l.length; i++) ids.push(l[(d * 2 + i) % l.length].id)
    s.by[mode] = ids; write(KEY, s)
  }
  return s.by[mode].map(id => { const m = id === 'daily' ? { id, n: 1, text: 'לפתור את חידת היום', daily: true, piece: 'n' } : POOL.find(x => x.id === id); return { ...m, text: mode === 'adults' && m.pro || m.text, got: Math.min(m.n, Math.max(0, now[id] - s.base[id])) } })
}
