import { useState } from 'react'
import { read, useProgress, write } from '../lib/progress.jsx'
import { play } from '../lib/sound.js'
// עיצובי לוח שנפתחים בכוכבים. הצבעים עצמם ב-styles.css
const KEY = 'chess-academy-board', LIST = [['', 'של העולם', 0], ['sea', 'ים', 10], ['forest', 'יער', 25], ['sand', 'חול', 50], ['berry', 'פירות יער', 90], ['night', 'לילה', 150], ['gold', 'זהב', 220]]
export const applySkin = v => { if (v) document.documentElement.dataset.board = v; else delete document.documentElement.dataset.board }
export const savedSkin = () => read(KEY, '')
export default function Skins() {
  const { progress } = useProgress(), [v, set] = useState(savedSkin)
  return <section className="skins"><h2>עיצוב הלוח</h2><p>כל כמה כוכבים נפתח לוח חדש. העיצוב חל על הלוח הרגיל, לא על התלת־ממדי.</p><ul>{LIST.map(([id, t, n]) => { const shut = progress.stars < n; return <li key={id}><button disabled={shut} aria-pressed={v === id} onClick={() => { set(id); write(KEY, id); applySkin(id); play('star') }}><span className="swatch" data-skin={id || 'none'} aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} />)}</span><b>{t}</b><small>{shut ? `ב-${n} כוכבים` : v === id ? 'בשימוש' : 'פתוח'}</small></button></li> })}</ul></section>
}
