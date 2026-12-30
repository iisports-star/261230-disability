import { createLocalRepository } from './localRepository'
import type { Repository } from './repository'
import type { Role } from './types'

/** 저장소를 고르는 곳. 3단계에서는 이 한 곳에서 Firestore 저장소로 바꿉니다. */
export function createRepository(role: Role): Repository {
  return createLocalRepository(role)
}
