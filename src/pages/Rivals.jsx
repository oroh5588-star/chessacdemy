import { Link } from 'react-router-dom'
import Piece, { Star } from '../components/Piece.jsx'
import { RIVALS, rivals } from '../data/rivals.js'
import { useProgress } from '../lib/progress.jsx'
export default function Rivals() {
  const { progress, mode } = useProgress(), won = progress.rivals
  return <div className="page"><header className="head"><h1>{mode === 'adults' ? 'יריבים לפי סגנון' : 'היריבים'}</h1><p>{won.length ? `ניצחתם ${won.length} מתוך ${RIVALS.length}` : 'לכל אחד סגנון משלו. את מי תנצחו קודם?'}</p></header>
    <ol className="rivals">{rivals(mode).map(r => <li key={r.id} className={won.includes(r.id) ? 'won' : ''}><Piece type={r.id} color={mode === 'adults' ? 'w' : 'b'} /><div><h2>{r.name}</h2><p className="lvl" aria-label={`רמה ${r.hard} מתוך 5`}>{[1, 2, 3, 4, 5].map(i => <i key={i} className={i <= r.hard ? 'on' : ''} />)}{won.includes(r.id) && <span><Star />ניצחתם</span>}</p><p>{r.how}</p><p className="act"><b>{mode === 'adults' ? 'הגישה המומלצת' : 'איך מנצחים'}:</b> {r.tip}</p><Link className="btn" to="/play" state={{ rival: r.id }}>{won.includes(r.id) ? 'משחק חוזר' : 'למשחק'}</Link></div></li>)}</ol></div>
}
