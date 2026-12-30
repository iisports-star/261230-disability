import type { ReactNode, Ref } from 'react'
import { Link, NavLink } from 'react-router'
import { useSession } from '../app/session'
import type { Role } from '../data/types'

const roles: { value: Role; label: string }[] = [
  { value: 'professor', label: '교수로 보기' },
  { value: 'student', label: '학생으로 보기' },
]

function DemoBar() {
  const { role, switchRole } = useSession()
  return (
    <div className="bg-demo text-demo-ink">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2 sm:px-6">
        <p className="font-semibold">데모 모드: 실제 자료를 입력하지 마세요</p>
        <div role="group" aria-label="보는 사람 바꾸기" className="flex gap-2">
          {roles.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={role === value}
              onClick={() => switchRole(value)}
              className={`min-h-12 rounded-lg border-2 border-demo-ink px-4 font-semibold ${
                role === value ? 'bg-demo-ink text-white' : 'hover:bg-white/60'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

const navClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-12 items-center border-b-4 px-3 font-semibold hover:border-white ${
    isActive ? 'border-white' : 'border-transparent'
  }`

export function Layout({ children, mainRef }: { children: ReactNode; mainRef: Ref<HTMLElement> }) {
  const { isProfessor } = useSession()
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="absolute -top-24 left-4 z-20 bg-white px-5 py-3 font-semibold text-brand focus:top-0"
      >
        본문으로 바로 가기
      </a>
      <DemoBar />
      <header className="bg-brand text-white [&_:focus-visible]:outline-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 px-4 py-2 sm:px-6">
          <Link to="/" className="py-2 text-xl font-bold">
            실버스포츠 수업자료실
          </Link>
          <nav aria-label="주 메뉴" className="-mx-3 flex flex-wrap">
            <NavLink to="/" end className={navClass}>
              홈
            </NavLink>
            {isProfessor && (
              <>
                <NavLink to="/manage" className={navClass}>
                  교수 관리
                </NavLink>
                <NavLink to="/notes" className={navClass}>
                  연구노트
                </NavLink>
              </>
            )}
          </nav>
        </div>
      </header>
      <main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12"
      >
        {children}
      </main>
      <footer className="border-t border-line">
        <p className="mx-auto max-w-5xl px-4 py-6 text-soft sm:px-6">실버스포츠학과 수업자료실</p>
      </footer>
    </div>
  )
}
