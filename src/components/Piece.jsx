import { useProgress } from '../lib/progress.jsx'
// תמונות הכלים נוצרו מהמודלים התלת־ממדיים ב-src/three (ראו scripts/render-pieces.cjs)
const files = import.meta.glob('../sprites/*.webp', { eager: true, import: 'default', query: '?url' })
export const NAMES = { p: 'רגלי', n: 'פרש', b: 'רץ', r: 'צריח', q: 'מלכה', k: 'מלך' }
const LONG = { pawn: 'p', knight: 'n', bishop: 'b', rook: 'r', queen: 'q', king: 'k' }
export default function Piece({ type, color = 'w', className = '', ...rest }) {
  const { mode } = useProgress()
  return <img src={files[`../sprites/${mode}-${color}${LONG[type] || type}.webp`]} className={`pc pc-${color} ${className}`} alt="" draggable="false" width="288" height="288" {...rest} />
}
export const Face = ({ world, id }) => <img src={files[`../sprites/${world}-${id}.webp`]} alt="" draggable="false" width="288" height="288" />
export const Star = p => <svg viewBox="0 0 24 24" className="star" aria-hidden="true" {...p}><path d="M12 2l3 6.6 7.2.9-5.3 4.9 1.4 7.1L12 18l-6.3 3.5 1.4-7.1L1.8 9.5 9 8.6z" /></svg>
