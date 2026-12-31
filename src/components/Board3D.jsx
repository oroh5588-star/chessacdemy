import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { play } from '../lib/sound.js'
import Board from './Board.jsx'
import Piece, { NAMES } from './Piece.jsx'
import { useWorld } from './Stage3D.jsx'

// לוח משחק תלת־ממדי, עם אותם מאפיינים כמו Board. אם הדפדפן לא תומך, מוצג הלוח הרגיל
export default function Board3D(props) {
  const { fen, side = 'w', canMove, onMove, last, marks } = props, [pick, setPick] = useState(null), [promo, setPromo] = useState(null), shown = useRef(null), tap = useRef(null)
  const { box, world, ok } = useWorld({ tilt: 0.98, dist: 17, spin: side === 'w' ? 0 : Math.PI, look: -0.35, wide: 1, onSquare: s => tap.current?.(s) }, () => { shown.current = null })
  const c = useMemo(() => new Chess(fen), [fen]), legal = useMemo(() => canMove ? c.moves({ verbose: true }) : [], [c, canMove]), from = pick ? legal.filter(m => m.from === pick) : []
  tap.current = l => {
    if (promo || !canMove) return
    const own = l.find(q => legal.some(x => x.from === q)), goal = l.find(q => from.some(x => x.to === q)), s = goal && (!own || l.at(-1) === goal || l.indexOf(goal) < l.indexOf(own)) ? goal : own, m = from.filter(x => x.to === s)
    if (m.length) { setPick(null); if (m.length > 1) setPromo({ from: pick, to: s }); else onMove(pick, s, m[0].promotion); return }
    if (s && s !== pick && legal.some(x => x.from === s)) { play('lift'); setPick(s) } else setPick(null)
  }
  useEffect(() => { // עמדה חדשה: מהלך אחד מוצג בתנועה, וכל שינוי אחר מסדר את הלוח
    const w = world.current; if (!ok || !w || shown.current === fen) return
    if (shown.current && last?.after === fen && last.before === shown.current) w.move(last, 0.62); else w.set(fen, !shown.current)
    shown.current = fen; setPick(null); setPromo(null)
    if (c.isCheckmate()) { const t = setTimeout(() => w.finale(c.board().flat().find(p => p?.type === 'k' && p.color === c.turn()).square), 900); return () => clearTimeout(t) }
  }, [ok, fen])
  useEffect(() => { if (ok) world.current?.turn(side === 'w' ? 0 : Math.PI) }, [ok, side])
  useEffect(() => {
    const w = world.current; if (!ok || !w) return
    w.clear(); if (last) w.mark([last.from, last.to], '#ffc94d', 0.3)
    if (c.inCheck()) w.mark([c.board().flat().find(p => p?.type === 'k' && p.color === c.turn()).square], '#ff3b2a')
    if (marks?.from) w.mark([marks.from, marks.to], '#35c46a')
    if (pick) { w.mark([pick], '#ffd84a'); w.dots(from.map(m => [m.to, !!m.captured])) }
    w.lift(pick)
  }, [ok, fen, pick, marks, last])
  if (ok === false) return <Board {...props} />
  return <div className="arena"><div className={'stage3d ' + (ok ? 'on' : '')} ref={box} role="img" aria-label="לוח משחק תלת־ממדי" />
    {promo && <div className="promo" role="dialog" aria-label="הכתרה"><p>במה להחליף את הרגלי?</p><div>{['q', 'r', 'b', 'n'].map(t => <button key={t} aria-label={NAMES[t]} onClick={() => { const p = promo; setPromo(null); onMove(p.from, p.to, t) }}><Piece type={t} color={canMove} /></button>)}</div><button className="link" onClick={() => setPromo(null)}>ביטול</button></div>}</div>
}
