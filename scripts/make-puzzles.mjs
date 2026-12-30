// יוצר חידות מט מתוך משחקי מחשב, ומוודא שלכל אחת פתרון יחיד
import { Chess } from 'chess.js'
import fs from 'fs'
import { think, search } from '../src/lib/engine.js'
let seed = 11; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647
const one = [], two = [], seen = new Set(), end = Date.now() + +(process.argv[2] || 80) * 1000
const mates = c => c.moves().filter(m => m.endsWith('#'))
while (Date.now() < end && (one.length < 110 || two.length < 60)) {
  const c = new Chess(); let got = 0
  for (let i = 0; i < 110 && !c.isGameOver(); i++) {
    if (i > 14 && got < 2) {
      const key = c.fen().split(' ')[0], m = mates(c)
      if (m.length === 1 && one.length < 110 && !seen.has(key)) { seen.add(key); got++; one.push([c.fen(), m]) }
      else if (!m.length && two.length < 60 && !seen.has(key)) {
        const r = search(c.fen(), { depth: 3, ms: 120 })
        if (r && r.score > 90000 - 9999 && r.score > 20000) {
          const sols = []
          for (const a of c.moves()) { const d = new Chess(c.fen()); d.move(a); const rep = d.moves(); if (rep.length && rep.every(b => { d.move(b); const k = mates(d).length; d.undo(); return k })) { sols.push(a); if (sols.length > 1) break } }
          if (sols.length === 1) { const d = new Chess(c.fen()); d.move(sols[0]); const opts = d.moves().map(b => { d.move(b); const k = mates(d); d.undo(); return [b, k] }).filter(x => x[1].length === 1); if (opts.length) { const [b, k] = opts.sort((x, y) => y[0].includes('x') - x[0].includes('x'))[0]; seen.add(key); got++; two.push([c.fen(), [sols[0], b, k[0]]]) } }
        }
      }
    }
    const l = c.moves({ verbose: true }), r = Math.random() < (i < 6 ? 0.7 : 0.16) ? l[Math.floor(Math.random() * l.length)] : think(c.fen(), 'easy'); c.move({ from: r.from, to: r.to, promotion: r.promotion || 'q' })
  }
}
fs.writeFileSync('src/data/mates.js', '// נוצר בידי scripts/make-puzzles.mjs: [עמדה, פתרון]\nexport const ONE = ' + JSON.stringify(one).replaceAll('],["', '],\n["') + '\nexport const TWO = ' + JSON.stringify(two).replaceAll('],["', '],\n["') + '\n')
console.log(one.length, two.length)
