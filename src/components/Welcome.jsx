import { useState } from 'react'
import { read, useProgress, write } from '../lib/progress.jsx'
import { play } from '../lib/sound.js'
import Logo from './Logo.jsx'
import { Face } from './Piece.jsx'
// כניסה ראשונה: בחירת המסלול
const KEY = 'chess-academy-chosen'
export const chosen = () => read(KEY, false)
const WHO = [['kids', 'ילדים', 'משחקים, סיפורים ודמויות', ['wr', 'bn', 'wq']], ['teens', 'נוער', 'שיעורים קצרים ואתגרים', ['wb', 'bn', 'wr']], ['adults', 'מבוגרים', 'אסטרטגיה, ניתוח ומחקר', ['wr', 'wk', 'wn']]]
export default function Welcome({ onDone }) {
  const { setMode } = useProgress(), [pick, setPick] = useState(null)
  const go = id => { if (pick) return; setPick(id); play('good'); setMode(id); write(KEY, true); setTimeout(onDone, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 750) }
  return <main className={`welcome ${pick ? 'gone' : ''}`}><header><Logo /><div><p>בית הספר לשחמט</p><h1>למי מיועד האתר?</h1></div></header>
    <div className="doors">{WHO.map(([id, t, d, men], i) => <button key={id} className={`door ${id} ${pick === id ? 'picked' : ''}`} style={{ '--i': i }} onClick={() => go(id)}><span className="men" aria-hidden="true">{men.map((m, k) => <Face key={k} world={id} id={m} />)}</span><b>{t}</b><small>{d}</small></button>)}</div><p className="later">אפשר להחליף מסלול בכל רגע, בראש העמוד.</p></main>
}
