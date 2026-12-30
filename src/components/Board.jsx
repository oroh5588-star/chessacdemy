import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { play } from '../lib/sound.js'
import Piece, { NAMES, Star } from './Piece.jsx'

const F = 'abcdefgh'
export function parseFen(fen) {
  const map = {}
  fen.split(' ')[0].split('/').forEach((row, r) => { let c = 0; for (const x of row) { if (x > '0' && x < '9') c += +x; else { map[F[c] + (8 - r)] = { type: x.toLowerCase(), color: x === x.toLowerCase() ? 'b' : 'w' }; c++ } } })
  return map
}
const list = v => !v ? [] : Array.isArray(v) ? v : [v]

// לוח אחד לכל האתר: לחיצה, גרירה ומקלדת. marks = {from,to,to2,threat,note}
export default function Board({ fen, side = 'w', canMove, onMove, moves, marks, last, stars = [], label = 'לוח שחמט' }) {
  const root = useRef(null), dragged = useRef(false), [pick, setPick] = useState(null), [drag, setDrag] = useState(null), [promo, setPromo] = useState(null)
  const map = useMemo(() => parseFen(fen), [fen])
  const legal = useMemo(() => {
    if (!canMove) return {}
    if (moves) return moves
    const out = {}
    try { for (const m of new Chess(fen).moves({ verbose: true })) (out[m.from] ||= []).push(m) } catch { /* עמדת הדגמה */ }
    return out
  }, [fen, canMove, moves])
  const check = useMemo(() => { try { const c = new Chess(fen); if (c.inCheck()) return Object.keys(map).find(s => map[s].type === 'k' && map[s].color === c.turn()) } catch { /* אין מלכים */ } return null }, [fen, map])
  useEffect(() => { setPick(null); setPromo(null); setDrag(null); const t = setTimeout(() => { dragged.current = false }, 60); return () => clearTimeout(t) }, [fen])

  const rows = side === 'w' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8], cols = side === 'w' ? F : [...F].reverse().join('')
  const xy = s => [cols.indexOf(s[0]) + 0.5, rows.indexOf(+s[1]) + 0.5]
  const mine = s => canMove && map[s]?.color === canMove && legal[s]
  const slide = s => last?.to === s && last.from && !dragged.current
  const targets = pick ? legal[pick] || [] : []

  function tryMove(from, to, byDrag = false) {
    const m = (legal[from] || []).filter(x => x.to === to)
    if (!m.length) return false
    if (m.length > 1 && m[0].promotion) { setPromo({ from, to }); setPick(null); return true }
    dragged.current = byDrag; setPick(null); onMove?.(from, to, m[0].promotion); return true
  }
  function squareAt(e) {
    const r = root.current.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8)
    return x >= 0 && x < 8 && y >= 0 && y < 8 ? cols[x] + rows[y] : null
  }
  function down(e, s) {
    if (promo || !canMove || e.button) return
    if (pick && pick !== s && tryMove(pick, s)) return
    if (!mine(s)) { setPick(null); return }
    const again = pick === s
    setPick(s); if (!again) play('lift')
    const r = root.current.getBoundingClientRect(), start = [e.clientX, e.clientY]
    let moved = false
    const at = ev => ({ s, x: (ev.clientX - r.left) / r.width * 100, y: (ev.clientY - r.top) / r.height * 100 })
    const move = ev => { if (!moved && Math.hypot(ev.clientX - start[0], ev.clientY - start[1]) < 6) return; moved = true; setDrag(at(ev)) }
    const stop = ev => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', stop); setDrag(null)
      return ev
    }
    const up = ev => { stop(ev); if (moved) { const t = squareAt(ev); if (t && t !== s) tryMove(s, t, true) } else if (again) setPick(null) }
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', stop)
  }
  function key(e, s) {
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]
    if (d) { e.preventDefault(); const c = cols[cols.indexOf(s[0]) + d[0]], r = rows[rows.indexOf(+s[1]) + d[1]]; if (c && r) root.current.querySelector(`[data-s=${c}${r}]`)?.focus() }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!(pick && pick !== s && tryMove(pick, s))) setPick(mine(s) && pick !== s ? s : null) }
    if (e.key === 'Escape') setPick(null)
  }
  const live = canMove !== undefined, mk = marks || {}, cls = s => [
    list(mk.from).includes(s) && 'm-from', list(mk.to).includes(s) && 'm-to', list(mk.to2).includes(s) && 'm-to', list(mk.threat).includes(s) && 'm-threat', list(mk.note).includes(s) && 'm-note',
    last && (last.from === s || last.to === s) && 'm-last', check === s && 'm-check', pick === s && 'm-pick'
  ].filter(Boolean).join(' ')
  const arrows = [mk.to, mk.to2].filter(t => t && mk.from).map(t => [mk.from, t])

  return (
    <div className="board" dir="ltr" ref={root} role="group" aria-label={label}>
      {rows.map((r, y) => [...cols].map((c, x) => {
        const s = c + r, p = map[s], t = targets.find(m => m.to === s), dark = (F.indexOf(c) + r) % 2 === 1
        return (
          <div key={s} data-s={s} className={`sq ${dark ? 'dk' : 'lt'} ${cls(s)} ${mine(s) ? 'mine' : ''}`} onPointerDown={e => down(e, s)} onKeyDown={e => key(e, s)}
            role={live ? 'button' : undefined} aria-disabled={live && !canMove ? true : undefined} tabIndex={live ? (s === (pick || 'e2') ? 0 : -1) : undefined} aria-label={live ? `${s} ${p ? NAMES[p.type] + (p.color === 'w' ? ' לבן' : ' שחור') : 'ריק'}` : undefined}>
            {x === 0 && <i className="rank">{r}</i>}{y === 7 && <i className="file">{c}</i>}
            {stars.includes(s) && <Star />}
            {p && <span key={slide(s) ? fen : 'p'} className={'man ' + (slide(s) ? 'slide' : '')} style={slide(s) ? { '--dx': xy(last.from)[0] - xy(s)[0], '--dy': xy(last.from)[1] - xy(s)[1] } : undefined}><Piece type={p.type} color={p.color} style={drag?.s === s ? { opacity: 0.25 } : undefined} /></span>}
            {t && <b className={p ? 'ring' : 'spot'} />}
          </div>
        )
      }))}
      {!!arrows.length && <svg className="arrows" viewBox="0 0 8 8">{arrows.map(([a, b]) => {
        const [x1, y1] = xy(a), [x2, y2] = xy(b), l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l, ex = x2 - ux * 0.42, ey = y2 - uy * 0.42
        return <g key={a + b}><line x1={x1 + ux * 0.36} y1={y1 + uy * 0.36} x2={ex} y2={ey} /><polygon points={`${x2 - ux * 0.12},${y2 - uy * 0.12} ${ex - uy * 0.24},${ey + ux * 0.24} ${ex + uy * 0.24},${ey - ux * 0.24}`} /></g>
      })}</svg>}
      {drag && map[drag.s] && <div className="ghost" style={{ left: drag.x + '%', top: drag.y + '%' }}><Piece type={map[drag.s].type} color={map[drag.s].color} /></div>}
      {promo && <div className="promo" role="dialog" aria-label="הכתרה" dir="rtl"><p>במה להחליף את הרגלי?</p><div>{['q', 'r', 'b', 'n'].map(t => <button key={t} aria-label={NAMES[t]} onClick={() => { const { from, to } = promo; setPromo(null); onMove?.(from, to, t) }}><Piece type={t} color={canMove} /></button>)}</div><button className="link" onClick={() => setPromo(null)}>ביטול</button></div>}
    </div>
  )
}
