import { useState, type ReactNode } from 'react'
import { toUserMessage } from '../data/repository'
import { isInAppBrowser } from '../lib/browser'
import { Button, PageTitle } from './ui'

/** 로그인하기 전에 보이는 화면들의 공통 틀 */
function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="bg-brand text-white">
        <p className="mx-auto max-w-5xl px-4 py-4 text-xl font-bold sm:px-6">
          실버스포츠 수업자료실
        </p>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="max-w-2xl">{children}</div>
      </main>
    </div>
  )
}

export function AuthLoading() {
  return (
    <Frame>
      <p role="status" className="py-16 text-center text-lg text-soft">
        로그인 상태를 확인하는 중입니다…
      </p>
    </Frame>
  )
}

export function AuthError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Frame>
      <PageTitle title="로그인 상태를 확인하지 못했습니다">
        <p role="alert" className="mt-3">
          {message}
        </p>
      </PageTitle>
      <Button tone="primary" onClick={onRetry}>
        다시 시도
      </Button>
    </Frame>
  )
}

export function SetupNeeded() {
  return (
    <Frame>
      <PageTitle title="사이트를 준비하고 있습니다">
        <p className="mt-3">
          Firebase 설정값이 아직 들어 있지 않습니다. README의 "Firebase 연결 방법"을 보고 설정값을
          넣은 뒤 다시 열어 주세요.
        </p>
      </PageTitle>
    </Frame>
  )
}

function InAppGuide() {
  const [copied, setCopied] = useState('')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied('주소를 복사했습니다. Chrome이나 Safari 주소창에 붙여 넣어 주세요.')
    } catch {
      setCopied('자동으로 복사하지 못했습니다. 위의 주소를 길게 눌러 복사해 주세요.')
    }
  }
  return (
    <>
      <PageTitle title="Chrome이나 Safari에서 열어주세요">
        <p className="mt-3">
          카카오톡 같은 앱 안에서는 구글 로그인을 할 수 없습니다. 화면의 메뉴(⋮ 또는 공유 단추)에서
          "다른 브라우저로 열기"를 누르거나, 아래 주소를 복사해 열어 주세요.
        </p>
      </PageTitle>
      <p className="mb-5 rounded-lg border-2 border-line bg-surface p-4 select-all">
        {window.location.href}
      </p>
      <Button tone="primary" onClick={copy}>
        주소 복사하기
      </Button>
      <p role="status" className="mt-4">
        {copied}
      </p>
    </>
  )
}

export function LoginPage({ onLogin }: { onLogin: () => Promise<void> }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const start = async () => {
    setBusy(true)
    setError('')
    try {
      await onLogin()
    } catch (cause) {
      setError(toUserMessage(cause))
    }
    setBusy(false)
  }

  return (
    <Frame>
      {isInAppBrowser() ? (
        <InAppGuide />
      ) : (
        <>
          <PageTitle title="로그인해 주세요">
            <p className="mt-3 text-lg">
              실버스포츠학과 수업자료를 과목과 주차별로 볼 수 있는 곳입니다. 구글 계정으로
              로그인하면 공개된 수업자료를 볼 수 있습니다.
            </p>
          </PageTitle>
          <Button tone="primary" onClick={start} disabled={busy} className="text-lg">
            {busy ? '로그인 창을 확인해 주세요…' : '구글 계정으로 로그인'}
          </Button>
          {error && (
            <p role="alert" className="mt-4 font-semibold text-danger">
              {error}
            </p>
          )}
        </>
      )}
    </Frame>
  )
}
