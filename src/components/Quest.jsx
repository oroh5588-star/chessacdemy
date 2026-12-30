import { useEffect, useMemo, useState } from 'react'
import Board from './Board.jsx'
import { Star } from './Piece.jsx'
import { F, reach } from '../lib/reach.js'
import { Burst } from './Alive.jsx'
import { play } from '../lib/sound.js'

const fenOf = (t, s) => Array.from({ length: 8 }, (_, i) => 8 - i === +s[1] ? `${F.indexOf(s[0]) || ''}${t.toUpperCase()}${7 - F.indexOf(s[0]) || ''}` : '8').join('/') + ' w - - 0 1'

// משחקון: מזיזים את הכלי שלמדנו ואוספים את כל הכוכבים
export default function Quest({ quest, onDone }) {
  const [s, setS] = useState(quest.from), [left, setLeft] = useState(quest.stars), [n, setN] = useState(0), [prev, setPrev] = useState(null)
  const reset = () => { setPrev(null); setS(quest.from); setLeft(quest.stars); setN(0) }
  useEffect(reset, [quest])
  const to = useMemo(() => reach(quest.piece, s, left), [quest, s, left]), won = !left.length, stuck = !won && (!to.length || (quest.piece === 'p' && left.some(q => +q[1] <= +s[1])))
  const move = (_, t) => { const rest = left.filter(q => q !== t); play(rest.length < left.length ? (rest.length ? 'star' : 'win') : 'move'); setPrev(s); setS(t); setLeft(rest); setN(n + 1); if (!rest.length) onDone?.() }
  return <div className="split"><div className="stage"><Board fen={fenOf(quest.piece, s)} canMove={won ? null : 'w'} moves={{ [s]: to.map(t => ({ to: t })) }} onMove={move} stars={left} label="משחק איסוף כוכבים" last={{ from: prev, to: s }} /><Burst on={won} /></div>
    <div className="panel"><h2>אספו את הכוכבים</h2><p>לחצו על הכלי ואז על משבצת עם נקודה, או גררו אותו. צריך להגיע לכל הכוכבים.</p>
      <p className="score">{quest.stars.map(q => <Star key={q} className={'star ' + (left.includes(q) ? 'off' : '')} />)}<span>{n} מהלכים</span></p>
      {won && <p className="note good" role="status">כל הכבוד! אספתם הכול ב-{n} מהלכים.</p>}{stuck && <p className="note bad" role="status">רגלי לא חוזר אחורה, ונשאר כוכב מאחור. נסו מסלול אחר.</p>}
      <button className="btn alt" onClick={reset}>מתחילים מחדש</button></div></div>
}
