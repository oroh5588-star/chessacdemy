import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Journey from './pages/Journey.jsx'
import Films from './pages/Films.jsx'
import Hunt from './pages/Hunt.jsx'
import Friend from './pages/Friend.jsx'
import Placement from './pages/Placement.jsx'
import Parents from './pages/Parents.jsx'
import Rush from './pages/Rush.jsx'
import Endgames from './pages/Endgames.jsx'
import Values, { Glossary } from './pages/Values.jsx'
import Welcome, { chosen } from './components/Welcome.jsx'
import Lab from './pages/Lab.jsx'
import Arcade from './pages/Arcade.jsx'
import Diary from './pages/Diary.jsx'
import Rivals from './pages/Rivals.jsx'
import Sheets from './pages/Sheets.jsx'
import Workshop, { Shared } from './pages/Workshop.jsx'
import Stories from './pages/Stories.jsx'
import Logo from './components/Logo.jsx'
import Piece, { Face, Star } from './components/Piece.jsx'
import { Buddy, Skyline } from './components/Playful.jsx'
import { SoundButton } from './components/Alive.jsx'
import { play } from './lib/sound.js'
import { useAuth } from './lib/auth.jsx'
import { useProgress } from './lib/progress.jsx'
import Home from './pages/Home.jsx'
import Lesson from './pages/Lesson.jsx'
import Practice from './pages/Practice.jsx'
import Play from './pages/Play.jsx'
import Openings from './pages/Openings.jsx'
import Games from './pages/Games.jsx'
import Secrets from './pages/Secrets.jsx'
import Auth, { Gate } from './pages/Auth.jsx'

// [נתיב, שם, כלי, למי, שם מלא]. למי: 1 נוער ומבוגרים, 2 ילדים, 3 ילדים ונוער, 4 מבוגרים. חמש הראשונות נשארות בסרגל של הטלפון
const NAV = [['/', 'שיעורים', 'k'], ['/practice', 'אימון', 'n'], ['/play', 'משחק', 'r'], ['/famous-games', 'משחקים מפורסמים', 'q', 1], ['/arcade', 'המגרש', 'p', 3], ['/arcade', 'מיומנויות', 'p', 4], ['/lab', 'מעבדה', 'q', 4, 'מעבדת השחמט'], ['/films', 'סרטונים', 'q'], ['/stories', 'סיפורים', 'b', 2], ['/openings', 'פתיחות', 'p', 1], ['/secrets', 'טריקים', 'b', 1], ['/values', 'ערכים', 'k']]
const MAP = [
  ['לומדים', 'k', [['/', 'שיעורים'], ['/films', 'סרטונים'], ['/openings', 'פתיחות', 1], ['/secrets', 'טריקים', 1], ['/stories', 'סיפורים', 2], ['/lab', 'מעבדת השחמט', 1], ['/glossary', 'מילון']]],
  ['מתרגלים', 'n', [['/practice', 'אימון'], ['/rush', 'חידות על זמן'], ['/endgames', 'סיומים'], ['/workshop', 'סדנת החידות'], ['/level-test', 'מבחן רמה']]],
  ['משחקים', 'r', [['/play', 'נגד המחשב'], ['/friend', 'מול חבר'], ['/rivals', 'היריבים', 3], ['/rivals', 'יריבים לפי סגנון', 4], ['/arcade', 'המגרש', 3], ['/arcade', 'מיומנויות', 4], ['/stars', 'ציד הכוכבים', 3]]],
  ['מגלים', 'q', [['/famous-games', 'משחקים מפורסמים', 1], ['/values', 'ערכים'], ['/diary', 'היומן שלי'], ['/worksheets', 'דפי עבודה'], ['/parents', 'להורים ולבתי ספר']]]
]
const fits = (who, mode) => !who || (who === 1 ? mode !== 'kids' : who === 2 ? mode === 'kids' : who === 3 ? mode !== 'adults' : mode === 'adults')
const SiteMap = () => { const { mode } = useProgress(); return <div className="sitemap">{MAP.map(([t, p, links]) => <section key={t}><h2><Piece type={p} color="w" />{t}</h2><ul>{links.filter(l => fits(l[2], mode)).map(([to, name]) => <li key={name}><NavLink to={to} end>{name}</NavLink></li>)}</ul></section>)}</div> }
export const WORLDS = [['kids', 'ילדים', 'bn'], ['teens', 'נוער', 'bn'], ['adults', 'מבוגרים', 'wk']]
const Kids = ({ children }) => useProgress().kids ? children : <Navigate to="/" replace />
const Adult = ({ children }) => useProgress().kids ? <Navigate to="/" replace /> : children

function Header() {
  const { progress, mode, setMode, kids } = useProgress(), { user, logout } = useAuth(), box = useRef(null), { pathname } = useLocation()
  const tabs = NAV.filter(n => fits(n[3], mode)), inMore = !['lesson', 'level', ...tabs.slice(0, 5).map(n => n[0].slice(1))].includes(pathname.split('/')[1])
  return (
    <header className="top">
      <Link to="/" className="logo"><Logo face={kids} /><span><small>בית הספר</small> לשחמט</span></Link>
      <div className="worlds" role="group" aria-label="למי מיועד האתר?"><i className="thumb" aria-hidden="true" />{WORLDS.map(([id, t, m]) => <button key={id} aria-pressed={mode === id} onClick={() => setMode(id)}><Face world={id} id={m} />{t}</button>)}</div>
      <div className="me"><SoundButton /><Link to="/journey" className="stars" aria-label={`הדרך שלי, ${progress.stars} כוכבים`}><Star />{progress.stars}</Link>{user ? <button className="link" onClick={logout}>יציאה</button> : <Link to="/auth" className="link">כניסה</Link>}</div>
      <nav aria-label="ראשי">{tabs.map(([to, name, p, , full], i) => <NavLink key={to} to={to} end={to === '/'} aria-label={full} className={i > 4 ? 'more' : ''}><Piece type={p} color={mode === 'adults' ? 'w' : 'b'} /><span>{name}</span></NavLink>)}<button className={`all ${inMore ? 'here' : ''}`} aria-haspopup="dialog" onClick={() => box.current.showModal()}><i aria-hidden="true" /><span>עוד</span></button></nav>
      <dialog ref={box} className="drawer" aria-label="כל האתר" onClick={e => { if (e.target === box.current || e.target.closest('a')) box.current.close() }}><div><header><b>כל האתר</b><button className="btn alt" onClick={() => box.current.close()}>סגירה</button></header><SiteMap /></div></dialog>
    </header>
  )
}

export default function App() {
  const { pathname } = useLocation(), { kids } = useProgress(), [ask, setAsk] = useState(() => !chosen())
  useEffect(() => { scrollTo(0, 0) }, [pathname])
  useEffect(() => { // צליל עדין לכל לחיצה על כפתור
    const f = e => { const b = e.target.closest?.('a,button'); if (b && !b.disabled && !b.closest('.board,.balloon,.buddy,.fig,.snd,.guide,.stage,.scene')) play('pop') }
    addEventListener('click', f); return () => removeEventListener('click', f)
  }, [])
  if (ask && pathname === '/') return <Welcome onDone={() => setAsk(false)} />
  return <>
    {kids && <Skyline />}
    <Header />
    <main key={pathname.split("/")[1] === "level" ? "" : pathname}><Routes>
      <Route path="/" element={<Home />} />
      <Route path="/level/:levelId" element={<Home />} />
      <Route path="/lesson/:levelId/:lessonId" element={<Lesson />} />
      <Route path="/practice" element={<Practice />} />
      <Route path="/journey" element={<Journey />} />
      <Route path="/films" element={<Films />} />
      <Route path="/rush" element={<Rush />} />
      <Route path="/friend" element={<Friend />} />
      <Route path="/friend/:id" element={<Friend />} />
      <Route path="/level-test" element={<Placement />} />
      <Route path="/parents" element={<Parents />} />
      <Route path="/stars" element={<Hunt />} />
      <Route path="/endgames" element={<Endgames />} />
      <Route path="/values" element={<Values />} />
      <Route path="/stories" element={<Kids><Stories /></Kids>} />
      <Route path="/stories/:id" element={<Kids><Stories /></Kids>} />
      <Route path="/lab" element={<Adult><Lab /></Adult>} />
      <Route path="/arcade" element={<Arcade />} />
      <Route path="/arcade/:id" element={<Arcade />} />
      <Route path="/rivals" element={<Rivals />} />
      <Route path="/workshop" element={<Workshop />} />
      <Route path="/puzzle/:code" element={<Shared />} />
      <Route path="/diary" element={<Diary />} />
      <Route path="/worksheets" element={<Sheets />} />
      <Route path="/glossary" element={<Glossary />} />
      <Route path="/play" element={<Play />} />
      <Route path="/openings" element={<Adult><Openings /></Adult>} />
      <Route path="/famous-games" element={<Adult><Gate><Games /></Gate></Adult>} />
      <Route path="/secrets" element={<Adult><Secrets /></Adult>} />
      <Route path="/auth" element={<Auth />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes></main>
    {kids && <Buddy />}
    <footer><nav aria-label="כל האתר"><SiteMap /></nav><p>האתר נבנה ופותח על ידי אור אוחיון © כל הזכויות שמורות</p></footer>
  </>
}
