import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react'

const NoticeContext = createContext<(message: string) => void>(() => {})

/** "저장했습니다" 같은 짧은 알림을 화면 아래에 보여 줍니다. */
export function NoticeProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<{ message: string } | null>(null)
  const show = useCallback((message: string) => setNotice({ message }), [])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 5000)
    return () => clearTimeout(timer)
  }, [notice])

  return (
    <NoticeContext value={show}>
      {children}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-6 z-10 flex justify-center"
      >
        {notice && (
          <p className="rounded-lg bg-ink px-6 py-3 font-semibold text-white shadow-lg">
            {notice.message}
          </p>
        )}
      </div>
    </NoticeContext>
  )
}

export const useNotice = () => use(NoticeContext)
