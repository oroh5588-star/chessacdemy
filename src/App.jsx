import { useEffect } from 'react'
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
import Arcade from './pages/Arcade.jsx'
import Diary from './pages/Diary.jsx'
import Rivals from './pages/Rivals.jsx'
import Sheets from './pages/Sheets.jsx'
import Workshop, { Shared } from './pages/Workshop.jsx'
import Stories from './pages/Stories.jsx'
import Logo from './components/Logo.jsx'
import Piece, { Star } from './components/Piece.jsx'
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

const NAV = [['/', 'שיעורים', 'k'], ['/films', 'סרטונים', 'q'], ['/practice', 'אימון', 'n'], ['/play', 'משחק', 'r'], ['/openings', 'פתיחות', 'p', 1], ['/arcade', 'המגרש', 'p', 0, 1], ['/famous-games', 'משחקים מפורסמים', 'q', 1, 1], ['/stories', 'סיפורים', 'b', 0, 0, 1]]
export const WORLDS = [['kids', 'ילדים'], ['teens', 'נוער'], ['adults', 'מבוגרים']]
const Kids = ({ children }) => useProgress().kids ? children : <Navigate to="/" replace />
const Adult = ({ children }) => useProgress().kids ? <Navigate to="/" replace /> : children

function Header() {
  const { progress, mode, setMode, kids } = useProgress(), { user, logout } = useAuth()
  return (
    <header className="top">
      <Link to="/" className="logo"><Logo face={kids} /><span><small>בית הספר</small> לשחמט</span></Link>
      <div className="worlds" role="group" aria-label="בחירת מסלול">{WORLDS.map(([id, t]) => <button key={id} aria-pressed={mode === id} onClick={() => setMode(id)}>{t}</button>)}</div>
      <div className="me"><SoundButton /><Link to="/journey" className="stars" aria-label={`הדרך שלי, ${progress.stars} כוכבים`}><Star />{progress.stars}</Link>{user ? <button className="link" onClick={logout}>יציאה</button> : <Link to="/auth" className="link">כניסה</Link>}</div>
      <nav aria-label="ראשי">{NAV.filter(n => kids ? !n[3] : !n[5]).map(([to, t, p, , more]) => <NavLink key={to} to={to} end={to === '/'} className={more && !kids ? 'more' : ''}><Piece type={p} color={mode === "adults" ? "w" : "b"} />{t}</NavLink>)}</nav>
    </header>
  )
}

export default function App() {
  const { pathname } = useLocation(), { kids } = useProgress()
  useEffect(() => { scrollTo(0, 0) }, [pathname])
  useEffect(() => { // צליל עדין לכל לחיצה על כפתור
    const f = e => { const b = e.target.closest?.('a,button'); if (b && !b.disabled && !b.closest('.board,.balloon,.buddy,.fig,.snd,.guide,.stage,.scene')) play('pop') }
    addEventListener('click', f); return () => removeEventListener('click', f)
  }, [])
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
    <footer><nav aria-label="עוד באתר">{!kids && <><Link to="/famous-games">משחקים מפורסמים</Link><Link to="/secrets">טריקים</Link></>}<Link to="/values">ערכים</Link><Link to="/glossary">מילון</Link><Link to="/friend">משחק מול חבר</Link><Link to="/diary">היומן שלי</Link><Link to="/worksheets">דפי עבודה</Link><Link to="/parents">להורים ולבתי ספר</Link></nav><p>האתר נבנה ופותח על ידי אור אוחיון © כל הזכויות שמורות</p></footer>
  </>
}
