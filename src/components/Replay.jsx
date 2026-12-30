import { useEffect, useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import { play } from '../lib/sound.js'
import Board from './Board.jsx'
// מעבר מהלך אחרי מהלך על משחק או פתיחה. moves: [{san, title?, text}]
export default function Replay({ moves, side = 'w', intro }) {
  const [n, setN] = useState(0)
  const pos = useMemo(() => { const c = new Chess(), out = [{ fen: c.fen() }]; for (const m of moves) { const r = c.move(m.san); out.push({ fen: c.fen(), last: r }) } return out }, [moves])
  useEffect(() => setN(0), [moves])
  const m = moves[n - 1], go = k => { const t = Math.max(0, Math.min(moves.length, k)); if (t !== n) play(t && moves[t - 1].san.includes('x') ? 'take' : 'move'); setN(t) }
  return <div className="split" onKeyDown={e => { if (e.key === 'ArrowLeft') go(n + 1); if (e.key === 'ArrowRight') go(n - 1) }}><div className="stage"><Board fen={pos[n].fen} side={side} last={pos[n].last} /><div className="pager"><button className="btn alt" disabled={!n} onClick={() => go(0)}>להתחלה</button><button className="btn alt" disabled={!n} onClick={() => go(n - 1)}>הקודם</button><button className="btn" disabled={n === moves.length} onClick={() => go(n + 1)}>הבא</button></div></div>
    <div className="panel"><div className="now" aria-live="polite">{m ? <><h3><bdi>{Math.ceil(n / 2)}.{n % 2 ? '' : '..'} {m.san}</bdi></h3>{m.title && <p><b>{m.title}</b></p>}<p>{m.text}</p></> : intro}</div>
      <div className="moves"><ol dir="ltr">{moves.filter((_, i) => i % 2 === 0).map((a, i) => <li key={i}><i>{i + 1}.</i>{[i * 2, i * 2 + 1].map(k => moves[k] ? <button key={k} aria-current={n === k + 1 ? 'true' : undefined} onClick={() => go(k + 1)}>{moves[k].san}</button> : <span key={k} />)}</li>)}</ol></div></div></div>
}
