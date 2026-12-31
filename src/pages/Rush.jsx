import { useEffect, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import Board from '../components/Board.jsx'
import { Burst } from '../components/Alive.jsx'
import { Star } from '../components/Piece.jsx'
import { ONE, TWO } from '../data/mates.js'
import { read, useProgress, write } from '../lib/progress.jsx'
import { play } from '../lib/sound.js'
import { Hub } from './Practice.jsx'

const KEY = 'chess-academy-rush', mix = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1])
export default function Rush() {
  const { kids } = useProgress(), [run, setRun] = useState(null), [best, setBest] = useState(() => read(KEY, 0)), [flash, setFlash] = useState(null), lock = useRef(false)
  // מתחילים במט אחד. אחרי עשר חידות מצטרפים מטים בשניים
  const start = () => { const a = mix(ONE), b = mix(TWO); setRun({ list: kids ? a : [...a.slice(0, 10), ...mix([...a.slice(10), ...b])], i: 0, ply: 0, ok: 0, miss: 0, left: 180, fen: null, last: null }); lock.current = false }
  const over = run && (run.left <= 0 || run.miss >= 3 || run.i >= run.list.length), live = run && !over
  useEffect(() => { if (!live) return; const t = setInterval(() => setRun(r => ({ ...r, left: r.left - 1 })), 1000); return () => clearInterval(t) }, [live])
  useEffect(() => { if (over) { play('win'); if (run.ok > best) { setBest(run.ok); write(KEY, run.ok) } } }, [over])
  const p = run?.list[Math.min(run.i, run.list.length - 1)], fen = run?.fen || p?.[0], side = p?.[0].split(' ')[1]
  const next = o => setTimeout(() => { lock.current = false; setFlash(null); setRun(r => ({ ...r, ...o(r), i: r.i + 1, ply: 0, fen: null, last: null })) }, 550)
  function move(from, to, promotion) {
    if (lock.current) return; const c = new Chess(fen), m = c.move({ from, to, promotion })
    if (m.san !== p[1][run.ply] && !c.isCheckmate()) { play('bad'); setFlash('no'); lock.current = true; setRun(r => ({ ...r, fen: c.fen(), last: m })); next(r => ({ miss: r.miss + 1 })); return }
    lock.current = true; play('move')
    if (c.isCheckmate()) { play('star'); setFlash('yes'); setRun(r => ({ ...r, fen: c.fen(), last: m })); next(r => ({ ok: r.ok + 1 })); return }
    setRun(r => ({ ...r, fen: c.fen(), last: m })); setTimeout(() => { const a = c.move(p[1][run.ply + 1]); lock.current = false; setRun(r => ({ ...r, fen: c.fen(), last: a, ply: r.ply + 2 })) }, 450)
  }
  return <div className="page"><Hub /><header className="head"><h1>חידות על זמן</h1><p>השיא שלכם: {best}</p></header>
    <div className="split"><div className={'stage rush ' + (flash || '')}><Board fen={fen || '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'} side={side || 'w'} canMove={live ? side : null} onMove={move} last={run?.last} /><Burst on={over && run.ok >= best && run.ok > 0} /></div>
      <div className="panel">{!run ? <><h2>שלוש דקות. כמה מטים תמצאו?</h2><p>בכל עמדה יש מט. מצאו אותו ועברו לבאה. שלוש טעויות, והסיבוב נגמר.</p><button className="btn" onClick={start}>יוצאים לדרך</button></>
        : over ? <><h2>{run.ok > 0 && run.ok >= best ? 'שיא חדש!' : 'סוף הסיבוב'}</h2><p className="count">{run.ok}</p><p>מטים מצאתם, עם {run.miss} טעויות.</p><button className="btn" onClick={start}>לסיבוב נוסף</button></>
          : <><p className="timer" role="timer">{Math.floor(run.left / 60)}:{String(run.left % 60).padStart(2, '0')}</p><p className="status">{side === 'w' ? 'הלבן' : 'השחור'} נותן מט{p[1].length > 1 ? ' בשני מהלכים' : ''}</p><p className="count">{run.ok}</p><div className="score" aria-label={`נשארו ${3 - run.miss} ניסיונות`}>{[0, 1, 2].map(i => <Star key={i} className={'star ' + (i < 3 - run.miss ? '' : 'off')} />)}</div></>}</div></div></div>
}
