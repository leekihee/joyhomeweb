import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// src/lib/firebase.js 는 전역 __firebase_config / __app_id 를 읽는다.
// 그 전역을 만들어 주는 곳이 여기다. .env.local 이 없으면 번들에 Firebase 가
// 통째로 빠진 채 빌드되므로, 프로덕션 빌드에서는 값이 없으면 즉시 실패시킨다.
const CONFIG_KEYS = {
  apiKey: 'VITE_FIREBASE_API_KEY',
  authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
  projectId: 'VITE_FIREBASE_PROJECT_ID',
  storageBucket: 'VITE_FIREBASE_STORAGE_BUCKET',
  messagingSenderId: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
  appId: 'VITE_FIREBASE_APP_ID',
}

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  const missing = Object.values(CONFIG_KEYS).filter((k) => !env[k])
  if (missing.length && command === 'build') {
    throw new Error(
      `Firebase 설정이 없습니다. .env.local 에 다음 값을 채우세요:\n  ${missing.join('\n  ')}\n` +
      `(.env.example 참고 / Firebase 콘솔 > 프로젝트 설정 > 내 앱 > SDK 설정)`
    )
  }

  const firebaseConfig = Object.fromEntries(
    Object.entries(CONFIG_KEYS).map(([key, envName]) => [key, env[envName]])
  )

  // Firestore 경로 artifacts/{appId}/public/data/... 의 첫 세그먼트.
  // 기존 데이터가 쓰인 값과 다르면 데이터가 전부 안 보인다. 함부로 바꾸지 말 것.
  const runtimeAppId = env.VITE_APP_ID || 'default-app-id'

  return {
    plugins: [react()],
    define: {
      // firebase.js 가 JSON.parse() 하므로 "JSON 문자열"을 담은 리터럴이어야 한다.
      // → stringify 두 번이 맞다.
      __firebase_config: JSON.stringify(
        missing.length ? '' : JSON.stringify(firebaseConfig)
      ),
      __app_id: JSON.stringify(runtimeAppId),
    },
  }
})
