import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

// מזהי פרויקט ציבוריים של Firebase. אלה אינם סודות: כל דפדפן שנכנס לאתר מקבל אותם.
const app = initializeApp({
  apiKey: 'AIzaSyD_UmMTBJPCk8eDDNOyyKkEw-pbfUWZz4g',
  authDomain: 'ches-academy.firebaseapp.com',
  projectId: 'ches-academy',
  storageBucket: 'ches-academy.firebasestorage.app',
  messagingSenderId: '113110687399',
  appId: '1:113110687399:web:e98e38f538cf4e600d8582'
})
export const auth = getAuth(app)
