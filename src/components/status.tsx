import type { ReactNode } from 'react'
import { Outlet } from 'react-router'
import type { AsyncState } from '../app/useAsync'
import { useSession } from '../app/session'
import { Button, ButtonLink, PageTitle } from './ui'

/** 불러오는 중 / 오류 / 완료 화면을 한 곳에서 처리합니다. */
export function AsyncView<T>({
  state,
  onRetry,
  children,
}: {
  state: AsyncState<T>
  onRetry: () => void
  children: (data: T) => ReactNode
}) {
  if (state.status === 'loading') {
    return (
      <p role="status" className="py-16 text-center text-lg text-soft">
        자료를 불러오는 중입니다…
      </p>
    )
  }
  if (state.status === 'error') {
    return (
      <div role="alert" className="rounded-lg border-2 border-danger bg-danger-tint p-6">
        <h2 className="text-xl font-bold text-danger-dark">자료를 불러오지 못했습니다</h2>
        <p className="mt-2 mb-5">{state.message}</p>
        <Button onClick={onRetry}>다시 시도</Button>
      </div>
    )
  }
  return children(state.data)
}

export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-lg border-2 border-dashed border-line px-6 py-10 text-center text-soft">
      <p>{children}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/** 비공개 자료도 이 화면을 보여 주어, 자료가 있는지조차 알 수 없게 합니다. */
export function NotFound() {
  return (
    <>
      <PageTitle title="자료를 찾을 수 없습니다">
        <p className="mt-3">주소가 잘못되었거나, 삭제되었거나, 아직 공개되지 않은 자료입니다.</p>
      </PageTitle>
      <ButtonLink to="/" tone="primary">
        홈으로 가기
      </ButtonLink>
    </>
  )
}

/** 교수 전용 화면을 감쌉니다. 학생이면 안쪽 화면을 아예 만들지 않습니다. */
export function ProfessorOnly() {
  const { isProfessor } = useSession()
  if (isProfessor) return <Outlet />
  return (
    <>
      <PageTitle title="교수만 볼 수 있는 화면입니다">
        <p className="mt-3">학생은 홈에서 공개된 수업자료를 볼 수 있습니다.</p>
      </PageTitle>
      <ButtonLink to="/" tone="primary">
        홈으로 가기
      </ButtonLink>
    </>
  )
}
