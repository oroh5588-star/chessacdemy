import { useEffect, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { useProgress } from '../lib/progress.jsx'
import { play } from '../lib/sound.js'
import Piece from './Piece.jsx'

// טוען את מנוע התלת־ממד רק כשצריך. אם הדפדפן לא תומך, מוצגים ציורי הכלים
export function useWorld(options, ready) {
  const box = useRef(null), world = useRef(null), { mode } = useProgress(), [ok, setOk] = useState(null), o = useRef(options); o.current = options
  useEffect(() => {
    let off = false, stop; setOk(null)
    import('../three/world.js').then(({ World }) => {
      if (off) return
      world.current = new World(box.current, mode, { ...o.current, onPoke: t => o.current.onPoke?.(t), onSquare: o.current.onSquare && (s => o.current.onSquare(s)) }); setOk(true); stop = ready?.(world.current)
    }).catch(() => { if (!off) setOk(false) })
    return () => { off = true; stop?.(); world.current?.end(); world.current = null }
  }, [mode])
  return { box, world, ok }
}
const LINES = {
  adults: { p: 'הרגלי. קובע את מבנה העמדה, ויכול להיות מוכתר למלכה.', n: 'הפרש. חזק במיוחד במשבצת מוצב במרכז הלוח.', b: 'הרץ. חזק במיוחד כשהאלכסונים פתוחים.', r: 'הצריח. מגיע למלוא עוצמתו על טור פתוח.', q: 'המלכה. הכלי החזק ביותר, ולכן מפתחים אותה אחרי הכלים הקלים.', k: 'המלך. מוגן בפתיחה, ופעיל בסיום.' },
  teens: { p: 'רגלי שמגיע לסוף הלוח הופך לכל כלי שתבחרו.', n: 'הפרש קופץ מעל כולם ותוקף שני כלים בבת אחת.', b: 'הרץ חוצה את כל הלוח באלכסון.', r: 'הצריח אוהב טורים פתוחים.', q: 'המלכה היא הכלי החזק ביותר. אל תוציאו אותה מוקדם.', k: 'הצריחו מוקדם, והמלך יהיה בטוח.' },
  kids: { p: 'אני קטן, אבל אם אגיע לסוף הלוח אהפוך למלכה!', n: 'אני קופץ מעל כולם. הופ!', b: 'אני מחליק באלכסון. ווווש!', r: 'אני נוסע ישר ישר, עד הקצה!', q: 'אני יכולה ללכת לכל הכיוונים!', k: 'אני המלך. שמרו עליי טוב טוב!' }
}
// לוח הפתיחה: משחק מפורסם שמשחק את עצמו, או חבורת הדמויות של הילדים
export function Hero3D({ moves, cast, className = '', ...view }) {
  const { mode } = useProgress(), [say, setSay] = useState(null), timer = useRef()
  const poke = t => { play(t); setSay(LINES[mode][t]); clearTimeout(timer.current); timer.current = setTimeout(() => setSay(null), 4800) }
  const { box, world, ok } = useWorld({ cast, onPoke: poke, ...view }), script = moves?.join(' ')
  // משחק את המשחק מהתחלה, וכשמחליפים משחק מסדר את הלוח מחדש
  useEffect(() => {
    const w = world.current; if (!ok || !w || !script) return
    const list = script.split(' '), c = new Chess(); let i = 0, t; w.set(c.fen(), true); if (w.calm) { for (const m of list.slice(0, 12)) c.move(m); w.set(c.fen()); return }
    const step = () => { if (document.hidden || !w.seen) { t = setTimeout(step, 900); return } if (i >= list.length) { const k = c.board().flat().find(p => p?.type === 'k' && p.color === c.turn()); if (c.isCheckmate()) w.fall(k.square); t = setTimeout(() => { c.reset(); i = 0; w.set(c.fen(), true); t = setTimeout(step, 2600) }, 4500); return } w.move(c.move(list[i++])); t = setTimeout(step, 1500) }
    t = setTimeout(step, 2400); return () => clearTimeout(t)
  }, [ok, script, mode])
  useEffect(() => () => clearTimeout(timer.current), [])
  return <div className={'stage3d ' + className + (ok ? ' on' : '')} ref={box} role="img" aria-label="לוח שחמט תלת־ממדי">{ok === false && <div className="flat">{['n', 'k', 'p'].map((t, i) => <Piece key={t} type={t} color={i % 2 ? 'w' : 'b'} />)}</div>}<p className={'says ' + (say ? 'on' : '')} role="status">{say}</p></div>
}
