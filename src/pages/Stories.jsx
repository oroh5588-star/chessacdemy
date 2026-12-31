import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Board from '../components/Board.jsx'
import Piece from '../components/Piece.jsx'
import { Burst, ReadAloud } from '../components/Alive.jsx'
import { play } from '../lib/sound.js'
import { STORIES, spoken } from '../data/stories.js'

// הלוח מציג את העמדות של העמוד בזו אחר זו
function Scene({ fens }) {
  const [i, setI] = useState(0)
  useEffect(() => { if (i >= fens.length - 1) return; const t = setTimeout(() => { setI(i + 1); play('move') }, i ? 1000 : 1300); return () => clearTimeout(t) }, [i, fens])
  return <Board fen={fens[i]} label="הלוח של הסיפור" />
}
function Story({ s }) {
  const [n, setN] = useState(0), end = n === s.pages.length - 1, next = STORIES[(STORIES.indexOf(s) + 1) % STORIES.length]
  const go = k => { setN(k); if (k === s.pages.length - 1) play('win') }
  return <div className="page lesson story"><header className="head"><Link to="/stories">לכל הסיפורים</Link><h1>{s.title}</h1><p>{s.who}</p></header><Burst on={end} />
    <div className="split"><div className="stage"><Scene key={n} fens={s.pages[n][1]} /></div>
      <div className="panel"><p className="tale" key={n} aria-live="polite">{s.pages[n][0]}</p>{end && <p className="take"><b>לקחת הביתה</b>{s.take}</p>}<ReadAloud text={spoken(s, n)} />
        <div className="dots" role="img" aria-label={`עמוד ${n + 1} מתוך ${s.pages.length}`}>{s.pages.map((_, i) => <i key={i} className={i <= n ? 'on' : ''} />)}</div>
        <div className="row">{end ? <Link className="btn" to={'/stories/' + next.id}>לסיפור הבא</Link> : <button className="btn" onClick={() => go(n + 1)}>מה קרה אחר כך?</button>}{n > 0 && <button className="btn alt" onClick={() => setN(n - 1)}>חזרה</button>}</div></div></div></div>
}
export default function Stories() {
  const { id } = useParams(), s = STORIES.find(x => x.id === id)
  if (s) return <Story key={id} s={s} />
  if (id) return <Navigate to="/stories" replace />
  return <div className="page"><header className="head"><h1>סיפורים ליד הלוח</h1><p>בוחרים ספר, פותחים וקוראים</p></header>
    <ul className="tales">{STORIES.map((s, i) => <li key={s.id}><Link to={'/stories/' + s.id}><Piece type={s.piece} color={i % 2 ? 'w' : 'b'} /><b>{s.title}</b><span>{s.who}</span></Link></li>)}</ul></div>
}
