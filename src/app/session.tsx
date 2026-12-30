import { FirebaseError } from 'firebase/app'
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AuthError, AuthLoading, LoginPage, SetupNeeded } from '../components/auth'
import { firebase } from '../data/firebase'
import { createFirestoreRepository, fetchRole } from '../data/firestoreRepository'
import { DataError, toUserMessage, type Repository } from '../data/repository'
import type { Role } from '../data/types'

/** "지금 누가 보고 있는가"를 관리합니다. 로그인한 뒤에만 안쪽 화면을 보여 줍니다. */
interface Session {
  userId: string
  email: string
  role: Role
  isProfessor: boolean
  repository: Repository
  logout: () => Promise<void>
}

type AuthState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'error'; message: string }
  | { status: 'ready'; userId: string; email: string; role: Role }

const SessionContext = createContext<Session | null>(null)

const LOGIN_MESSAGES: Record<string, string> = {
  'auth/popup-blocked':
    '로그인 창이 막혔습니다. 주소창 옆의 팝업 차단을 허용한 뒤 다시 눌러 주세요.',
  'auth/network-request-failed': '인터넷 연결을 확인하고 다시 시도해 주세요.',
  'auth/unauthorized-domain':
    '이 사이트 주소가 Firebase의 승인된 도메인에 등록되지 않았습니다. 교수님께 알려 주세요.',
  'auth/operation-not-allowed':
    'Firebase에서 구글 로그인이 아직 켜지지 않았습니다. 교수님께 알려 주세요.',
  'auth/user-disabled': '사용이 중지된 계정입니다. 교수님께 문의해 주세요.',
}

/** 구글 로그인 창을 엽니다. 사용자가 창을 그냥 닫은 경우는 오류로 보지 않습니다. */
async function login() {
  if (!firebase) return
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  try {
    await signInWithPopup(firebase.auth, provider)
  } catch (error) {
    const code = error instanceof FirebaseError ? error.code : ''
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return
    throw new DataError(LOGIN_MESSAGES[code] ?? '로그인하지 못했습니다. 잠시 뒤 다시 시도해 주세요.')
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!firebase) return
    const { auth, db } = firebase
    let latest = 0
    const stop = onAuthStateChanged(auth, async (user) => {
      const current = ++latest
      if (!user) return setState({ status: 'signedOut' })
      setState({ status: 'loading' })
      let next: AuthState
      try {
        const role = await fetchRole(db)
        next = { status: 'ready', userId: user.uid, email: user.email ?? '', role }
      } catch (error) {
        next = { status: 'error', message: toUserMessage(error) }
      }
      if (current === latest) setState(next)
    })
    return () => {
      latest = -1
      stop()
    }
  }, [attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((count) => count + 1)
  }, [])

  const session = useMemo<Session | null>(() => {
    if (!firebase || state.status !== 'ready') return null
    const { auth, db } = firebase
    return {
      userId: state.userId,
      email: state.email,
      role: state.role,
      isProfessor: state.role === 'professor',
      repository: createFirestoreRepository(db, state.role),
      logout: () => signOut(auth),
    }
  }, [state])

  if (!firebase) return <SetupNeeded />
  if (state.status === 'signedOut') return <LoginPage onLogin={login} />
  if (state.status === 'error') return <AuthError message={state.message} onRetry={retry} />
  if (!session) return <AuthLoading />
  return <SessionContext value={session}>{children}</SessionContext>
}

export function useSession(): Session {
  const session = use(SessionContext)
  if (!session) throw new Error('SessionProvider 안에서만 사용할 수 있습니다.')
  return session
}
