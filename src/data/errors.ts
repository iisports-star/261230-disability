import { FirebaseError } from 'firebase/app'
import { DataError } from './repository'

const MESSAGES: Record<string, string> = {
  'permission-denied': '이 자료를 보거나 고칠 권한이 없습니다. 로그인한 계정을 확인해 주세요.',
  unauthenticated: '로그인이 풀렸습니다. 다시 로그인해 주세요.',
  unavailable: '인터넷에 연결되어 있지 않은 것 같습니다. 연결을 확인하고 다시 시도해 주세요.',
  'deadline-exceeded': '응답이 너무 늦습니다. 잠시 뒤 다시 시도해 주세요.',
  'resource-exhausted': '오늘 쓸 수 있는 무료 사용량을 모두 썼습니다. 내일 다시 이용해 주세요.',
  'failed-precondition':
    'Firebase의 색인(Index) 준비가 끝나지 않았습니다. 방금 만들었다면 몇 분 뒤 다시 시도해 주세요.',
  'not-found': '자료를 찾을 수 없습니다. 이미 삭제되었을 수 있습니다.',
}

export const isPermissionDenied = (error: unknown) =>
  error instanceof FirebaseError && error.code === 'permission-denied'

/** Firebase 오류를 쉬운 한국어 안내로 바꿉니다. */
export function toDataError(error: unknown): unknown {
  if (!(error instanceof FirebaseError)) return error
  const message = MESSAGES[error.code]
  return message ? new DataError(message, { cause: error }) : error
}
