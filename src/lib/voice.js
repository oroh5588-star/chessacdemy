// שם הקובץ של כל הקראה נגזר מהטקסט עצמו: שינוי בטקסט דורש הקלטה חדשה
export const plain = t => t.replace(/[*_#`]/g, '').replace(/\s+/g, ' ').trim()
export function voiceId(text) {
  let a = 0x811c9dc5, b = 5381
  for (const c of plain(text)) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 16777619) >>> 0; b = (Math.imul(b, 33) ^ n) >>> 0 }
  return a.toString(36) + b.toString(36)
}
