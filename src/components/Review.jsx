import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Chess } from 'chess.js'
import { saveMine } from '../lib/diary.js'
import Board from './Board.jsx'

// עובר על המהלכים של השחקן, משווה לבחירת המחשב ומציג את שלוש הטעויות הגדולות
export default function Review({ moves, side, think }) {
  const [at, setAt] = useState(0), [res, setRes] = useState(null)
  useEffect(() => {
    let off = false
    ;(async () => {
      const c = new Chess(), out = []
      for (let i = 0; i < moves.length; i++) {
        const fen = c.fen(), mine = c.turn() === side, best = mine ? await think(fen, 'scan') : null; if (off) return
        const m = c.move(moves[i])
        if (mine && best && !c.isCheckmate()) { const r = c.isGameOver() ? { score: 0 } : await think(c.fen(), 'scan'); if (off) return; const cap = v => Math.max(-1200, Math.min(1200, v)), loss = cap(best.score) + cap(r?.score || 0); if (loss > 90) { const b = new Chess(fen).move({ from: best.from, to: best.to, promotion: best.promotion }); if (b.san !== m.san) out.push({ fen, loss, n: Math.floor(i / 2) + 1, played: m, best: b }) } }
        setAt(i + 1)
      }
      const top = out.sort((a, b) => b.loss - a.loss).slice(0, 3).sort((a, b) => a.n - b.n)
      saveMine(top.map(r => ({ fen: r.fen, n: r.n, played: r.played.san, best: r.best.san, from: r.best.from, to: r.best.to }))); setRes(top)
    })()
    return () => { off = true }
  }, [])
  if (!res) return <p role="status">בודקים את המשחק: מהלך {Math.ceil(at / 2)} מתוך {Math.ceil(moves.length / 2)}</p>
  if (!res.length) return <p className="note good"><b>משחק נקי!</b> לא מצאנו טעויות גדולות.</p>
  return <section className="review"><h2>הרגעים ששווה ללמוד מהם</h2><ol>{res.map(r => <li key={r.n}><Board fen={r.fen} side={side} marks={{ from: r.best.from, to: r.best.to }} /><div><h3>מהלך {r.n}</h3><p>שיחקתם <bdi>{r.played.san}</bdi>. המהלך <bdi>{r.best.san}</bdi> היה חזק יותר{r.loss > 800 ? ', וההבדל כאן היה מכריע' : r.loss > 280 ? ', והיה שווה בערך כלי שלם' : ''}.</p></div></li>)}</ol><p><Link className="btn" to="/diary">לתרגל את הרגעים האלה ביומן</Link></p></section>
}
