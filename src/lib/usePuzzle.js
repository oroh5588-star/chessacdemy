import { useEffect, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { useProgress } from './progress.jsx'
import { fixed, miss } from './habit.js'
import { play } from './sound.js'

const plain = s => s.replace(/[+#]/g, '')
// הלוגיקה של פתרון חידה, לעמוד החידות ולחידת היום בעמוד הבית
export function usePuzzle(p) {
  const { solvePuzzle } = useProgress(), side = p.fen.split(' ')[1], timer = useRef(), slip = useRef(false)
  const [fen, setFen] = useState(p.fen), [ply, setPly] = useState(0), [st, setSt] = useState(null), [last, setLast] = useState(null)
  const reset = () => { slip.current = false; clearTimeout(timer.current); setFen(p.fen); setPly(0); setSt(null); setLast(null) }
  useEffect(() => { reset(); return () => clearTimeout(timer.current) }, [p.id])
  const run = (f, k) => { const c = new Chess(f), m = c.move(p.solution[k]); setFen(c.fen()); setLast(m); play(m.captured ? 'take' : 'move'); return c.fen() }
  function move(from, to, promotion) {
    const c = new Chess(fen), m = c.move({ from, to, promotion })
    if (plain(m.san) !== plain(p.solution[ply]) && !c.isCheckmate()) { slip.current = true; miss(p.id); setSt('no'); play('bad'); return }
    setFen(c.fen()); setLast(m); play(m.captured ? 'take' : 'move')
    if (c.isCheckmate() || ply + 1 >= p.solution.length) { setSt('win'); setTimeout(() => play('good'), 160); solvePuzzle(p.id); if (!slip.current) fixed(p.id); return }
    setSt('go'); setPly(-1); timer.current = setTimeout(() => { run(c.fen(), ply + 1); setPly(ply + 2) }, 700)
  }
  function show() { slip.current = true; miss(p.id); reset(); setSt('show'); let f = p.fen, k = 0; const tick = () => { f = run(f, k++); if (k < p.solution.length) timer.current = setTimeout(tick, 1000) }; timer.current = setTimeout(tick, 300) }
  const over = st === 'win' || st === 'show'
  return { st, over, side, reset, show, board: { fen, side, last, canMove: over || ply < 0 ? null : side, onMove: move } }
}
