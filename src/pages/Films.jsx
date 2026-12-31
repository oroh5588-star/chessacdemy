import { useEffect, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { useWorld } from '../components/Stage3D.jsx'
import { ReadAloud } from '../components/Alive.jsx'
import Board from '../components/Board.jsx'
import Piece from '../components/Piece.jsx'
import { FILMS, step } from '../data/films.js'
import { proFilm } from '../data/pro.js'

const PRO_FILMS = FILMS.map(proFilm)
import { useProgress } from '../lib/progress.jsx'
import { play } from '../lib/sound.js'

// העמדה בתחילת כל סצנה, כדי שאפשר יהיה לקפוץ לכל מקום בסרט
const states = f => { const c = new Chess(); return f.scenes.map(s => { if (s.set) c.load(s.set, { skipValidation: true }); const before = c.fen(), m = s.move ? step(c, s.move) : null; return { ...s, before, m, after: c.fen() } }) }
const length = s => 1700 + s.text.length * 62
function Film({ film, onEnd }) {
  const list = states(film), [n, setN] = useState(0), [on, setOn] = useState(true), s = list[n], first = useRef(true)
  const { box, world, ok } = useWorld({ tilt: 0.74, dist: 17, spin: 0.35, look: -0.7, wide: 1.3 }, w => { w.set(list[0].after, true) })
  const show = (i, jump) => { const w = world.current, x = list[i]; if (!w) return; w.clear(); if (jump || x.set) w.set(x.move ? x.before : x.after); if (x.m) { w.move(x.m, 0.9); setTimeout(() => play(x.m.san.includes('#') ? 'win' : x.m.captured ? 'take' : x.m.san.includes('+') ? 'check' : 'move'), 700) } if (x.mark) w.mark(x.mark, x.bad ? '#ff4d3d' : undefined); if (x.fall) w.fall(x.fall) }
  const go = (i, jump) => { setN(i); show(i, jump) }
  useEffect(() => { if (first.current) { first.current = false; return } setN(0); setOn(true); show(0, true) }, [film])
  useEffect(() => { if (!on || ok === null) return; const t = setTimeout(() => { if (n < list.length - 1) go(n + 1); else { setOn(false); onEnd() } }, length(s)); return () => clearTimeout(t) }, [n, on, ok, film])
  return <div className="film"><div className="screen"><div className={'stage3d ' + (ok ? 'on' : '')} ref={box} role="img" aria-label={film.title}>{ok === false && <Board fen={s.after} marks={s.mark ? { note: s.mark } : null} />}</div><p className="caption" aria-live="polite" key={n}>{s.text}</p></div>
    <div className="player3"><button className="btn" onClick={() => { if (!on && n === list.length - 1) go(0, true); setOn(!on) }}>{on ? 'עצירה' : n === list.length - 1 ? 'מההתחלה' : 'המשך'}</button>
      <div className="track">{list.map((x, i) => <button key={i} aria-label={`קטע ${i + 1}: ${x.text}`} aria-current={i === n ? 'step' : undefined} className={i < n ? 'past' : ''} onClick={() => go(i, true)}><i style={i === n && on ? { animationDuration: length(x) + 'ms' } : undefined} /></button>)}</div><ReadAloud text={s.text} /></div></div>
}
export default function Films() {
  const { kids, mode, progress, watchFilm } = useProgress(), list = (mode === 'adults' ? PRO_FILMS : FILMS).filter(f => !kids || f.kids), [id, setId] = useState(list[0].id), film = list.find(f => f.id === id) || list[0], seen = progress.watchedFilms
  return <div className="page"><header className="head"><h1>{kids ? 'סרטונים' : 'סרטוני הסבר'}</h1><p>אפשר לסובב את הלוח באצבע או בעכבר</p></header>
    <div className="cinema"><div><h2 className="film-title">{film.title}</h2><Film film={film} onEnd={() => watchFilm(film.id)} /></div>
      <ol className="reel">{list.map(f => <li key={f.id}><button aria-pressed={f === film} onClick={() => setId(f.id)}><Piece type={f.piece} color={f === film ? 'w' : 'b'} /><span><b>{f.title}</b><small>{seen.includes(f.id) ? 'נצפה' : `${f.scenes.length} קטעים`}</small></span></button></li>)}</ol></div></div>
}
