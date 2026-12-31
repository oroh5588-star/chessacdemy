import { createContext, useContext, useEffect, useState } from 'react'
import { GoogleAuthProvider, createUserWithEmailAndPassword, getAdditionalUserInfo, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile } from 'firebase/auth'
import emailjs from '@emailjs/browser'
import { auth } from './firebase.js'

// גרסת תצוגה מקדימה: בלי שרת הרשמה, וכל התוכן פתוח
export const PREVIEW = import.meta.env.VITE_PREVIEW === '1'
const welcome = (name, email) => emailjs.send('service_lq4u1wf', 'template_gtwuhrq', { to_name: name, to_email: email }, { publicKey: 'y2w-l57x3qmltP44Z' }).catch(() => {})
// כפתור Google מופיע רק אחרי שהאפשרות הופעלה בפרויקט
export const googleOn = () => PREVIEW ? Promise.resolve(false) : fetch('https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=' + auth.app.options.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ providerId: 'google.com', continueUri: location.origin }) }).then(r => r.ok, () => false)
const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!PREVIEW)
  useEffect(() => PREVIEW ? undefined : onAuthStateChanged(auth, u => { setUser(u); setLoading(false) }), [])
  const value = {
    user, loading, open: PREVIEW || !!user,
    async signup(name, email, password) {
      const { user: u } = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(u, { displayName: name })
      setUser({ ...u, displayName: name })
      welcome(name, email)
    },
    async google() { const r = await signInWithPopup(auth, new GoogleAuthProvider()); if (getAdditionalUserInfo(r)?.isNewUser) welcome(r.user.displayName || '', r.user.email) },
    login: (email, password) => signInWithEmailAndPassword(auth, email, password),
    reset: email => sendPasswordResetEmail(auth, email),
    async logout() { await signOut(auth); setUser(null) }
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function authError(e) {
  const c = e?.code || ''
  if (c.includes('email-already-in-use')) return 'המייל הזה כבר רשום. אפשר להתחבר איתו.'
  if (c.includes('invalid-email')) return 'כתובת המייל לא תקינה.'
  if (c.includes('weak-password')) return 'הסיסמה קצרה מדי. צריך לפחות 6 תווים.'
  if (/user-not-found|wrong-password|invalid-credential/.test(c)) return 'המייל או הסיסמה לא נכונים.'
  if (c.includes('too-many-requests')) return 'היו יותר מדי ניסיונות. נסו שוב בעוד כמה דקות.'
  if (/popup-closed|cancelled-popup/.test(c)) return 'חלון הכניסה נסגר. אפשר לנסות שוב.'
  if (c.includes('popup-blocked')) return 'הדפדפן חסם את חלון הכניסה. אשרו חלונות קופצים ונסו שוב.'
  if (c.includes('account-exists')) return 'המייל הזה כבר רשום עם סיסמה. היכנסו איתה.'
  if (c.includes('network')) return 'אין חיבור לאינטרנט. בדקו את החיבור ונסו שוב.'
  return 'משהו השתבש. נסו שוב.'
}
