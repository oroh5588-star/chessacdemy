import { useEffect, useMemo, useState } from 'react'
import Board from '../components/Board.jsx'
import { Burst } from '../components/Alive.jsx'
import { NAMES, Star } from '../components/Piece.jsx'
import { danger, grade, huntFen, hunts, targets } from '../lib/hunt.js'
import { read, useProgress, write } from '../lib/progress.jsx'
import { play } from '../lib/sound.js'
import { Hub } from './Practice.jsx'

const KEY = 'chess-academy-hunt', PARTS = ['אוספים כוכבים', 'עוקפים קירות', 'נזהרים מהשומר']
const Three = ({ n }) => <span className="three" aria-label={`${n} כוכבים מתוך 3`}>{[1, 2, 3].map(i => <Star key={i} className={'star ' + (i <= n ? '' : 'off')} />)}</span>
export default function Hunt() {
  const list = hunts(), { winHunt } = useProgress(), [got, setGot] = useState(() => read(KEY, {})), [i, setI] = useState(() => Math.max(0, list.findIndex(l => !read(KEY, {})[l.id])))
  const l = list[i], [st, setSt] = useState({ s: l.from, left: l.stars, n: 0, prev: null, hit: null })
  const reset = () => setSt({ s: l.from, left: l.stars, n: 0, prev: null, hit: null }); useEffect(reset, [l])
  const zone = useMemo(() => danger(l), [l]), to = useMemo(() => targets(l, st.s, st.left), [l, st.s, st.left]), won = !st.left.length, stars = won ? grade(l, st.n) : 0
  const move = (_, t) => {
    if (zone.includes(t)) { play('bad'); setSt(x => ({ ...x, hit: t })); return }
    const left = st.left.filter(q => q !== t), n = st.n + 1; play(left.length === st.left.length ? 'move' : left.length ? 'star' : 'win')
    setSt({ s: t, left, n, prev: st.s, hit: null })
    if (!left.length) { const g = { ...got, [l.id]: Math.max(got[l.id] || 0, grade(l, n)) }; setGot(g); write(KEY, g); winHunt(l.id) }
  }
  const open = k => k === 0 || got[list[k - 1].id] || got[list[k].id], sum = Object.values(got).reduce((a, b) => a + b, 0)
  return <div className="page"><Hub /><header className="head"><h1>ציד הכוכבים</h1><p className="stars"><Star />{sum} מתוך 90</p></header>
    <div className="split"><div className="stage" key={l.id}><Board fen={huntFen(l, st.s)} canMove={won ? null : 'w'} moves={{ [st.s]: to.map(t => ({ to: t })) }} onMove={move} stars={st.left} last={{ from: st.prev, to: st.s }} marks={{ threat: st.hit ? [st.hit, l.guard.at] : l.guard && l.show ? zone : [] }} label="ציד הכוכבים" /><Burst on={won} /></div>
      <div className="panel"><h2>שלב {l.id}: {PARTS[Math.floor(i / 10)]}</h2>
        <p>אספו את כל הכוכבים עם ה{NAMES[l.piece]}. {l.guard ? `ה${NAMES[l.guard.piece]} השחור שומר על הלוח. ${l.show ? 'אל תיכנסו למשבצות האדומות.' : 'הפעם המשבצות שלו מוסתרות. חשבו לאן הוא מגיע!'}` : l.walls.length ? 'הרגלים הלבנים הם קירות.' + (l.piece === 'n' ? ' הפרש קופץ מעליהם!' : ' עוקפים אותם.') : ''}</p>
        <p className="status">{st.n} מהלכים. אפשר לסיים ב-{l.best}.</p>
        <div role="status">{st.hit && <p className="note bad">זהירות! ה{NAMES[l.guard.piece]} השחור שומר על המשבצת הזאת.</p>}{won && <p className="note good"><b>{stars === 3 ? 'מושלם!' : 'כל הכבוד!'}</b> {stars === 3 ? 'זו הדרך הקצרה ביותר.' : `אספתם הכול. אפשר לעשות את זה גם ב-${l.best} מהלכים.`}</p>}</div>
        {won && <div className="score big"><Three n={stars} /></div>}
        <div className="row">{won && i < 29 && <button className="btn" onClick={() => setI(i + 1)}>לשלב הבא</button>}<button className="btn alt" onClick={reset}>מתחילים מחדש</button></div>
        <ol className="grid hunt-grid">{list.map((x, k) => <li key={x.id}><button disabled={!open(k)} aria-current={k === i ? 'true' : undefined} aria-label={`שלב ${x.id}`} onClick={() => setI(k)}><b>{x.id}</b>{got[x.id] ? <Three n={got[x.id]} /> : null}</button></li>)}</ol></div></div></div>
}
