import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Piece from '../components/Piece.jsx'
import { PREVIEW, authError, useAuth } from '../lib/auth.jsx'

export function Gate({ children }) {
  const { open, loading } = useAuth(), { pathname } = useLocation()
  if (loading) return <p className="wait">טוען</p>
  if (open) return children
  return <div className="gate"><Piece type="r" /><h1>החלק הזה פתוח לרשומים</h1><p>ההרשמה חינם. היא פותחת את השיעורים המתקדמים, את הטריקים ואת משחקי המופת, וכוללת עדכונים למייל.</p><div className="row"><Link className="btn" to="/auth" state={{ from: pathname }}>הרשמה או כניסה</Link><Link className="btn alt" to="/">חזרה לשיעורים</Link></div></div>
}
export default function Auth() {
  const { signup, login, reset } = useAuth(), go = useNavigate(), { state } = useLocation(), [mode, setMode] = useState('signup'), [f, setF] = useState({ name: '', email: '', pass: '' }), [err, setErr] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  const up = mode === 'signup', on = k => e => setF({ ...f, [k]: e.target.value })
  async function send(e) {
    e.preventDefault(); setErr(''); setMsg('')
    if (PREVIEW) return setErr('זו תצוגה מקדימה. ההרשמה פועלת באתר עצמו.')
    if (up && !f.name.trim()) return setErr('כתבו שם.')
    setBusy(true)
    try { up ? await signup(f.name.trim(), f.email.trim(), f.pass) : await login(f.email.trim(), f.pass); go(state?.from || '/', { replace: true }) } catch (x) { setErr(authError(x)) } finally { setBusy(false) }
  }
  async function forgot() { setErr(''); setMsg(''); if (PREVIEW) return setErr('זו תצוגה מקדימה.'); if (!f.email.trim()) return setErr('כתבו קודם את כתובת המייל.'); try { await reset(f.email.trim()); setMsg('אם המייל רשום אצלנו, נשלח אליו קישור לאיפוס.') } catch (x) { setErr(authError(x)) } }
  return <div className="auth"><Piece type="k" /><div><h1>{up ? 'הרשמה' : 'כניסה'}</h1><p>{up ? 'חינם. פותחת את השיעורים המתקדמים, הטריקים ומשחקי המופת.' : 'ברוכים השבים.'}</p>
    <form onSubmit={send}>{up && <label>שם<input id="name" autoComplete="name" value={f.name} onChange={on('name')} required /></label>}<label>מייל<input id="email" type="email" dir="ltr" autoComplete="email" value={f.email} onChange={on('email')} required /></label><label>סיסמה<input id="password" type="password" dir="ltr" minLength="6" autoComplete={up ? 'new-password' : 'current-password'} value={f.pass} onChange={on('pass')} required /></label>
      <div role="alert">{err && <p className="note bad">{err}</p>}{msg && <p className="note good">{msg}</p>}</div><button className="btn" disabled={busy}>{busy ? 'רגע' : up ? 'הרשמה' : 'כניסה'}</button></form>
    <p className="small"><button className="link" onClick={() => { setMode(up ? 'login' : 'signup'); setErr('') }}>{up ? 'כבר רשומים? כניסה' : 'עוד לא רשומים? הרשמה'}</button>{!up && <button className="link" onClick={forgot}>שכחתי סיסמה</button>}</p></div></div>
}
