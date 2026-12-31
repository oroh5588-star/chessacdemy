import { useMemo, useState } from 'react'
import Board from '../components/Board.jsx'
import Logo from '../components/Logo.jsx'
import { ONE, TWO } from '../data/mates.js'
// אותו מספר דף נותן תמיד אותן חידות, כדי שאפשר יהיה להדפיס שוב
const mix = (l, seed) => { let s = seed * 7919 + 13; const r = () => (s = (s * 48271) % 2147483647) / 2147483647; return l.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]) }
export default function Sheets() {
  const [kind, setKind] = useState(1), [n, setN] = useState(6), [no, setNo] = useState(1), [ans, setAns] = useState(true), [title, setTitle] = useState('')
  const src = kind === 1 ? ONE : TWO, pages = Math.floor(src.length / n), list = useMemo(() => mix(src, 5).slice((no - 1) * n, no * n), [kind, n, no]), what = kind === 1 ? 'מט במהלך אחד' : 'מט בשני מהלכים'
  const Head = ({ t }) => <header><Logo /><div><b>{title || 'דף עבודה בשחמט'}</b><span>{t}, דף {no}</span></div></header>
  return <div className="page printable"><header className="head"><h1>דפי עבודה</h1><p>מדפיסים, מחלקים ופותרים בעיפרון</p></header>
    <form className="panel sheet-form" onSubmit={e => { e.preventDefault(); window.print() }}>
      <div className="chips"><span>סוג החידות</span>{[[1, 'מט במהלך אחד'], [2, 'מט בשני מהלכים']].map(([v, t]) => <button type="button" key={v} aria-pressed={kind === v} onClick={() => { setKind(v); setNo(1) }}>{t}</button>)}</div>
      <div className="chips"><span>חידות בדף</span>{[4, 6, 9].map(v => <button type="button" key={v} aria-pressed={n === v} onClick={() => { setN(v); setNo(1) }}>{v}</button>)}</div>
      <div className="chips"><span>דף פתרונות</span>{[[true, 'עם'], [false, 'בלי']].map(([v, t]) => <button type="button" key={t} aria-pressed={ans === v} onClick={() => setAns(v)}>{t}</button>)}</div>
      <label>כותרת לדף, לא חובה<input value={title} onChange={e => setTitle(e.target.value)} maxLength="40" placeholder="למשל: חוג שחמט, מפגש 3" /></label>
      <div className="row"><button className="btn">הדפסה</button><button type="button" className="btn alt" disabled={no >= pages} onClick={() => setNo(no + 1)}>לדף הבא</button><button type="button" className="btn alt" disabled={no < 2} onClick={() => setNo(no - 1)}>לדף הקודם</button><p>דף {no} מתוך {pages}</p></div></form>
    <section className={`sheet n${n}`}><Head t={what} /><p className="who">שם: <i /> תאריך: <i /></p><ol>{list.map(([f], i) => <li key={f}><p><b>{i + 1}.</b> {f.split(' ')[1] === 'w' ? 'הלבן' : 'השחור'} בתור</p><Board fen={f} side={f.split(' ')[1]} label={`חידה ${i + 1}`} /><p className="line">{kind === 1 ? '' : '1.'}</p></li>)}</ol></section>
    {ans && <section className="sheet answers"><Head t={'פתרונות: ' + what} /><ol>{list.map(([f, s], i) => <li key={f}><b>{i + 1}.</b> <bdi>{s.join(' ')}</bdi></li>)}</ol><p>K מלך, Q מלכה, R צריח, B רץ, N פרש. מהלך בלי אות גדולה הוא של רגלי. הסימן # הוא מט.</p></section>}</div>
}
