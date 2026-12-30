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
// הקראה לילדים שעוד לא קוראים. מופיעה רק אם במכשיר יש קול עברי
export function ReadAloud({ text }) {
  const [voice, setVoice] = useState(null)
  useEffect(() => {
    const s = window.speechSynthesis; if (!s) return
    const f = () => setVoice(s.getVoices().find(v => /^(he|iw)/i.test(v.lang)) || null)
    f(); s.addEventListener?.('voiceschanged', f); return () => { s.removeEventListener?.('voiceschanged', f); s.cancel() }
  }, [])
  useEffect(() => () => window.speechSynthesis?.cancel(), [text])
  if (!voice) return null
  return <button className="btn alt" onClick={() => { const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = 'he-IL'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u) }}>הקריאו לי</button>
}
