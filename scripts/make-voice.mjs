// יוצר קובצי הקראה בעברית מ-Google Cloud Text-to-Speech, רק לטקסטים שעוד אין להם קובץ.
// הרצה: GOOGLE_TTS_KEY=המפתח node scripts/make-voice.mjs   (בלי --go רק מציג כמה תווים יישלחו)
import { writeFileSync, existsSync, readdirSync, rmSync } from 'node:fs'
import { FILMS } from '../src/data/films.js'
import { LESSONS } from '../src/data/lessons.js'
import { PLANS } from '../src/data/plans.js'
import { KIDS } from '../src/data/kids.js'
import { proFilm } from '../src/data/pro.js'
import { STORIES, spoken } from '../src/data/stories.js'
import { LEVELS } from '../src/data/levels.js'
import { plain, voiceId } from '../src/lib/voice.js'

let VOICE = process.env.VOICE || 'he-IL-Chirp3-HD-Charon'
const API = process.env.TTS_URL || 'https://texttospeech.googleapis.com/v1/text:synthesize', LIMIT = 200000
const dir = new URL('../public/voice/', import.meta.url), texts = new Map(), add = t => t && texts.set(voiceId(t), plain(t))
for (const f of [...FILMS, ...FILMS.map(proFilm)]) for (const s of f.scenes) add(s.text)
const adult = new Set(LEVELS.filter(l => l.adult).map(l => l.id))
for (const [level, list] of Object.entries(LESSONS)) if (!adult.has(level)) for (const l of list) { const p = PLANS[l.id]; [p.goal, p.do[1], p.slip[2], p.quiz[0]].forEach(add); l.content.forEach((s, i) => add(KIDS[l.id]?.[i] || s.text)) }
for (const s of STORIES) s.pages.forEach((_, i) => add(spoken(s, i)))
const todo = [...texts].filter(([id]) => !existsSync(new URL(id + '.mp3', dir))), chars = todo.reduce((n, [, t]) => n + t.length, 0)
console.log(`${texts.size} הקראות, חסרות ${todo.length}, ${chars} תווים, קול ${VOICE}`)
if (chars > LIMIT) throw new Error('יותר תווים מהצפוי. עוצר כדי לא לחרוג מהמכסה החינמית')
if (process.argv.includes('--texts')) writeFileSync(process.argv.at(-1), JSON.stringify(Object.fromEntries(texts)))
const T = process.env.GOOGLE_TOKEN, auth = T ? { Authorization: 'Bearer ' + T, 'X-Goog-User-Project': process.env.GOOGLE_PROJECT } : { 'X-Goog-Api-Key': process.env.GOOGLE_TTS_KEY || 'set-by-proxy' }
const wait = ms => new Promise(f => setTimeout(f, ms))
// שירות שהופעל עכשיו עונה 403 בדקות הראשונות, ועומס עונה 429: מנסים שוב
const ask = async (url, body) => { for (let i = 0; ; i++) { const r = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json', ...auth }, body } : { headers: auth }); if (r.ok) return r.json(); const t = await r.text(); if (i > 7 || /billing/i.test(t) || ![403, 429, 500, 503].includes(r.status)) throw new Error(r.status + ' ' + t.slice(0, 400)); await wait(process.env.TTS_URL ? 5 : 15000) } }
if (process.argv.includes('--go')) {
  const { voices = [] } = await ask(API.replace('text:synthesize', 'voices') + '?languageCode=he-IL'), names = voices.map(v => v.name)
  if (!process.env.VOICE) VOICE = [VOICE, 'he-IL-Chirp3-HD-Orus', 'he-IL-Chirp3-HD-Puck', 'he-IL-Wavenet-D', 'he-IL-Wavenet-B'].find(v => names.includes(v)) || (() => { throw new Error('no Hebrew voice available') })()
  console.log('voice: ' + VOICE)
  for (const [id, text] of todo) {
    const r = await ask(API, JSON.stringify({ input: { text }, voice: { languageCode: 'he-IL', name: VOICE }, audioConfig: { audioEncoding: 'MP3' } }))
    writeFileSync(new URL(id + '.mp3', dir), Buffer.from(r.audioContent, 'base64'))
  }
}
const have = readdirSync(dir).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)).filter(id => texts.has(id) || (rmSync(new URL(id + '.mp3', dir)), false))
writeFileSync(new URL('list.json', dir), JSON.stringify(have.sort()) + '\n')
console.log(`${have.length} קבצים מוכנים`)
