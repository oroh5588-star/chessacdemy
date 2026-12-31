import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Piece from '../components/Piece.jsx'
import { PREVIEW, authError, googleOn, useAuth } from '../lib/auth.jsx'

export function Gate({ children }) {
  const { open, loading } = useAuth(), { pathname } = useLocation()
  if (loading) return <p className="wait">טוען</p>
  if (open) return children
  return <div className="gate"><Piece type="r" /><h1>החלק הזה פתוח לרשומים</h1><p>ההרשמה חינם. היא פותחת את השיעורים המתקדמים, את הטריקים ואת המשחקים המפורסמים, וכוללת עדכונים למייל.</p><div className="row"><Link className="btn" to="/auth" state={{ from: pathname }}>הרשמה או כניסה</Link><Link className="btn alt" to="/">חזרה לשיעורים</Link></div></div>
}
export default function Auth() {
  const { signup, login, reset, google } = useAuth(), go = useNavigate(), { state } = useLocation(), [mode, setMode] = useState('signup'), [f, setF] = useState({ name: '', email: '', pass: '' }), [err, setErr] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [g, setG] = useState(false)
  useEffect(() => { let on = true; googleOn().then(x => on && setG(x)); return () => { on = false } }, [])
  const up = mode === 'signup', on = k => e => setF({ ...f, [k]: e.target.value })
  async function send(e) {
    e.preventDefault(); setErr(''); setMsg('')
    if (PREVIEW) return setErr('זו תצוגה מקדימה. ההרשמה פועלת באתר עצמו.')
    if (up && !f.name.trim()) return setErr('כתבו שם.')
    setBusy(true)
    try { up ? await signup(f.name.trim(), f.email.trim(), f.pass) : await login(f.email.trim(), f.pass); go(state?.from || '/', { replace: true }) } catch (x) { setErr(authError(x)) } finally { setBusy(false) }
  }
  async function byGoogle() { setErr(''); setMsg(''); try { await google(); go(state?.from || '/', { replace: true }) } catch (x) { setErr(authError(x)) } }
  async function forgot() { setErr(''); setMsg(''); if (PREVIEW) return setErr('זו תצוגה מקדימה.'); if (!f.email.trim()) return setErr('כתבו קודם את כתובת המייל.'); try { await reset(f.email.trim()); setMsg('אם המייל רשום אצלנו, נשלח אליו קישור לאיפוס.') } catch (x) { setErr(authError(x)) } }
  return <div className="auth"><Piece type="k" /><div><h1>{up ? 'הרשמה' : 'כניסה'}</h1><p>{up ? 'חינם. פותחת את השיעורים המתקדמים, הטריקים והמשחקים המפורסמים.' : 'ברוכים השבים.'}</p>
    {g && <><button className="btn google" onClick={byGoogle}><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M47 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.7 7.2l7.7 6C44.4 38 47 31.8 47 24.6z" /><path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 010-9.2l-7.9-6.2a24 24 0 000 21.6z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-5 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48z" /></svg>כניסה עם Google</button><p>או עם מייל וסיסמה:</p></>}
    <form onSubmit={send}>{up && <label>שם<input id="name" autoComplete="name" value={f.name} onChange={on('name')} required /></label>}<label>מייל<input id="email" type="email" dir="ltr" autoComplete="email" value={f.email} onChange={on('email')} required /></label><label>סיסמה<input id="password" type="password" dir="ltr" minLength="6" autoComplete={up ? 'new-password' : 'current-password'} value={f.pass} onChange={on('pass')} required /></label>
      <div role="alert">{err && <p className="note bad">{err}</p>}{msg && <p className="note good">{msg}</p>}</div><button className="btn" disabled={busy}>{busy ? 'רגע' : up ? 'הרשמה' : 'כניסה'}</button></form>
    <p className="small"><button className="link" onClick={() => { setMode(up ? 'login' : 'signup'); setErr('') }}>{up ? 'כבר רשומים? כניסה' : 'עוד לא רשומים? הרשמה'}</button>{!up && <button className="link" onClick={forgot}>שכחתי סיסמה</button>}</p></div></div>
}
