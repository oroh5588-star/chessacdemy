import { useEffect, useState } from 'react'
import { Chess } from 'chess.js'
import { Link, useParams } from 'react-router-dom'
import { GAMES } from '../data/games.js'
import { Hero3D } from '../components/Stage3D.jsx'
import { Balloons, Butterflies } from '../components/Playful.jsx'
import { Burst, useDrift } from '../components/Alive.jsx'
import Board from '../components/Board.jsx'
import Piece, { Star } from '../components/Piece.jsx'
import { LEVELS, lessonsOf, levelsFor, pieceOf } from '../data/levels.js'
import { PLANS } from '../data/plans.js'
import { MODES } from '../data/modes.js'
import { PUZZLES } from '../data/puzzles.js'
import { useAuth } from '../lib/auth.jsx'
import { days, markDay, streak, today } from '../lib/habit.js'
import { usePuzzle } from '../lib/usePuzzle.js'
import { play } from '../lib/sound.js'
import Missions from '../components/Missions.jsx'
import { useProgress } from '../lib/progress.jsx'

export const dailyPuzzle = () => PUZZLES[today() % PUZZLES.length]
export default function Home() {
  const { mode, kids, progress } = useProgress(), { open } = useAuth(), { levelId } = useParams()
  const level = levelsFor(kids).find(l => l.id === levelId) || LEVELS[0], lessons = lessonsOf(level.id, mode)
  const done = id => progress.completedLessons.includes(id), next = lessons.find(l => !done(l.id)) || lessons[0]
  const p = { level, lessons, done, next, mode, locked: level.locked && !open, text: MODES[mode] }
  return kids ? <Kids {...p} /> : mode === 'teens' ? <Teens {...p} /> : <Adults {...p} />
}

function Levels({ level }) {
  const { kids, mode, progress } = useProgress(), { open } = useAuth()
  return <div className="levels" role="group" aria-label="רמות">{levelsFor(kids).map(l => {
    const ls = lessonsOf(l.id), n = ls.filter(x => progress.completedLessons.includes(x.id)).length
    return <Link key={l.id} to={l.id === 'beginner' ? '/' : '/level/' + l.id} replace preventScrollReset aria-current={l.id === level.id ? 'true' : undefined}><Piece type={l.piece} /><span><b>{l.title}</b><small>{l.locked && !open ? 'דורש הרשמה חינם' : `${n} מתוך ${ls.length} הושלמו`}</small></span></Link>
  })}<Link className="fit" to="/level-test"><Piece type={mode === 'adults' ? 'b' : 'n'} color={mode === 'adults' ? 'w' : 'b'} /><span><b>לא בטוחים?</b><small>מבחן קצר ימצא את הרמה שלכם</small></span></Link></div>
}
const Tips = ({ text, title }) => <section className="tips"><h2>{title}</h2><div>{text.tips.map(t => <article key={t.id}><Piece type={t.piece} /><h3>{t.title}</h3><p>{t.extraDetails}</p><p className="tip">{t.tip}</p></article>)}</div></section>

/* ---------- ילדים: מפת הממלכה ---------- */
function useNarrow() {
  const q = '(max-width:760px)', [n, set] = useState(() => matchMedia(q).matches)
  useEffect(() => { const m = matchMedia(q), f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  return n
}
// הפרש הולך על השביל עד השיעור הבא
function Walker({ spots, goal, W, H }) {
  const [at, setAt] = useState(Math.max(0, goal - 2))
  useEffect(() => { if (at === goal) return; const t = setTimeout(() => setAt(at + Math.sign(goal - at)), 800); return () => clearTimeout(t) }, [at, goal])
  const [x, y] = spots[Math.min(at, spots.length - 1)]
  return <div className="walker" style={{ left: x / W * 100 + '%', top: y / H * 100 + '%' }}><button aria-label="הפרש המטייל" onClick={() => play('n')}><Piece type="n" color="b" /></button></div>
}
function Kids({ level, lessons, done, next, text }) {
  const [night, setNight] = useState(false), drift = useDrift(), narrow = useNarrow(), W = narrow ? 390 : 1200, per = narrow ? 2 : 5, rowH = narrow ? 178 : 215, top = narrow ? 70 : 90
  const spots = lessons.map((_, i) => {
    const r = Math.floor(i / per), k = i % per, c = r % 2 ? per - 1 - k : k, pad = narrow ? 105 : 130
    return [W - pad - c * (W - pad * 2) / (per - 1), top + r * rowH + (!narrow && k % 2 ? 26 : 0)]
  })
  const H = spots.at(-1)[1] + (narrow ? 150 : 175)
  const road = spots.reduce((d, [x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = spots[i - 1]; const same = Math.abs(y - b) < 60; const out = a > W / 2 ? 1 : -1; return d + (same ? `C${(a + x) / 2} ${b} ${(a + x) / 2} ${y} ${x} ${y}` : `C${a + out * (narrow ? 95 : 130)} ${b + 40} ${x + out * (narrow ? 95 : 130)} ${y - 40} ${x} ${y}`) }, '')
  return <div className="kids">
    <section className={'sky ' + (night ? 'night' : '')} {...drift}>
      <svg className="scene" viewBox="0 -480 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <g className="starry" fill="#fff">{Array.from({ length: 34 }, (_, i) => <circle key={i} cx={(i * 397) % 1440} cy={(i * 71) % 560 - 440} r={1.6 + i % 3} style={{ animationDelay: i % 7 * -0.5 + 's' }} />)}</g>
        <g transform="translate(110 -270)"><g className="orb" onClick={() => { setNight(!night); play(night ? 'day' : 'night') }}><g className="rays" stroke="#ffd02e" strokeWidth="9" strokeLinecap="round">{Array.from({ length: 12 }, (_, i) => <path key={i} d="M1080 28V8" transform={`rotate(${i * 30} 1080 112)`} />)}</g><circle cx="1080" cy="112" r="62" fill={night ? '#fff6d6' : '#ffd02e'} />{night ? <g fill="#e8dcb0"><circle cx="1060" cy="92" r="11" /><circle cx="1100" cy="128" r="15" /><circle cx="1096" cy="84" r="6" /></g> : <g fill="none" stroke="#1d2b53" strokeWidth="5" strokeLinecap="round"><path d="M1060 102v8M1100 102v8M1058 126q22 20 44 0" /></g>}</g></g>
        {[[130, -20, 1, 60], [760, -190, 0.7, 84], [420, -330, 0.6, 105]].map(([x, y, z, t], i) => <g key={i} className="cloud" style={{ animationDuration: t + 's', animationDelay: -t * (0.2 + i * 0.22) + 's' }}><path onClick={() => play('b')} transform={`translate(${x} ${y}) scale(${z})`} d="M0 0c0-26 38-34 50-12 14-20 52-10 50 14 26 0 26 34 0 34H0c-26 0-28-34 0-36z" fill="#fff" /></g>)}
        <path className="far" d="M-60 300Q220 170 470 290T980 250T1500 280V440H-60z" fill="#8fdc8a" />
        <g transform="translate(300 108)" onClick={() => play('k')}><path d="M0 70h34v-26h22v26h28v-26h22v26h34v150H0z" fill="#ff8a5c" /><path d="M70 70h14v-26h22v26h34v150H70z" fill="#f06a3d" /><path d="M50 220v-46a20 20 0 0140 0v46z" fill="#7a2c1a" /><path d="M70 44V-6" stroke="#1d2b53" strokeWidth="5" /><path className="flag" fill="#2f7bff" d="M70-8q14-8 26 0t26 0v26q-14 8-26 0t-26 0z" />{[18, 106].map(x => <rect key={x} className="win" x={x} y="104" width="16" height="26" rx="8" />)}</g>
        <path className="near" d="M-60 350Q300 250 640 340T1500 320V440H-60z" fill="#5cc46a" />
        {night && Array.from({ length: 12 }, (_, i) => <circle key={i} className="fly" cx={80 + i * 117} cy={300 + (i * 53) % 90} r="4" fill="#fff59b" style={{ animationDelay: i * -0.7 + 's' }} />)}
      </svg>
      <Hero3D className="cast" tilt={0.3} dist={14} spin={0} look={0.9} cast={[['q', 'w', -2.9, -0.6, 1.75, 0.2], ['n', 'b', -1.35, 0.9, 1.9, 0.5], ['k', 'w', 0.35, -0.9, 1.95], ['r', 'b', 2, 0.5, 1.8, -0.15], ['p', 'w', 3.35, 1.1, 1.6, -0.25]]} />
      <Balloons /><Butterflies />
      <div className="hello"><h1>{text.title}</h1><p>{text.subtitle}</p><Link className="btn" to={`/lesson/${level.id}/${next.id}`}>{lessons.some(l => done(l.id)) ? 'ממשיכים בדרך' : 'יוצאים לדרך'}</Link></div>
    </section>
    <section className="map"><h2>השיעורים</h2>
      <Levels level={level} />
      <div className="land" style={{ aspectRatio: `${W}/${H}` }}>
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <path className="road-edge" d={road} /><path className="road" d={road} />
          {spots.slice(0, -1).map(([x, y], i) => !narrow && i % 2 === 0 && <g key={i} transform={`translate(${x + (narrow ? 0 : 92)} ${y + (narrow ? 96 : 104)}) scale(${narrow ? 0.6 : 1})`}><g className="tree" onClick={() => play('p')}><path d="M0 0l-22 40h44z" fill="#2f9e58" /><path d="M0 18l-28 46h56z" fill="#2f9e58" /><path d="M0 0l22 40H0zM0 18l28 46H0z" fill="#238048" /><rect x="-5" y="62" width="10" height="14" fill="#7a4a2a" /></g></g>)}
        </svg>
        <ol>{lessons.map((l, i) => <li key={l.id} style={{ left: spots[i][0] / W * 100 + '%', top: spots[i][1] / H * 100 + '%' }}>
          <Link to={`/lesson/${level.id}/${l.id}`} className={done(l.id) ? 'done' : l.id === next.id ? 'now' : ''}><span className="disc"><Piece type={pieceOf(l.id)} />{done(l.id) && <Star />}</span><b>{l.title}</b></Link></li>)}</ol>
        <Walker key={level.id} spots={spots} goal={lessons.indexOf(next)} W={W} H={H} />
      </div>
      <Feature kids />
      <Yard />
      <Missions />
      <More kids />
    </section>
    <section className="study"><Daily /></section>
    <Tips text={text} title="הכירו את החברים על הלוח" />
  </div>
}

const movesOf = id => GAMES.find(g => g.id === id).moves.map(m => m.san)
// המשחק המרכזי של כל עולם
const Feature = ({ kids }) => <section className="feature"><Link to={kids ? '/stars' : '/play'}><div className="feature-men" aria-hidden="true">{(kids ? ['r', 'n', 'q'] : ['n', 'k', 'q']).map((p, i) => <Piece key={p} type={p} color={i === 1 ? 'b' : 'w'} />)}</div><div><h2>{kids ? 'ציד הכוכבים' : 'משחק על לוח חי'}</h2><p>{kids ? '30 שלבים! אספו כוכבים, עקפו קירות והיזהרו מהשומר.' : 'שחקו נגד המחשב בתלת־ממד. סובבו את הלוח, הזיזו כלים וראו את המלך נופל במט.'}</p><span className="btn">{kids ? 'יוצאים לציד' : 'למשחק'}</span></div></Link></section>
const Yard = ({ pro }) => <section className="yard-band"><div><h2>{pro ? 'מעבדת השחמט' : 'המגרש'}</h2><p>{pro ? 'מבני רגלים, ממצאי מחקר ותוכנית אימון, לצד תרגילי מיומנות ויריבים לפי סגנון.' : 'משחקי לוח קצרים, יריבים עם אופי וסדנה שבה בונים חידות.'}</p><Link className="btn" to={pro ? '/lab' : '/arcade'}>{pro ? 'למעבדה' : 'לכל המשחקים'}</Link></div><ul>{(pro ? [['/lab', 'q', 'מבני רגלים ומחקר'], ['/rivals', 'n', 'יריבים לפי סגנון'], ['/arcade', 'p', 'מיומנויות'], ['/diary', 'k', 'היומן שלי'], ['/workshop', 'r', 'סדנת החידות'], ['/arcade/memory', 'b', 'זיכרון עמדות']] : [['/rivals', 'n', 'היריבים'], ['/arcade/pawns', 'p', 'מלחמת רגלים'], ['/arcade/tour', 'n', 'מסע הפרש'], ['/arcade/memory', 'b', 'זיכרון'], ['/workshop', 'r', 'סדנת החידות'], ['/diary', 'k', 'היומן שלי']]).map(([to, p, t]) => <li key={to}><Link to={to}><Piece type={p} /><b>{t}</b></Link></li>)}</ul></section>
// משחקים מפורסמים: עמדת הסיום של ארבעה מהם
const CLASSICS = ['opera-game', 'immortal-game', 'byrne-fischer', 'kasparov-topalov'].map(id => { const g = GAMES.find(x => x.id === id), c = new Chess(); let last; for (const m of g.moves) last = c.move(m.san); return { ...g, fen: c.fen(), last } })
const Classics = ({ open = useAuth().open }) => <section className="classics"><div className="classics-top"><div><h2>משחקים מפורסמים</h2><p>{GAMES.length} משחקים שנכנסו להיסטוריה, מהלך אחרי מהלך ועם הסברים.{!open && ' דורש הרשמה חינם.'}</p></div><Link className="btn" to="/famous-games">לכל המשחקים המפורסמים</Link></div><ul>{CLASSICS.map(g => <li key={g.id}><Link to="/famous-games" state={{ id: g.id }}><Board fen={g.fen} last={g.last} label={g.title} /><b>{g.title}</b><span>{g.year}</span></Link></li>)}</ul></section>
// הדרך לכל מה שיש באתר
const More = ({ kids, adults = useProgress().mode === 'adults' }) => <section className="more-row">{[['/films', 'q', 'סרטוני הסבר', 'אנימציות קצרות בתלת־ממד'], ['/rush', 'n', 'חידות', 'כמה מטים בשלוש דקות?'], ['/endgames', 'r', 'אימון סיומים', 'תנו מט למחשב'], ['/friend', 'k', 'משחק מול חבר', 'שולחים קישור ומשחקים'], kids ? ['/stories', 'b', 'סיפורים ליד הלוח', 'סיפורים קצרים עם מסר'] : ['/openings', 'b', 'פתיחות', '20 פתיחות והגנות'], kids ? ['/values', 'k', 'ערכים מהלוח', 'מה שחמט מלמד אותנו'] : ['/secrets', 'k', 'מלכודות', 'תפסו את היריב, ואל תיתפסו']].map(([to, p, t, d], i) => <Link key={to} to={to}><Piece type={p} color={i % 2 && !adults ? 'b' : 'w'} /><b>{t}</b><span>{d}</span></Link>)}</section>

/* חידת היום, פתירה במקום */
function Daily() {
  const d = dailyPuzzle(), z = usePuzzle(d), [hint, setHint] = useState(false), [run, setRun] = useState(streak)
  useEffect(() => { if (z.st === 'win') { markDay(); setRun(streak()) } }, [z.st])
  return <><div className="dayboard"><Board {...z.board} label="חידת היום" /><Burst on={z.st === 'win'} /></div>
    <div className="daytext"><h2>חידת היום</h2><p className="deck">{z.side === 'w' ? 'הלבן' : 'השחור'} בתור. שחקו את המהלך הטוב ביותר, ישר על הלוח.</p>
      <div className="streak"><b>{run ? run === 1 ? 'יום אחד ברצף' : `${run} ימים ברצף` : 'פתרו היום והתחילו רצף'}</b><ol aria-hidden="true">{Array.from({ length: 7 }, (_, i) => today() - 6 + i).map(d => <li key={d} className={days().includes(d) ? 'on' : ''}>{'אבגדהוש'[(d + 4) % 7]}</li>)}</ol></div>
      <div role="status">{z.st === 'win' ? <p className="note good"><b>נכון!</b> {d.explanation}</p> : z.st === 'show' ? <p className="note">{d.explanation}</p> : z.st === 'no' ? <p className="note bad">לא המהלך הזה. נסו שוב.</p> : z.st === 'go' ? <p className="note good">מצוין, ממשיכים.</p> : hint && <p className="note">{d.hint}</p>}</div>
      <div className="row">{!z.over && <button className="btn alt" onClick={() => hint ? z.show() : setHint(true)}>{hint ? 'הצגת הפתרון' : 'רמז'}</button>}{z.over && <button className="btn alt" onClick={z.reset}>שוב</button>}<Link className="btn" to="/practice">לכל החידות</Link></div></div></>
}

/* ---------- נוער: שחר בהרים ---------- */
function Teens({ level, lessons, done, next, locked, text }) {
  const drift = useDrift()
  return <div className="teens">
    <section className="dawn" {...drift}>
      <svg className="hills" viewBox="0 0 1440 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs><linearGradient id="sky" x2="0" y2="1"><stop stopColor="#9fd3d6" /><stop offset=".55" stopColor="#fbeacb" /><stop offset="1" stopColor="#f8cf9d" /></linearGradient><linearGradient id="h1" x2="0" y2="1"><stop stopColor="#7fb7b9" /><stop offset="1" stopColor="#c3d8cb" /></linearGradient><linearGradient id="h2" x2="0" y2="1"><stop stopColor="#458c94" /><stop offset="1" stopColor="#86b7b4" /></linearGradient><linearGradient id="h3" x2="0" y2="1"><stop stopColor="#1f6270" /><stop offset="1" stopColor="#3f838a" /></linearGradient></defs>
        <rect width="1440" height="700" fill="url(#sky)" />
        <g className="l1"><circle className="sunrise" cx="560" cy="330" r="74" fill="#fff6df" /></g>
        <g className="l1"><path d="M-80 520L120 370L240 440L430 270L560 380L700 300L860 420L1040 290L1210 410L1340 330L1540 470V720H-80z" fill="url(#h1)" /><path d="M430 270l-52 47 34-6 20 22 22-26 36 14zM1040 290l-46 32 30-3 18 18 20-20 32 12z" fill="#fff" opacity=".85" /></g>
        <g className="mist"><path d="M-300 470q200-40 420 0t460-6 480 8 460-8 420 6v60H-300z" fill="#fff" opacity=".35" /></g>
        <path className="l2" d="M-80 600L90 470L260 560L470 410L640 540L800 460L980 570L1160 440L1330 550L1540 460V740H-80z" fill="url(#h2)" />
        <path className="l3" d="M-80 640Q180 520 420 590T880 600T1260 560T1560 610V760H-80z" fill="url(#h3)" />
        <g className="birds" fill="none" stroke="#12303a" strokeWidth="3" strokeLinecap="round"><path d="M0 0q9-10 17 0q8-10 17 0M58 24q7-8 13 0q6-8 13 0M-34 34q7-8 13 0q6-8 13 0" /></g>
        <path className="l4" d="M-80 700Q300 610 700 660T1540 640V780H-80z" fill="#12404d" />
      </svg>
      <div className="say"><h1>{text.title}</h1><p className="deck">{text.subtitle}</p><div className="row"><Link className="btn" to={`/lesson/${level.id}/${next.id}`}>{lessons.some(l => done(l.id)) ? 'המשך: ' + next.title : 'מתחילים ללמוד'}</Link><Link className="btn alt" to="/play">משחק נגד המחשב</Link></div></div>
      <Hero3D className="ridge" side={0.2} dist={16.5} wide={1.36} moves={movesOf('reti-tartakower')} />
    </section>
    <section className="shelf"><h2>השיעורים</h2><Levels level={level} />
      <ol key={level.id}>{lessons.map((l, i) => <li key={l.id} style={{ '--i': i }}><Link to={`/lesson/${level.id}/${l.id}`} className={done(l.id) ? 'done' : ''}><Tile l={l} /><span className="cap"><b>{l.title}</b><q>{PLANS[l.id].goal}</q><small>{done(l.id) ? 'הושלם' : locked ? 'דורש הרשמה' : 'הסבר, תרגיל ובוחן'}</small></span></Link></li>)}</ol>
    </section>
    <Classics />
    <Feature />
    <Yard />
    <Missions />
    <More />
    <section className="study"><Daily /></section>
    <Tips text={text} title="שלושה דברים שמנצחים משחקים" />
  </div>
}
const Tile = ({ l }) => { const s = l.content.find(c => c.highlight?.to) || l.content[0]; return <div className="tile"><Board fen={s.fen || l.fen} marks={s.highlight} label={l.title} /></div> }

/* ---------- מבוגרים: מועדון השחמט ---------- */
function Adults({ level, lessons, done, next, locked, text }) {
  const [game, setGame] = useState(() => GAMES.find(g => g.id === 'evergreen-game'))
  return <div className="club">
    <section className="salon">
      <div className="say"><h1>{text.title}</h1><p className="deck">{text.subtitle}</p><div className="row"><Link className="btn" to={`/lesson/${level.id}/${next.id}`}>{lessons.some(l => done(l.id)) ? `המשך: ${next.title}` : 'לשיעור הראשון'}</Link><Link className="btn line" to="/play">משחק נגד המחשב</Link></div></div>
      <Hero3D className="still" side={0.23} tilt={0.5} dist={16.6} wide={1.36} moves={game.moves.map(m => m.san)} />
      <div className="now-playing"><p>על הלוח: <b>{game.title}</b>, {game.year}</p><button className="link" onClick={() => setGame(GAMES[(GAMES.indexOf(game) + 1) % GAMES.length])}>משחק אחר</button></div>
    </section>
    <section className="index"><h2>השיעורים</h2><Levels level={level} />
      <ol>{lessons.map(l => <li key={l.id}><Link to={`/lesson/${level.id}/${l.id}`}><Piece type={pieceOf(l.id)} /><b>{l.title}<small>{PLANS[l.id].goal}</small></b><span>{done(l.id) ? 'הושלם' : locked ? 'דורש הרשמה' : 'לשיעור'}</span></Link></li>)}</ol>
    </section>
    <Classics />
    <Feature />
    <Yard pro />
    <Missions />
    <More />
    <section className="study"><Daily /></section>
    <section className="creed"><h2>שלושה עקרונות לכל משחק</h2><div>{text.tips.map(t => <article key={t.id}><h3>{t.title}</h3><p>{t.extraDetails}</p><p className="tip">{t.tip}</p></article>)}</div></section>
  </div>
}
