// יוצר מחדש את src/sprites. צריך שרת פיתוח פעיל (npm run dev) ו-Playwright
const { chromium } = require('playwright'), fs = require('fs'), path = require('path')
;(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage()
  p.on('pageerror', e => console.log('ERR', e.message))
  await p.goto((process.argv[2] || 'http://localhost:5173') + '/src/three/render.html'); await p.waitForFunction('window.ready')
  for (const w of ['kids', 'teens', 'adults']) for (const c of 'wb') for (const t of 'pnbrqk') {
    const d = await p.evaluate(([w, t, c]) => window.shot(w, t, c), [w, t, c])
    fs.writeFileSync(path.join(__dirname, `../src/sprites/${w}-${c}${t}.webp`), Buffer.from(d.split(',')[1], 'base64'))
  }
  await b.close()
})()
