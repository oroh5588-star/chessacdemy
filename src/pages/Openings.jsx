import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import Board from '../components/Board.jsx'
import Replay from '../components/Replay.jsx'
import { OPENINGS } from '../data/openings.js'
import { useProgress } from '../lib/progress.jsx'
import { Burst } from '../components/Alive.jsx'
import { play } from '../lib/sound.js'

function Trainer({ o, onDone }) {
  const me = o.side === 'black' ? 'b' : 'w', [n, setN] = useState(0), [msg, setMsg] = useState(null), t = useRef()
  const c = useMemo(() => { const x = new Chess(); for (const s of o.steps.slice(0, n)) x.move(s.san); return x }, [o, n]), end = n >= o.steps.length, mine = !end && c.turn() === me
  useEffect(() => { setN(0); setMsg(null) }, [o])
  useEffect(() => { if (end) { play('good'); onDone(); return } if (mine) return; t.current = setTimeout(() => { play('move'); setN(n + 1) }, 600); return () => clearTimeout(t.current) }, [n, o])
  const move = (from, to, promotion) => { const x = new Chess(c.fen()), m = x.move({ from, to, promotion }); if (m.san === o.steps[n].san) { play('move'); setMsg({ good: 1, t: o.steps[n].note }); setN(n + 1) } else { play('bad'); setMsg({ t: 'מהלך חוקי, אבל לא זה שבפתיחה. נסו שוב.' }) } }
  return <div className="split"><div className="stage"><Board fen={c.fen()} side={me} canMove={mine ? me : null} onMove={move} last={c.history({ verbose: true }).at(-1)} /><Burst on={end} /></div>
    <div className="panel"><h3>שחקו את הפתיחה מהזיכרון</h3><p>אתם {me === 'w' ? 'לבן' : 'שחור'}. מהלך {Math.min(n + 1, o.steps.length)} מתוך {o.steps.length}.</p><div role="status">{end ? <p className="note good"><b>הפתיחה הושלמה.</b> עכשיו נסו אותה במשחק אמיתי.</p> : msg && <p className={'note ' + (msg.good ? 'good' : 'bad')}>{msg.t}</p>}</div>
      <div className="row"><button className="btn alt" onClick={() => { setN(0); setMsg(null) }}>מחדש</button>{mine && <button className="btn alt" onClick={() => setMsg({ good: 1, t: `המהלך הוא ${o.steps[n].san}. ${o.steps[n].note}` })}>הראו לי</button>}</div></div></div>
}
export default function Openings() {
  const [o, setO] = useState(OPENINGS[0]), [tab, setTab] = useState('learn'), { progress, completeOpening } = useProgress()
  const moves = useMemo(() => o.steps.map(s => ({ san: s.san, title: s.note, text: s.analysis })), [o])
  return <div className="page"><header className="head"><h1>פתיחות והגנות</h1><p>{progress.completedOpenings.length} מתוך {OPENINGS.length} הושלמו</p></header>
    {[['opening', 'פתיחות ללבן'], ['defense', 'הגנות לשחור']].map(([k, t]) => <div className="chips" key={k}><span>{t}</span>{OPENINGS.filter(x => x.category === k).map(x => <button key={x.id} aria-pressed={x === o} className={progress.completedOpenings.includes(x.id) ? 'done' : ''} onClick={() => { setO(x); setTab('learn') }}>{x.name}</button>)}</div>)}
    <div className="intro"><h2>{o.name}</h2><p>{o.description}</p></div>
    <div className="tabs" role="group" aria-label="מצב לימוד"><button aria-pressed={tab === 'learn'} onClick={() => setTab('learn')}>לומדים</button><button aria-pressed={tab === 'train'} onClick={() => setTab('train')}>מתרגלים</button></div>
    {tab === 'learn' ? <Replay moves={moves} side={o.side === 'black' ? 'b' : 'w'} intro={<><h3>{o.subtitle}</h3><p>לחצו על "הבא" כדי לראות כל מהלך עם הסבר.</p></>} /> : <Trainer o={o} onDone={() => completeOpening(o.id)} />}
    <div className="pros"><section><h3>החוזקות</h3><ul>{o.strengths.map(x => <li key={x}>{x}</li>)}</ul></section><section><h3>על מה להיזהר</h3><ul>{o.weaknesses.map(x => <li key={x}>{x}</li>)}</ul></section></div></div>
}
