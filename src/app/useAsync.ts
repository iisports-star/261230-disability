import { useCallback, useEffect, useRef, useState } from 'react'
import { toUserMessage } from '../data/repository'

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: T }

/**
 * 화면이 열릴 때 자료를 한 번 읽습니다. (실시간 구독 없음)
 * 주소나 역할이 바뀌면 화면이 새로 만들어지므로 자동으로 다시 읽습니다. (App.tsx의 key)
 */
export function useAsync<T>(load: () => Promise<T>) {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const loadRef = useRef(load)
  loadRef.current = load

  useEffect(() => {
    let active = true
    loadRef.current().then(
      (data) => active && setState({ status: 'ready', data }),
      (error: unknown) => active && setState({ status: 'error', message: toUserMessage(error) }),
    )
    return () => {
      active = false
    }
  }, [attempt])

  /** 오류 화면의 "다시 시도" */
  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((count) => count + 1)
  }, [])
  /** 수정이나 삭제 뒤, 지금 화면을 유지한 채 다시 읽기 */
  const refresh = useCallback(() => setAttempt((count) => count + 1), [])

  return { state, retry, refresh }
}
