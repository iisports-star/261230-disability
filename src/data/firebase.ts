import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore'

interface Firebase {
  auth: Auth
  db: Firestore
}

function connect(): Firebase | null {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim()
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim()
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim()
  const appId = import.meta.env.VITE_FIREBASE_APP_ID?.trim()
  if (!apiKey || !authDomain || !projectId || !appId) return null

  const app = initializeApp({ apiKey, authDomain, projectId, appId })
  const auth = getAuth(app)
  auth.languageCode = 'ko'
  const db = getFirestore(app)

  if (import.meta.env.DEV && import.meta.env.VITE_USE_EMULATOR === 'true') {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectFirestoreEmulator(db, '127.0.0.1', 8080)
  }
  return { auth, db }
}

/** 설정값(.env)이 없으면 null입니다. 이때는 설정 안내 화면을 보여 줍니다. */
export const firebase = connect()
