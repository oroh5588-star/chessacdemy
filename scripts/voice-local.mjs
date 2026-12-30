// Runs on the owner's computer: creates the Hebrew recordings inside dist/voice.
import { createInterface } from 'node:readline/promises'
import { mkdirSync, writeFileSync, existsSync, readFileSync, readdirSync } from 'node:fs'
const API = process.env.TTS_URL || 'https://texttospeech.googleapis.com/v1/text:synthesize'
const VOICES = ['Charon', 'Orus', 'Puck'], here = p => new URL(p, import.meta.url)
const texts = JSON.parse(readFileSync(here('voice-texts.json'), 'utf8')), rl = createInterface({ input: process.stdin, output: process.stdout }), lines = rl[Symbol.asyncIterator]()
const ask = async q => { process.stdout.write(q); const x = await lines.next(); if (x.done) throw new Error('The window was closed before an answer.'); return x.value.trim() }
const make = async (key, voice, text) => {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key }, body: JSON.stringify({ input: { text }, voice: { languageCode: 'he-IL', name: 'he-IL-Chirp3-HD-' + voice }, audioConfig: { audioEncoding: 'MP3' } }) })
  if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(`Google answered ${r.status}: ${e.error?.message || 'unknown error'}`) }
  return Buffer.from((await r.json()).audioContent, 'base64')
}
try {
  const key = await ask('Paste the Google key here and press Enter (it is not saved): ')
  if (!key) throw new Error('No key was entered.')
  mkdirSync(here('samples/'), { recursive: true })
  const good = []; let why
  for (const v of VOICES) try { const a = await make(key, v, 'שלום! ברוכים הבאים לבית הספר לשחמט. הפרש קופץ מעל כל הכלים.'); good.push(v); writeFileSync(here(`samples/${good.length}.mp3`), a) } catch (e) { why = e }
  if (!good.length) throw why
  const nums = good.map((_, i) => i + 1)
  console.log('\nThe key works. Open the "samples" folder and listen to ' + nums.map(i => i + '.mp3').join(', '))
  let n; do { const a = await ask(`Which voice do you want? Type ${nums.join(' / ')} and press Enter: `); n = Number(a) } while (!nums.includes(n))
  const dir = here('dist/voice/'), mark = here('samples/chosen.txt'), same = existsSync(mark) && readFileSync(mark, 'utf8') === good[n - 1]
  mkdirSync(dir, { recursive: true }); writeFileSync(mark, good[n - 1])
  const all = Object.entries(texts); let k = 0
  if (!same) writeFileSync(new URL('list.json', dir), '[]')
  const old = same ? new Set(readdirSync(dir)) : new Set()
  for (const [id, text] of all) { if (!old.has(id + '.mp3')) writeFileSync(new URL(id + '.mp3', dir), await make(key, good[n - 1], text)); process.stdout.write(`\rRecordings: ${++k} of ${all.length}`) }
  writeFileSync(new URL('list.json', dir), JSON.stringify(all.map(([id]) => id)))
  console.log('\n\nDONE. All recordings are ready. Now run the upload file (number 2).')
} catch (e) { console.log(`\n\nSTOPPED: ${e.message}\nTake a photo of this window WITHOUT the key and send it to Claude.`); process.exitCode = 1 }
rl.close()
