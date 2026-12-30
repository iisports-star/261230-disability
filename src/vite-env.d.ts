/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY?: string
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string
  readonly VITE_FIREBASE_PROJECT_ID?: string
  readonly VITE_FIREBASE_APP_ID?: string
  /** 개발 시험용. "true"이면 내 컴퓨터의 가짜 Firebase에 연결합니다. 배포본에서는 무시됩니다. */
  readonly VITE_USE_EMULATOR?: string
}
