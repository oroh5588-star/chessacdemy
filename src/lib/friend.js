// משחק מול חבר דרך Firestore. נטען רק כשנכנסים לעמוד המשחק.
import { connectFirestoreEmulator, doc, getFirestore, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { app } from './firebase.js'
const db = getFirestore(app); if (import.meta.env.VITE_EMU) connectFirestoreEmulator(db, '127.0.0.1', 8080)
const game = id => doc(db, 'games', id), late = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 12000))])
export const newId = () => [...crypto.getRandomValues(new Uint8Array(24))].map(x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('')
export async function create(host) { const id = newId(); await late(setDoc(game(id), { moves: [], host, joined: false, over: null, at: serverTimestamp() })); return id }
export const watch = (id, ok, bad) => onSnapshot(game(id), s => ok(s.exists() ? s.data() : null, s.metadata.hasPendingWrites), bad)
export const join = id => late(updateDoc(game(id), { joined: true, at: serverTimestamp() }))
export const send = (id, moves) => updateDoc(game(id), { moves, at: serverTimestamp() })
export const resign = (id, win) => updateDoc(game(id), { over: win, at: serverTimestamp() })
