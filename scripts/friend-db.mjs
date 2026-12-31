// מפעיל את מסד הנתונים של "משחק מול חבר" ומעלה אליו את כללי האבטחה. לא נוגע במסד קיים עם כללים אחרים.
import { readFileSync } from 'node:fs'
const P = process.env.GOOGLE_PROJECT, H = { Authorization: 'Bearer ' + process.env.GOOGLE_TOKEN, 'X-Goog-User-Project': P, 'Content-Type': 'application/json' }, MARK = 'chess-academy friend games'
const FS = (process.env.FS_URL || 'https://firestore.googleapis.com') + '/v1/', FR = (process.env.FR_URL || 'https://firebaserules.googleapis.com') + '/v1/', nap = ms => new Promise(f => setTimeout(f, ms)), GAP = +process.env.GAP || 8000
// שירות שהופעל עכשיו עונה 403 בדקות הראשונות
const call = async (method, url, body) => { for (let i = 0; ; i++) { const r = await fetch(url, { method, headers: H, body: body && JSON.stringify(body) }), t = await r.text(); if (r.ok) return t ? JSON.parse(t) : {}; if (r.status === 404) return null; if (i > 9 || /billing/i.test(t) || ![403, 429, 500, 503].includes(r.status)) throw new Error(`${r.status} ${t.slice(0, 300)}`); await nap(GAP) } }
const ID = `projects/${P}/databases/(default)`
let db = await call('GET', FS + ID)
if (!db) { await call('POST', `${FS}projects/${P}/databases?databaseId=(default)`, { type: 'FIRESTORE_NATIVE', locationId: 'me-west1' }); for (let i = 0; i < 20 && !(db = await call('GET', FS + ID)); i++) await nap(GAP / 2); console.log('database created') }
if (db && db.type !== 'FIRESTORE_NATIVE') throw new Error('The project has a database of another type. Nothing was changed.')
const name = `projects/${P}/releases/cloud.firestore`, rel = await call('GET', FR + name), content = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8')
if (rel) {
  const was = (await call('GET', FR + rel.rulesetName))?.source?.files?.map(f => f.content).join('\n') || ''
  const closed = !/allow/.test(was) || [...was.replace(/\/\/.*/g, '').matchAll(/allow[^;]*;/g)].every(m => /if\s+false\s*;/.test(m[0]))
  if (!was.includes(MARK) && !closed) throw new Error('The project already has database rules of its own. They were left as they are.')
}
const set = await call('POST', `${FR}projects/${P}/rulesets`, { source: { files: [{ name: 'firestore.rules', content }] } })
rel ? await call('PATCH', FR + name, { release: { name, rulesetName: set.name } }) : await call('POST', `${FR}projects/${P}/releases`, { name, rulesetName: set.name })
console.log('friend games are on')
