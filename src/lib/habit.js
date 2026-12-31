// רצף ימים של חידת היום, וחידות שטעינו בהן וכדאי לחזור אליהן
import { read, write } from './progress.jsx'
const DAYS = 'chess-academy-days', MISS = 'chess-academy-missed'
export const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) }
export const days = () => { const l = read(DAYS, []); return Array.isArray(l) ? l : [] }
export const markDay = () => { const l = days(); if (!l.includes(today())) write(DAYS, [...l, today()].slice(-400)) }
// הרצף נשמר גם אם עוד לא פתרו היום
export const streak = () => { const s = new Set(days()); let d = today(), n = 0; if (!s.has(d)) d--; while (s.has(d--)) n++; return n }
export const missed = () => { const l = read(MISS, []); return Array.isArray(l) ? l : [] }
export const miss = id => { if (!missed().includes(id)) write(MISS, [...missed(), id]) }
export const fixed = id => write(MISS, missed().filter(x => x !== id))
