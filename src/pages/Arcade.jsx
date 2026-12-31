import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Board from '../components/Board.jsx'
import Pad, { squares } from '../components/Pad.jsx'
import Piece from '../components/Piece.jsx'
import { Burst } from '../components/Alive.jsx'
import { bump } from '../lib/diary.js'
import * as P from '../lib/pawns.js'
import { read, useProgress, write } from '../lib/progress.jsx'
import { play } from '../lib/sound.js'

const KEY = 'chess-academy-arcade', best = () => read(KEY, {})
// שומר שיא. כל שיא ראשון בשלב נותן כוכבים
function useBest() {
  const [b, set] = useState(best), { bonus } = useProgress()
  return [b, (id, v, less) => { bump('arcade'); bonus('arc-' + id, 2); const o = best(), n = { ...o, [id]: o[id] == null ? v : less ? Math.min(o[id], v) : Math.max(o[id], v) }; write(KEY, n); set(n) }]
}
const Top = ({ g, note }) => <header className="head"><div><Link to="/arcade">{useProgress().mode === 'adults' ? 'לכל התרגילים' : 'לכל המשחקים'}</Link><h1>{g.title}</h1></div>{note && <p>{note}</p>}</header>
const Pick = ({ label, list, value, onPick }) => <div className="chips" role="group" aria-label={label}>{list.map(([v, t]) => <button key={v} aria-pressed={v === value} onClick={() => onPick(v)}>{t}</button>)}</div>

/* מלחמת רגלים */
function Pawns({ g }) {
  const [lv, setLv] = useState(1), [s, setS] = useState({ p: P.start(), last: null }), [b, save] = useBest(), { kids } = useProgress(), win = P.winner(s.p), over = win !== 0
  const reset = l => { setLv(l); setS({ p: P.start(), last: null }) }
  const go = m => { play(m[2] ? 'take' : 'move'); setS({ p: P.apply(s.p, m), last: { from: P.sq(m[0]), to: P.sq(m[1]) } }) }
  useEffect(() => { if (over || s.p.side > 0) return; const t = setTimeout(() => go(P.best(s.p, [2, 4, 7][lv], [0.35, 0.08, 0][lv], 700)), 550); return () => clearTimeout(t) }, [s])
  useEffect(() => { if (win > 0) { play('win'); save('pawns-' + lv, 1) } else if (win < 0) play('bad') }, [win])
  const legal = useMemo(() => { const o = {}; if (!over && s.p.side > 0) for (const m of P.moves(s.p)) (o[P.sq(m[0])] ||= []).push({ to: P.sq(m[1]), m }); return o }, [s])
  return <div className="page"><Top g={g} note={b['pawns-' + lv] ? 'את הרמה הזאת כבר ניצחתם' : ''} /><div className="split"><div className="stage"><Board fen={P.fen(s.p)} canMove={over || s.p.side < 0 ? null : 'w'} moves={legal} last={s.last} onMove={(f, t) => go(legal[f].find(x => x.to === t).m)} label="מלחמת רגלים" /><Burst on={win > 0} /></div>
    <div className="panel"><h2>מי יגיע ראשון לקצה?</h2><p>יש רק רגלים. הם הולכים קדימה ומכים באלכסון, כמו במשחק רגיל. מי שמגיע ראשון לשורה האחרונה מנצח. מי שאין לו מהלך, מפסיד.</p><Pick label="רמה" list={[[0, 'קל'], [1, 'בינוני'], [2, 'קשה']]} value={lv} onPick={reset} />
      <p className="status" role="status">{win > 0 ? 'ניצחתם!' : win < 0 ? 'המחשב ניצח הפעם.' : s.p.side > 0 ? 'התור שלכם, בלבן' : 'המחשב חושב'}</p>{!kids && <p>המשחקון הזה מלמד על רגלי חופשי, על פריצה ועל ספירת מהלכים, בדיוק כמו בסיומים.</p>}<div className="row"><button className="btn" onClick={() => reset(lv)}>משחק חדש</button></div></div></div></div>
}

/* מסע הפרש */
const JUMPS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]
const hops = (s, n, seen) => JUMPS.map(([x, y]) => [s.charCodeAt(0) - 97 + x, +s[1] + y]).filter(([x, y]) => x >= 0 && x < n && y > 0 && y <= n).map(([x, y]) => 'abcdefgh'[x] + y).filter(t => !seen.includes(t))
// מחפש המשך עד הסוף. null: אין המשך, undefined: לא הספקנו לבדוק
function finish(path, n) {
  let left = 60000; const walk = p => { if (p.length === n * n) return p; if (!left--) throw 0; for (const t of hops(p.at(-1), n, p).map(t => [hops(t, n, [...p, t]).length, t]).sort((a, b) => a[0] - b[0])) { const r = walk([...p, t[1]]); if (r) return r } return null }
  try { return walk(path)?.[path.length] || null } catch { return undefined }
}
function Tour({ g }) {
  const [n, setN] = useState(5), [path, setPath] = useState(['a1']), [tip, setTip] = useState(null), [b, save] = useBest(), next = hops(path.at(-1), n, path), won = path.length === n * n, stuck = !won && !next.length
  const reset = k => { setN(k); setPath(['a1']); setTip(null) }
  const tap = s => { if (!next.includes(s)) return; const p = [...path, s]; setTip(null); setPath(p); if (p.length === n * n) { play('win'); save('tour-' + n, 1) } else play(hops(s, n, p).length ? 'move' : 'bad') }
  const hint = () => { const r = finish(path, n); setTip(r === null ? 'none' : r || 'far') }
  return <div className="page"><Top g={g} note={`${path.length} מתוך ${n * n}`} /><div className="split"><div className="stage"><Pad n={n} label="מסע הפרש" off={won} onTap={tap} cell={s => { const i = path.indexOf(s), here = s === path.at(-1); return { p: here ? ['n', 'w'] : null, cls: here ? 'm-from' : i >= 0 ? 'walked' : tip === s ? 'm-to' : '', say: i >= 0 && !here ? 'ביקרנו' : next.includes(s) ? 'אפשר לקפוץ' : '', body: i >= 0 && !here ? <em>{i + 1}</em> : next.includes(s) ? <b className="spot" /> : null } }} /><Burst on={won} /></div>
    <div className="panel"><h2>לבקר בכל משבצת, פעם אחת</h2><p>הפרש קופץ כרגיל. אסור לחזור למשבצת שכבר ביקרתם בה. לחצו על אחת הנקודות.</p><Pick label="גודל הלוח" list={[5, 6, 7, 8].map(k => [k, `${k} על ${k}${b['tour-' + k] ? ' ✓' : ''}`])} value={n} onPick={reset} />
      <div role="status">{won ? <p className="note good"><b>המסע הושלם!</b> ביקרתם בכל {n * n} המשבצות.</p> : stuck ? <p className="note bad">הפרש נתקע. חזרו כמה צעדים ונסו דרך אחרת.</p> : tip === 'none' ? <p className="note bad">מכאן כבר אי אפשר לסיים. חזרו צעד אחד לפחות.</p> : tip === 'far' ? <p className="note">מוקדם מדי לדעת. התחילו מהמשבצות שליד הקצה.</p> : tip && <p className="note">קפצו אל המשבצת המסומנת.</p>}</div>
      <div className="row"><button className="btn" disabled={path.length < 2} onClick={() => { setPath(path.slice(0, -1)); setTip(null) }}>צעד אחורה</button>{!won && <button className="btn alt" onClick={hint}>רמז</button>}<button className="btn alt" onClick={() => reset(n)}>מחדש</button></div></div></div></div>
}

/* שמונה מלכות */
const sees = (a, b) => a[0] === b[0] || a[1] === b[1] || Math.abs(a.charCodeAt(0) - b.charCodeAt(0)) === Math.abs(a[1] - b[1])
function Queens({ g }) {
  const [n, setN] = useState(5), [q, setQ] = useState([]), [b, save] = useBest(), bad = q.filter(a => q.some(x => x !== a && sees(a, x))), won = q.length === n && !bad.length
  const tap = s => { const l = q.includes(s) ? q.filter(x => x !== s) : q.length < n ? [...q, s] : q; if (l === q) { play('bad'); return } setQ(l); const clash = l.some(a => l.some(x => x !== a && sees(a, x))); if (l.length === n && !clash) { play('win'); save('queens-' + n, 1) } else play(clash ? 'bad' : 'move') }
  return <div className="page"><Top g={g} note={`${q.length} מתוך ${n}`} /><div className="split"><div className="stage"><Pad n={n} label="שמונה מלכות" off={won} onTap={tap} cell={s => ({ p: q.includes(s) ? ['q', 'w'] : null, cls: bad.includes(s) ? 'm-threat' : '' })} /><Burst on={won} /></div>
    <div className="panel"><h2>{n} מלכות, בלי שום איום</h2><p>הציבו {n} מלכות כך שאף אחת לא מאיימת על אחרת: לא בשורה, לא בטור ולא באלכסון. לחיצה נוספת מסירה כלי.</p><Pick label="גודל הלוח" list={[4, 5, 6, 7, 8].map(k => [k, `${k}${b['queens-' + k] ? ' ✓' : ''}`])} value={n} onPick={k => { setN(k); setQ([]) }} />
      <div role="status">{won ? <p className="note good"><b>פתרתם!</b> {n < 8 ? 'מוכנים ללוח גדול יותר?' : 'יש 92 פתרונות ללוח המלא. מצאתם אחד מהם.'}</p> : bad.length > 0 && <p className="note bad">הכלים המסומנים מאיימים זה על זה.</p>}</div>
      <div className="row"><button className="btn alt" onClick={() => setQ([])}>ניקוי הלוח</button></div></div></div></div>
}

/* זיכרון */
const deal = k => { const all = squares(8).sort(() => Math.random() - 0.5), kinds = 'qrrbbnnppppk'; return all.filter(s => s[1] > 1 && s[1] < 8).slice(0, k).map((s, i) => [s, kinds[(i * 5 + Math.floor(Math.random() * 12)) % 12], Math.random() < 0.5 ? 'w' : 'b']) }
function Memory({ g }) {
  const [s, setS] = useState(null), [left, setLeft] = useState(0), [b, save] = useBest(), [hold, setHold] = useState(0)
  const open = k => { setS({ k, goal: deal(k + 2), put: [], st: 'look' }); setLeft(3 + k); setHold(0) }
  useEffect(() => { if (s?.st !== 'look') return; if (!left) { setS({ ...s, st: 'build' }); return } const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t) }, [s, left])
  const tray = s ? s.goal.filter((_, i) => !s.put.some(p => p[1] === i)) : [], pick = tray[Math.min(hold, tray.length - 1)]
  const tap = q => { if (s?.st !== 'build') return; const was = s.put.find(p => p[0] === q); play('move'); if (was) setS({ ...s, put: s.put.filter(p => p !== was) }); else if (pick) setS({ ...s, put: [...s.put, [q, s.goal.indexOf(pick)]] }) }
  const right = p => { const x = s.goal[p[1]]; return s.goal.some(y => y[0] === p[0] && y[1] === x[1] && y[2] === x[2]) }
  const check = () => { const ok = s.put.every(right); play(ok ? 'good' : 'bad'); setS({ ...s, st: ok ? 'ok' : 'no' }); if (ok) save('memory', s.k) }
  const show = q => { if (!s) return null; const l = s.st === 'look' || s.st === 'no' ? s.goal.find(x => x[0] === q) : null, p = s.put.find(x => x[0] === q), x = l || (s.st !== 'no' && p && s.goal[p[1]]); return { p: x ? [x[1], x[2]] : null, cls: s.st === 'no' && p && !right(p) ? 'm-threat' : s.st === 'no' && l && !s.put.some(z => z[0] === q && right(z)) ? 'm-to' : '' } }
  return <div className="page"><Top g={g} note={b.memory ? `השיא שלכם: שלב ${b.memory}` : ''} /><div className="split"><div className="stage"><Pad label="זיכרון" cell={show} onTap={tap} /><Burst on={s?.st === 'ok'} /></div>
    <div className="panel">{!s ? <><h2>להסתכל, לזכור, לבנות</h2><p>כלים יופיעו על הלוח לכמה שניות וייעלמו. החזירו כל כלי למקומו. בכל שלב נוסף עוד כלי.</p><button className="btn" onClick={() => open(1)}>מתחילים</button></> : <><h2>שלב {s.k}</h2>
      {s.st === 'look' && <><p>זכרו איפה עומד כל כלי.</p><p className="count" role="timer">{left}</p></>}
      {s.st === 'build' && <><p>{tray.length ? 'בחרו כלי, ולחצו על המשבצת שלו. לחיצה על כלי בלוח מחזירה אותו.' : 'כל הכלים על הלוח. בטוחים?'}</p><div className="tray">{tray.map((x, i) => <button key={i} aria-pressed={x === pick} aria-label={x[2] === 'w' ? 'כלי לבן' : 'כלי שחור'} onClick={() => setHold(i)}><Piece type={x[1]} color={x[2]} /></button>)}</div><button className="btn" disabled={!!tray.length} onClick={check}>בדיקה</button></>}
      <div role="status">{s.st === 'ok' && <p className="note good"><b>זיכרון מצוין!</b> כל הכלים במקום.</p>}{s.st === 'no' && <p className="note bad">לא בדיוק. עכשיו הלוח מראה את העמדה הנכונה.</p>}</div>{s.st === 'ok' && <button className="btn" onClick={() => open(Math.min(12, s.k + 1))}>לשלב הבא</button>}{s.st === 'no' && <button className="btn" onClick={() => open(s.k)}>מנסים שוב את השלב</button>}</>}</div></div></div>
}

/* צייד המשבצות */
const any = not => { const l = squares(8).filter(s => s !== not); return l[Math.floor(Math.random() * l.length)] }
function Squares({ g }) {
  const [s, setS] = useState(null), [help, setHelp] = useState(true), [b, save] = useBest(), end = useRef(false), over = s && s.left <= 0
  useEffect(() => { if (!s || over) return; const t = setInterval(() => setS(x => ({ ...x, left: x.left - 1 })), 1000); return () => clearInterval(t) }, [!!s, over])
  useEffect(() => { if (over && !end.current) { end.current = true; play('win'); if (s.ok) save('squares', s.ok) } }, [over])
  const tap = q => { if (!s || over) return; const ok = q === s.goal; play(ok ? 'star' : 'bad'); setS({ ...s, ok: s.ok + (ok ? 1 : 0), goal: ok ? any(q) : s.goal, flash: [q, ok] }) }
  return <div className="page"><Top g={g} note={b.squares ? `השיא שלכם: ${b.squares}` : ''} /><div className="split"><div className="stage"><Pad label="לוח המשבצות" coords={help} onTap={tap} cell={q => ({ cls: s?.flash?.[0] === q ? s.flash[1] ? 'm-to' : 'm-threat' : '' })} /><Burst on={over && s.ok > 0 && s.ok >= (b.squares || 0)} /></div>
    <div className="panel">{!s || over ? <><h2>{over ? `${s.ok} משבצות בחצי דקה` : 'חצי דקה. כמה משבצות תמצאו?'}</h2><p>נבקש משבצת בשם, למשל e4. מצאו אותה על הלוח. הטור הוא האות, והשורה היא המספר.</p><Pick label="עזרה" list={[[true, 'עם אותיות ומספרים'], [false, 'בלי עזרה']]} value={help} onPick={setHelp} /><button className="btn" onClick={() => { end.current = false; setS({ ok: 0, left: 30, goal: any() }) }}>{over ? 'עוד סיבוב' : 'מתחילים'}</button></> : <><p>מצאו את</p><p className="count target" role="status"><bdi>{s.goal}</bdi></p><p className="status">{s.left} שניות, {s.ok} נמצאו</p></>}</div></div></div>
}

export const GAMES = [
  { id: 'pawns', piece: 'p', title: 'מלחמת רגלים', text: 'רק רגלים. מי יגיע ראשון לקצה?', pro: { title: 'מרוץ הרגלים', text: 'פריצה, ספירת מהלכים ורגלי עובר, מול המחשב.' }, el: Pawns },
  { id: 'tour', piece: 'n', title: 'מסע הפרש', text: 'קופצים על כל הלוח בלי לחזור.', pro: { title: 'מסלול הפרש', text: 'בעיה מתמטית קלאסית: ביקור בכל משבצת, פעם אחת.' }, el: Tour },
  { id: 'queens', piece: 'q', title: 'שמונה מלכות', text: 'חידה מפורסמת, מלוח קטן ועד לוח מלא.', pro: { title: 'בעיית שמונה המלכות', text: 'חידת הצבה מפורסמת, מלוח קטן ועד לוח מלא.' }, el: Queens },
  { id: 'memory', piece: 'b', title: 'זיכרון של אלופים', text: 'מסתכלים כמה שניות ובונים מחדש.', pro: { title: 'זיכרון עמדות', text: 'שחזור עמדה מהזיכרון, ברמת קושי עולה.' }, el: Memory },
  { id: 'squares', piece: 'r', title: 'צייד המשבצות', text: 'איפה e4? לומדים את הלוח מהר.', pro: { title: 'קואורדינטות', text: 'זיהוי משבצות מהיר, בסיס לקריאת רישום.' }, el: Squares }
]
export default function Arcade() {
  const { mode } = useProgress(), pro = mode === 'adults', list = pro ? GAMES.map(x => ({ ...x, ...x.pro })) : GAMES, { id } = useParams(), g = list.find(x => x.id === id)
  if (g) return <g.el g={g} />
  if (id) return <Navigate to="/arcade" replace />
  return <div className="page"><header className="head"><h1>{pro ? 'מיומנויות' : 'המגרש'}</h1><p>{pro ? 'תרגילים קצרים וממוקדים. כל אחד מחזק יכולת אחת.' : 'משחקי לוח קצרים. כל אחד מחזק משהו אחר.'}</p></header>
    <ul className="yard">{[...list.map(x => ['/arcade/' + x.id, x.piece, x.title, x.text]), ...(pro ? [['/lab', 'k', 'מעבדת השחמט', 'מבני רגלים, מחקר ותוכנית אימון.'], ['/rivals', 'k', 'יריבים לפי סגנון', 'שישה סגנונות משחק, מהתוקף ועד הפוזיציוני.'], ['/workshop', 'p', 'סדנת החידות', 'הרכבת בעיות מט ובדיקת הפתרון.']] : [['/stars', 'k', 'ציד הכוכבים', '30 שלבים עם קירות ושומרים.'], ['/rivals', 'k', 'היריבים', 'שישה יריבים, ולכל אחד סגנון משלו.'], ['/workshop', 'p', 'סדנת החידות', 'בונים חידה ושולחים לחבר.']])].map(([to, p, t, d], i) => <li key={to}><Link to={to}><Piece type={p} color={(i + (i >> 2)) % 2 ? 'b' : 'w'} /><span><b>{t}</b>{d}</span></Link></li>)}</ul></div>
}
