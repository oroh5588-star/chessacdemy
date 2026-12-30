import { plain, voiceId } from '../lib/voice.js'
import { useEffect, useRef, useState } from 'react'
import { onSound, play, setSound, soundOn } from '../lib/sound.js'
import Piece, { Star } from './Piece.jsx'

// קונפטי של כלים וכוכבים אחרי הצלחה
export function Burst({ on }) {
  if (!on) return null
  return <div className="burst" aria-hidden="true">{Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = 24 + (i * 37) % 30; return <span key={i} style={{ '--x': Math.cos(a) * r + 'vmin', '--y': Math.sin(a) * r - 12 + 'vmin', '--t': (i * 83) % 720 - 360 + 'deg', '--d': (i % 6) * 40 + 'ms' }}>{i % 3 ? <Star /> : <Piece type={'pnbrqk'[i % 6]} color={i % 2 ? 'w' : 'b'} />}</span> })}</div>
}
// תנועת עומק: שומר את מיקום העכבר כמשתני CSS
export function useDrift() {
  const ref = useRef(null)
  const onPointerMove = e => { const r = ref.current?.getBoundingClientRect(); if (!r || e.pointerType === 'touch') return; ref.current.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3)); ref.current.style.setProperty('--my', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3)) }
  return { ref, onPointerMove }
}
export function SoundButton() {
  const [v, set] = useState(soundOn)
  useEffect(() => onSound(() => set(soundOn())), [])
  return <button className="snd" aria-pressed={v} aria-label={v ? 'השתקת צלילים' : 'הפעלת צלילים'} onClick={() => { setSound(!v); play('pop') }}><svg viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3z" /><path className="wave" d={v ? 'M16.5 8.5q3 3.5 0 7M19 6q5 6 0 12' : 'M16.5 9.5l5 5M21.5 9.5l-5 5'} /></svg></button>
}
// הקראה: קובץ מוקלט אם יש, ואם לא, הקול העברי של המכשיר
const base = `${import.meta.env.BASE_URL}voice/`
let asked
const recorded = () => asked ??= fetch(base + 'list.json').then(r => r.json()).then(l => new Set(l)).catch(() => new Set())
export function ReadAloud({ text }) {
  const [voice, setVoice] = useState(null), audio = useRef(null), id = voiceId(text), [list, setList] = useState(null), file = list?.has(id)
  const device = () => { if (!voice) return; const u = new SpeechSynthesisUtterance(plain(text)); u.voice = voice; u.lang = 'he-IL'; u.rate = 0.9; speechSynthesis.speak(u) }
  const stop = () => { audio.current?.pause(); audio.current = null; window.speechSynthesis?.cancel() }
  useEffect(() => {
    const s = window.speechSynthesis; if (!s) return
    const f = () => setVoice(s.getVoices().find(v => /^(he|iw)/i.test(v.lang)) || null)
    f(); s.addEventListener?.('voiceschanged', f); return () => { s.removeEventListener?.('voiceschanged', f) }
  }, [])
  useEffect(() => { let on = true; recorded().then(l => on && setList(l)); return () => { on = false } }, [])
  useEffect(() => stop, [text])
  if (!file && !voice) return null
  return <button className="btn alt" onClick={() => { stop(); if (!file) return device(); const a = audio.current = new Audio(base + id + '.mp3'); a.play().catch(() => { if (audio.current === a) device() }) }}>הקריאו לי</button>
}
