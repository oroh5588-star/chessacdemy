// היומן: משחקים שנשמרו, חידות מהטעויות שלי, חידות שבניתי, ומונים למשימות היומיות
import { read, write } from './progress.jsx'
const GAMES = 'chess-academy-games', MINE = 'chess-academy-mine', MADE = 'chess-academy-made', STATS = 'chess-academy-stats'
const list = k => { const l = read(k, []); return Array.isArray(l) ? l : [] }
export const stats = () => ({ games: 0, arcade: 0, made: 0, mine: 0, ...read(STATS, {}) })
export const bump = k => { const s = stats(); write(STATS, { ...s, [k]: s[k] + 1 }) }
export const games = () => list(GAMES)
export const saveGame = g => { const l = games(); if (l[0]?.moves.join() === g.moves.join()) return; write(GAMES, [{ ...g, d: Date.now() }, ...l].slice(0, 30)); bump('games') }
export const mine = () => list(MINE)
export const saveMine = ps => { const l = mine(), add = ps.filter(p => !l.some(x => x.fen === p.fen)); if (add.length) write(MINE, [...add, ...l].slice(0, 60)) }
export const doneMine = fen => { const l = mine(); if (l.some(p => p.fen === fen && !p.ok)) bump('mine'); write(MINE, l.map(p => p.fen === fen ? { ...p, ok: true } : p)) }
export const made = () => list(MADE)
export const saveMade = p => { const l = made(); if (l.some(x => x.code === p.code)) return; write(MADE, [p, ...l].slice(0, 40)); bump('made') }
export const dropMade = code => write(MADE, made().filter(x => x.code !== code))
