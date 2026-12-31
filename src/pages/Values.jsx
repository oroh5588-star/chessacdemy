import { useState } from 'react'
import { Link } from 'react-router-dom'
import Piece from '../components/Piece.jsx'
import { useProgress } from '../lib/progress.jsx'
import { TERMS, VALUES } from '../data/values.js'
export default function Values() {
  const pro = useProgress().mode === 'adults'
  return <div className="page"><header className="head"><h1>ערכים מהלוח</h1><p>מה שחמט מלמד אותנו גם מחוץ למשחק</p></header>
    <ul className="values">{VALUES.map((v, i) => <li key={v.id}><Piece type={v.piece} color={i % 2 ? 'b' : 'w'} /><div><h2>{v.title}</h2><p>{v.text}</p><p className="act"><b>{pro ? 'ליישום' : 'נסו בעצמכם'}:</b> {pro ? v.pro : v.act}</p></div></li>)}</ul>
    <p><Link className="btn" to="/glossary">למילון השחמט</Link></p></div>
}
export function Glossary() {
  const [q, setQ] = useState(''), list = TERMS.filter(t => t.join(' ').includes(q.trim())).sort((a, b) => a[0].localeCompare(b[0], 'he'))
  return <div className="page"><header className="head"><h1>מילון השחמט</h1><p>{TERMS.length} מושגים במילים פשוטות</p></header>
    <label className="find">חיפוש מושג<input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="למשל: ריתוק" /></label>
    <dl className="terms">{list.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>{!list.length && <p>לא נמצא מושג כזה. נסו מילה אחרת.</p>}</div>
}
