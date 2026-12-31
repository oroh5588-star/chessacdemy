import { useRef } from 'react'
import Piece, { NAMES } from './Piece.jsx'
// לוח שלוחצים על המשבצות שלו, בכל גודל. cell(s) מחזיר { p: [סוג, צבע], cls, body, say }
export const squares = n => Array.from({ length: n * n }, (_, i) => 'abcdefgh'[i % n] + (n - Math.floor(i / n)))
export default function Pad({ n = 8, cell, onTap, coords = true, label, off }) {
  const root = useRef(null)
  const key = (e, i) => { const d = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); root.current.querySelectorAll('.sq')[i + d]?.focus() }
  return <div className="board pad" dir="ltr" ref={root} role="group" aria-label={label} style={{ gridTemplateColumns: `repeat(${n},1fr)` }}>
    {squares(n).map((s, i) => { const c = cell(s) || {}, dark = (i % n + Math.floor(i / n) + n) % 2 === 1
      return <button type="button" key={s} data-s={s} disabled={off} tabIndex={i ? -1 : 0} className={`sq ${dark ? 'dk' : 'lt'} ${c.cls || ''}`} aria-label={`${s} ${c.say || (c.p ? NAMES[c.p[0]] + (c.p[1] === 'w' ? ' לבן' : ' שחור') : '')}`} onKeyDown={e => key(e, i)} onClick={() => onTap(s)}>
        {coords && i % n === 0 && <i className="rank">{s[1]}</i>}{coords && i >= n * (n - 1) && <i className="file">{s[0]}</i>}{c.body}{c.p && <Piece type={c.p[0]} color={c.p[1]} />}</button> })}
  </div>
}
