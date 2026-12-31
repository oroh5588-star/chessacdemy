import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Replay from '../components/Replay.jsx'
import { GAMES } from '../data/games.js'
export default function Games() {
  const { state } = useLocation()
  const [g, setG] = useState(() => GAMES.find(x => x.id === state?.id) || GAMES[0]), moves = useMemo(() => g.moves.map(m => ({ san: m.san, text: m.comment || '' })), [g])
  return <div className="page"><header className="head"><h1>משחקים מפורסמים</h1><p>המשחקים הקלאסיים של ההיסטוריה, מהלך אחרי מהלך</p></header>
    <div className="chips">{GAMES.map(x => <button key={x.id} aria-pressed={x === g} onClick={() => setG(x)}>{x.title}</button>)}</div>
    <div className="intro"><h2>{g.players}, {g.year}</h2><p>{g.summary}</p></div>
    <Replay moves={moves} intro={<><h3>הרעיון המרכזי</h3><p>{g.strategy}</p></>} /></div>
}
