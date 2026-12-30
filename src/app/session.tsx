import { createContext, use, useMemo, useState, type ReactNode } from 'react'
import { createRepository } from '../data'
import type { Repository } from '../data/repository'
import type { Role } from '../data/types'

/**
 * "지금 누가 보고 있는가"를 관리합니다.
 * 3단계에서는 전환 버튼 대신 구글 로그인 결과로 role을 정하도록 이 파일을 바꿉니다.
 */
interface Session {
  role: Role
  isProfessor: boolean
  repository: Repository
  switchRole: (role: Role) => void
}

const ROLE_KEY = 'silver-sports-class:demo-role'
const SessionContext = createContext<Session | null>(null)

function readRole(): Role {
  try {
    return localStorage.getItem(ROLE_KEY) === 'professor' ? 'professor' : 'student'
  } catch {
    return 'student'
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>(readRole)

  const session = useMemo<Session>(
    () => ({
      role,
      isProfessor: role === 'professor',
      repository: createRepository(role),
      switchRole: (next) => {
        try {
          localStorage.setItem(ROLE_KEY, next)
        } catch {
          // 저장하지 못해도 이번 화면에서는 전환됩니다.
        }
        setRole(next)
      },
    }),
    [role],
  )

  return <SessionContext value={session}>{children}</SessionContext>
}

export function useSession(): Session {
  const session = use(SessionContext)
  if (!session) throw new Error('SessionProvider 안에서만 사용할 수 있습니다.')
  return session
}
