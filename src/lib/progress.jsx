import { createContext, useContext, useEffect, useState } from 'react'

// אותם מפתחות כמו בגרסה הקודמת, כדי שההתקדמות של משתמשים קיימים תישמר
const KEY = 'chess-academy-progress-v1', MODE = 'chess-academy-he-selected-mode', OLD = 'chess-academy-he-completed-lessons-v13'
export const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
export const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* אין אחסון */ } }
const arr = v => Array.isArray(v) ? v : []

function load() {
  const p = read(KEY, {}), old = read(OLD, {})
  // בגרסה הקודמת עמוד הבית ועמוד הרמה שמרו התקדמות בשני מקומות נפרדים. כאן הם מתאחדים.
  const lessons = new Set(arr(p.completedLessons))
  for (const [k, done] of Object.entries(old || {})) if (done) lessons.add(k.split('::')[1])
  return { completedLessons: [...lessons].filter(Boolean), solvedPuzzles: arr(p.solvedPuzzles), completedOpenings: arr(p.completedOpenings), watchedFilms: arr(p.watchedFilms), wonEndgames: arr(p.wonEndgames), hunts: arr(p.hunts), rivals: arr(p.rivals), bonus: arr(p.bonus), stars: Math.max(+p.stars || 0, lessons.size + arr(p.solvedPuzzles).length * 2) }
}
function loadMode() { try { const m = localStorage.getItem(MODE); if (['kids', 'teens', 'adults'].includes(m)) return m } catch { /* אין אחסון */ } return 'teens' }

const Ctx = createContext(null)
export const useProgress = () => useContext(Ctx)
export function ProgressProvider({ children }) {
  const [progress, setProgress] = useState(load), [mode, setMode] = useState(loadMode)
  useEffect(() => { write(KEY, progress); try { localStorage.removeItem(OLD) } catch { /* אין אחסון */ } }, [progress])
  useEffect(() => { try { localStorage.setItem(MODE, mode) } catch { /* אין אחסון */ } document.documentElement.dataset.world = mode }, [mode])
  const add = (field, id, stars) => setProgress(p => p[field].includes(id) ? p : { ...p, [field]: [...p[field], id], stars: p.stars + stars })
  return <Ctx.Provider value={{
    progress, mode, setMode, kids: mode === 'kids',
    completeLesson: id => add('completedLessons', id, 1), solvePuzzle: id => add('solvedPuzzles', id, 2), completeOpening: id => add('completedOpenings', id, 2), watchFilm: id => add('watchedFilms', id, 1), winEndgame: id => add('wonEndgames', id, 3), winHunt: id => add('hunts', id, 1), winRival: id => add('rivals', id, 5), bonus: (id, n) => add('bonus', id, n)
  }}>{children}</Ctx.Provider>
}
