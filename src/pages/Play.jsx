import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import Board from '../components/Board.jsx'
import Board3D from '../components/Board3D.jsx'
import Piece from '../components/Piece.jsx'
import Review from '../components/Review.jsx'
import { useEngine } from '../lib/useEngine.js'
import { read, useProgress, write } from '../lib/progress.jsx'
import { Burst } from '../components/Alive.jsx'
import { rival } from '../data/rivals.js'
import { saveGame } from '../lib/diary.js'
import { play } from '../lib/sound.js'

export const VIEW = 'chess-academy-view'
const KEY = 'chess-academy-game', VAL = { p: 1, n: 3, b: 3, r: 5, q: 9 }, ORDER = 'qrbnp'
const LEVELS = [['easy', 'קל'], ['medium', 'בינוני'], ['hard', 'קשה'], ['grandmaster', 'רב-אומן'], ['friend', 'חבר לידי']]
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const fresh = (level, side, mins) => ({ level, side, mins, moves: [], time: mins ? { w: mins * 60, b: mins * 60 } : null, over: null })

// תלת־ממד הוא ברירת המחדל במסך רחב. בטלפון ובמצב של פחות תנועה מתחילים בלוח הרגיל
export const first = () => read(VIEW, matchMedia('(min-width:760px)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches ? '3d' : '2d')
export default function Play() {
  const { kids, mode, winRival } = useProgress(), think = useEngine(), { state } = useLocation(), nav = useNavigate()
  const [g, setG] = useState(() => { if (rival(state?.rival)) return fresh(state.rival, 'w', 0); const s = read(KEY, null); return s?.moves && s.side ? s : fresh(kids ? 'easy' : 'medium', 'w', 0) })
  const [busy, setBusy] = useState(false), [hint, setHint] = useState(null), [flip, setFlip] = useState(false), [setup, setSetup] = useState(null), [rev, setRev] = useState(false), run = useRef(0)
  const [view, setView] = useState(first), Table = view === '3d' ? Board3D : Board, show = v => { setView(v); write(VIEW, v) }
  const c = useMemo(() => { const x = new Chess(); try { for (const m of g.moves) x.move(m) } catch { /* משחק שמור פגום */ } return x }, [g.moves])
  const hist = useMemo(() => c.history({ verbose: true }), [c]), turn = c.turn(), duo = g.level === 'friend', mine = duo || turn === g.side, ended = g.over || c.isGameOver()
  const rv = rival(g.level, mode), foe = rv ? rv.name : 'המחשב'
  useEffect(() => write(KEY, g), [g])
  useEffect(() => { if (state?.rival) nav('/play', { replace: true, state: null }) }, []) // רענון לא יתחיל את המשחק מחדש
  useEffect(() => { // משחק שהסתיים נשמר ביומן
    if (!ended || g.moves.length < 4) return
    const w = g.over ? g.over.win : c.isCheckmate() ? (turn === 'w' ? 'b' : 'w') : null
    saveGame({ level: g.level, side: g.side, moves: g.moves, res: duo ? 'duo' : !w ? 'draw' : w === g.side ? 'win' : 'loss' })
    if (rv && w === g.side) winRival(rv.id)
  }, [ended])
  useEffect(() => {
    if (ended || mine) return
    const id = ++run.current; setBusy(true)
    const seen = hist.map(m => m.before), t0 = Date.now()
    think(c.fen(), g.level, seen).then(m => setTimeout(() => {
      if (id !== run.current || !m) return
      setBusy(false); push({ from: m.from, to: m.to, promotion: m.promotion })
    }, Math.max(0, 450 - (Date.now() - t0))))
    return () => { run.current++; setBusy(false) }
  }, [g.moves, g.side, ended])
  useEffect(() => {
    if (!g.time || ended || !g.moves.length) return
    const t = setInterval(() => setG(x => { if (!x.time || x.over) return x; const left = x.time[turn] - 1; return { ...x, time: { ...x.time, [turn]: Math.max(0, left) }, over: left <= 0 ? { win: turn === 'w' ? 'b' : 'w', why: 'נגמר הזמן' } : null } }), 1000)
    return () => clearInterval(t)
  }, [turn, ended, !!g.time, !!g.moves.length])
  function push(m) {
    const x = new Chess(c.fen()), r = x.move(m); play(r.captured ? 'take' : 'move'); setHint(null)
    setG(o => ({ ...o, moves: [...o.moves, r.san] }))
    if (x.isCheckmate()) setTimeout(() => play(r.color === g.side ? 'win' : 'bad'), 250)
    else if (x.inCheck()) setTimeout(() => play('check'), 140)
  }
  const start = o => { run.current++; setBusy(false); setHint(null); setSetup(null); setFlip(false); setRev(false); setG(fresh(o.level, o.side === '?' ? (Math.random() < 0.5 ? 'w' : 'b') : o.side, o.mins)) }
  const back = () => { run.current++; setBusy(false); setHint(null); setRev(false); setG(o => ({ ...o, over: null, moves: o.moves.slice(0, duo ? -1 : mine || !o.moves.length ? -2 : -1) })) }
  const ask = async () => { const at = g.moves.length; setHint('wait'); const m = await think(c.fen(), 'hard', []); setG(o => { if (o.moves.length === at) setHint(m); return o }) }
  const taken = col => ORDER.split('').flatMap(t => hist.filter(m => m.captured === t && m.color !== col).map((m, i) => <Piece key={t + i} type={t} color={col} />))
  const score = hist.reduce((s, m) => s + (m.captured ? VAL[m.captured] * (m.color === g.side ? 1 : -1) : 0) + (m.promotion ? (VAL[m.promotion] - 1) * (m.color === g.side ? 1 : -1) : 0), 0)
  const other = g.side === 'w' ? 'b' : 'w', win = g.over ? g.over.win : c.isCheckmate() ? (turn === 'w' ? 'b' : 'w') : null
  const colour = x => x === 'w' ? 'הלבן' : 'השחור'
  const status = duo && (win || !ended) ? (win ? `${g.over ? g.over.why + '. ' : 'מט! '}${colour(win)} ניצח.` : `${c.inCheck() ? 'שח! ' : ''}תור ${colour(turn)}`) : g.over ? `${g.over.why}. ${win === g.side ? 'ניצחתם!' : foe + ' ניצח.'}` : c.isCheckmate() ? (win === g.side ? 'מט! ניצחתם!' : `מט. ${foe} ניצח.`) : c.isStalemate() ? 'פט. המשחק נגמר בתיקו.' : c.isThreefoldRepetition() ? 'תיקו: אותה עמדה חזרה שלוש פעמים.' : c.isInsufficientMaterial() ? 'תיקו: לא נשארו מספיק כלים למט.' : c.isDraw() ? 'תיקו: חמישים מהלכים בלי הכאה.' : busy || !mine ? foe + ' חושב' : c.inCheck() ? 'שח! הגנו על המלך.' : 'התור שלכם'
  const l = hist.at(-1), who = (col, name) => <div className="player"><b>{name}</b><span className="taken">{taken(col === 'w' ? 'b' : 'w')}</span>{g.time && <time className={turn === col && !ended ? 'live' : ''}>{clock(g.time[col])}</time>}</div>
  const s = setup
  return <div className="page"><header className="head"><h1>{duo ? 'משחק לשניים' : kids ? 'משחקים נגד המחשב' : 'נגד המחשב'}</h1><p>{duo ? 'משחקים בתורות, על אותו מסך.' : `${rv ? 'היריב' : 'רמה'}: ${rv ? rv.name : LEVELS.find(x => x[0] === g.level)?.[1]}. אתם ${g.side === 'w' ? 'לבן' : 'שחור'}.`}</p></header>
    <div className="tabs view" role="group" aria-label="תצוגת הלוח"><button aria-pressed={view === '3d'} onClick={() => show('3d')}>לוח תלת־ממדי</button><button aria-pressed={view === '2d'} onClick={() => show('2d')}>לוח רגיל</button><Link to="/rivals">היריבים</Link><Link to="/friend">מול חבר, בקישור</Link></div>
    <div className={'split play ' + (view === '3d' ? 'deep' : '')}><div className="stage">{who(other, duo ? colour(other) : foe)}
      <Table fen={c.fen()} side={flip ? other : g.side} canMove={ended || !mine ? null : duo ? turn : g.side} onMove={(from, to, promotion) => push({ from, to, promotion })} last={l} marks={hint?.from ? { from: hint.from, to: hint.to } : null} />
      <Burst on={duo ? !!win : win === g.side} />{who(g.side, duo ? colour(g.side) : 'אתם')}</div>
      <div className="panel">
        {s ? <form onSubmit={e => { e.preventDefault(); start(s) }}><h2>משחק חדש</h2>
          {[['level', 'נגד מי', [...(rv ? [[rv.id, rv.name]] : []), ...LEVELS].map(([a, b]) => [a, a === 'friend' || rival(a) ? b : 'מחשב: ' + b])], ['side', 'באיזה צבע', [['w', 'לבן'], ['b', 'שחור'], ['?', 'הפתעה']]], ['mins', 'שעון', [[0, 'בלי שעון'], [5, '5 דקות'], [10, '10 דקות'], [15, '15 דקות']]]].map(([k, t, o]) => <fieldset key={k}><legend>{t}</legend><div className="chips">{o.map(([v, n]) => <button type="button" key={v} aria-pressed={s[k] === v} onClick={() => setSetup({ ...s, [k]: v })}>{n}</button>)}</div></fieldset>)}
          <div className="row"><button className="btn">מתחילים</button>{<button type="button" className="btn alt" onClick={() => setSetup(null)}>ביטול</button>}</div></form>
          : <>{rv && <div className="talk"><Piece type={rv.id} color={other} /><p>{ended ? win === g.side ? rv.lose : win ? rv.win : 'תיקו. משחק צמוד!' : hist.length < 2 ? rv.hi : hist.at(-1).captured && hist.at(-1).color !== g.side ? 'לקחתי!' : c.inCheck() && mine ? 'שח!' : rv.how}</p></div>}<p className={'status ' + (ended ? 'end' : '')} role="status">{status}{score !== 0 && <small>{duo ? `יתרון ל${score > 0 === (g.side === 'w') ? 'לבן' : 'שחור'}: ${Math.abs(score)}` : score > 0 ? `יתרון שלכם: ${score}` : `יתרון למחשב: ${-score}`}</small>}</p>
            <div className="row"><button className="btn" onClick={() => setSetup({ level: g.level, side: 'w', mins: g.mins || 0 })}>משחק חדש</button><button className="btn alt" disabled={hist.length < (duo || g.side === 'w' ? 1 : 2) || (!mine && !ended)} onClick={back}>ביטול מהלך</button><button className="btn alt" disabled={ended || !mine || hint === 'wait'} onClick={ask}>{hint === 'wait' ? 'חושב' : 'רמז'}</button></div>
            <div className="moves" tabIndex="0" aria-label="רשימת המהלכים">{hist.length ? <ol dir="ltr">{hist.filter((_, i) => i % 2 === 0).map((m, i) => <li key={i}><i>{i + 1}.</i><span>{m.san}</span><span>{hist[i * 2 + 1]?.san}</span></li>)}</ol> : <p>המהלכים יירשמו כאן. לחצו על כלי, ואז על אחת הנקודות.{view === '3d' && ' גררו את הלוח כדי לסובב אותו.'}</p>}</div>
            <p className="small"><button className="link" onClick={() => setFlip(!flip)}>היפוך לוח</button>{!ended && !!hist.length && <button className="link" onClick={() => setG({ ...g, over: { win: duo ? (turn === 'w' ? 'b' : 'w') : other, why: duo ? colour(turn) + ' נכנע' : 'נכנעתם' } })}>כניעה</button>}</p></>}
      </div></div>
    {ended && !duo && hist.length > 5 && (rev ? <Review key={g.moves.length} moves={g.moves} side={g.side} think={think} /> : <p><button className="btn" onClick={() => setRev(true)}>מה אפשר ללמוד מהמשחק הזה?</button></p>)}</div>
}
