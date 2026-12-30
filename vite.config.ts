import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const SETTINGS: Record<string, RegExp> = {
  VITE_FIREBASE_API_KEY: /^AIza[\w-]{35}$/,
  VITE_FIREBASE_AUTH_DOMAIN: /^[a-z0-9.-]+\.[a-z]+$/,
  VITE_FIREBASE_PROJECT_ID: /^[a-z0-9-]+$/,
  VITE_FIREBASE_APP_ID: /^\d+:\d+:web:[0-9a-f]+$/,
}

/** Netlify에 넣은 설정값이 비었거나 잘못되면, 고장 난 사이트가 올라가기 전에 배포를 멈춥니다. */
function checkSettings(env: Record<string, string>) {
  const wrong = Object.keys(SETTINGS).filter((name) => !SETTINGS[name].test((env[name] ?? '').trim()))
  if (wrong.length > 0) {
    throw new Error(`Netlify 환경변수가 비었거나 잘못되었습니다: ${wrong.join(', ')}`)
  }
}

export default defineConfig(({ command, mode }) => {
  if (command === 'build' && loadEnv(mode, '.', '').NETLIFY === 'true') {
    checkSettings(loadEnv(mode, '.', 'VITE_'))
  }
  return {
    plugins: [react(), tailwindcss()],
    build: { chunkSizeWarningLimit: 900 },
  }
})
