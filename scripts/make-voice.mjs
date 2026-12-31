// יוצר קובצי הקראה בעברית מ-Google Cloud Text-to-Speech, רק לטקסטים שעוד אין להם קובץ.
// הרצה: GOOGLE_TTS_KEY=המפתח node scripts/make-voice.mjs   (בלי --go רק מציג כמה תווים יישלחו)
import { writeFileSync, existsSync, readdirSync, rmSync } from 'node:fs'
import { FILMS } from '../src/data/films.js'
import { LESSONS } from '../src/data/lessons.js'
import { KIDS } from '../src/data/kids.js'
import { proFilm } from '../src/data/pro.js'
import { LEVELS } from '../src/data/levels.js'
import { plain, voiceId } from '../src/lib/voice.js'

const VOICE = process.env.VOICE || 'he-IL-Chirp3-HD-Charon', API = process.env.TTS_URL || 'https://texttospeech.googleapis.com/v1/text:synthesize', LIMIT = 200000
const dir = new URL('../public/voice/', import.meta.url), texts = new Map(), add = t => t && texts.set(voiceId(t), plain(t))
for (const f of [...FILMS, ...FILMS.map(proFilm)]) for (const s of f.scenes) add(s.text)
const adult = new Set(LEVELS.filter(l => l.adult).map(l => l.id))
for (const [level, list] of Object.entries(LESSONS)) if (!adult.has(level)) for (const l of list) l.content.forEach((s, i) => add(KIDS[l.id]?.[i] || s.text))
const todo = [...texts].filter(([id]) => !existsSync(new URL(id + '.mp3', dir))), chars = todo.reduce((n, [, t]) => n + t.length, 0)
console.log(`${texts.size} הקראות, חסרות ${todo.length}, ${chars} תווים, קול ${VOICE}`)
if (chars > LIMIT) throw new Error('יותר תווים מהצפוי. עוצר כדי לא לחרוג מהמכסה החינמית')
if (process.argv.includes('--texts')) writeFileSync(process.argv.at(-1), JSON.stringify(Object.fromEntries(texts)))
if (process.argv.includes('--go')) {
  for (const [id, text] of todo) {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': process.env.GOOGLE_TTS_KEY || 'set-by-proxy' }, body: JSON.stringify({ input: { text }, voice: { languageCode: 'he-IL', name: VOICE }, audioConfig: { audioEncoding: 'MP3' } }) })
    if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 300))
    writeFileSync(new URL(id + '.mp3', dir), Buffer.from((await r.json()).audioContent, 'base64'))
  }
}
const have = readdirSync(dir).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)).filter(id => texts.has(id) || (rmSync(new URL(id + '.mp3', dir)), false))
writeFileSync(new URL('list.json', dir), JSON.stringify(have.sort()) + '\n')
console.log(`${have.length} קבצים מוכנים`)
