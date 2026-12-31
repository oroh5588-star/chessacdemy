import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { onPlay, play } from '../lib/sound.js'
import Piece, { Star } from './Piece.jsx'

// בלונים שעולים בשמיים. לחיצה מפוצצת אותם
const COLORS = ['#ff4d4d', '#ffb21e', '#2f7bff', '#a24de0', '#ff7a2f', '#12b5a6']
const born = i => ({ id: i, x: (i % 2 ? 2 : 71) + (i * 11) % 24, c: COLORS[i % 6], t: 11 + (i * 5) % 8, s: 0.8 + (i % 3) * 0.2 })
export function Balloons() {
  const n = useRef(8), [list, setList] = useState(() => Array.from({ length: 8 }, (_, i) => ({ ...born(i), d: -i * 2.1 }))), [hits, setHits] = useState(0), [pops, setPops] = useState([])
  const swap = b => setList(l => l.map(x => x.id === b.id ? { ...born(n.current++), d: 0 } : x))
  const pop = (e, b) => {
    const r = e.currentTarget.getBoundingClientRect(), o = e.currentTarget.closest('.sky').getBoundingClientRect(), k = { id: b.id, c: b.c, x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 3 }
    play('burst'); if ((hits + 1) % 10 === 0) setTimeout(() => play('win'), 150); setHits(h => h + 1); setPops(p => [...p.slice(-5), k]); swap(b)
  }
  return <div className="balloons">{list.map(b => <button key={b.id} tabIndex="-1" aria-hidden="true" className="balloon" style={{ left: b.x + '%', '--c': b.c, '--s': b.s, animationDuration: b.t + 's', animationDelay: b.d + 's' }} onClick={e => pop(e, b)} onAnimationEnd={e => e.target === e.currentTarget && swap(b)}><svg viewBox="0 0 60 110"><path d="M30 72q-8 12 0 20t0 18" fill="none" stroke="#1d2b53" strokeWidth="2" /><path d="M30 2c17 0 26 13 26 28S42 66 30 70C18 66 4 45 4 30S13 2 30 2z" fill={b.c} /><path d="M25 76l5-7 5 7z" fill={b.c} /><path d="M14 27q2-13 12-16" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".75" /></svg></button>)}
    {pops.map(p => <span key={p.id} className="bang" style={{ left: p.x, top: p.y }}>{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ '--a': i * 40 + 'deg', background: i % 2 ? p.c : '#ffd02e' }} />)}</span>)}
    {hits > 0 && <p className="hits" role="status" key={hits}><Star />{hits} בלונים{hits >= 10 ? ', אלופים!' : ''}</p>}</div>
}
export const Butterflies = () => <div className="flies" aria-hidden="true">{['#ff7ab8', '#ffb21e', '#8a5cf0'].map((c, i) => <span key={c} className={'fly' + i} onPointerDown={() => play('star')}><svg viewBox="0 0 40 30" fill={c}><g className="wing"><path d="M20 15C8-4-2 6 4 14c-6 8 6 18 16 1z" /></g><g className="wing r"><path d="M20 15C32-4 42 6 36 14c6 8-6 18-16 1z" /></g><path d="M20 8v14" stroke="#1d2b53" strokeWidth="3" strokeLinecap="round" /></svg></span>)}</div>

// הפרש המלווה: מגיב להצלחות ולטעויות, ומציע מה לעשות
const HI = { '/stars': 'בואו נאסוף את כל הכוכבים!', '/practice': 'חפשו את המהלך הטוב ביותר!', '/rush': 'מהר מהר! כמה מטים תמצאו?', '/films': 'סובבו את הלוח עם האצבע!', '/play': 'בהצלחה! אני בעדכם.', '/endgames': 'קרבו את המלך שלכם. הוא עוזר!', '/arcade': 'במה נשחק עכשיו?', '/rivals': 'את מי תנצחו היום?', '/workshop': 'בנו לי חידה קשה!', '/diary': 'מכל טעות לומדים!', '/stories': 'איזה סיפור נקרא היום?', '/values': 'איזה ערך תנסו היום?', '/journey': 'איזה יופי של דרך עשיתם!' }
const GOOD = ['כל הכבוד!', 'איזה מהלך!', 'וואו, מצוין!', 'אלופים!'], BAD = ['כמעט! נסו שוב.', 'לא נורא. מנסים עוד פעם.', 'רמז: הסתכלו על כל הלוח.'], TAP = ['הופ! אני קופץ גבוה!', 'דגדוג!', 'אני הפרש. ומי אתם?', 'יאללה, משחקים!']
const pick = a => a[Math.floor(Math.random() * a.length)]
export function Buddy() {
  const { pathname } = useLocation(), [s, setS] = useState({ text: null, act: '', n: 0 }), t = useRef()
  const say = (text, act) => { setS(o => ({ text, act, n: o.n + 1 })); clearTimeout(t.current); t.current = setTimeout(() => setS(o => ({ ...o, text: null, act: '' })), 3800) }
  useEffect(() => onPlay(k => { if (k === 'good' || k === 'win') say(pick(GOOD), 'jump'); else if (k === 'bad') say(pick(BAD), 'shake'); else if (k === 'check') say('שח!', 'jump') }), [])
  useEffect(() => { const h = HI[pathname] || (pathname.startsWith('/lesson') && 'בואו נלמד משהו חדש!'); if (h) say(h, 'jump'); return () => clearTimeout(t.current) }, [pathname])
  if (pathname === '/' || pathname.startsWith('/level')) return null
  return <div className="buddy">{s.text && <p key={s.n}>{s.text}</p>}<button aria-label="הפרש המלווה" onClick={() => { play('n'); say(pick(TAP), 'spin') }}><span key={s.n} className={s.act}><Piece type="n" color="b" /></span></button></div>
}
export const Skyline = () => <div className="skyline" aria-hidden="true">{[0, 1, 2, 3].map(i => <svg key={i} viewBox="0 0 160 70"><path d="M30 65C-4 65-4 28 30 28 34-4 84-6 92 20c28-10 44 10 36 22 24 2 22 23 0 23z" fill="#fff" /></svg>)}</div>
