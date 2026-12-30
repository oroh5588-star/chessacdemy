// טקסט עם שורות "• כותרת: פירוט" הופך לרשימה מסודרת
export default function Prose({ text }) {
  const lines = text.split('\n'), items = lines.filter(l => l.startsWith('•')), rest = lines.filter(l => !l.startsWith('•'))
  return <>{rest.map((l, i) => <p key={i} className={items.length ? 'sum' : ''}>{l}</p>)}{!!items.length && <dl>{items.map((l, i) => { const [a, ...b] = l.slice(1).trim().split(':'); return <div key={i}><dt>{a}</dt><dd>{b.join(':').trim()}</dd></div> })}</dl>}</>
}
