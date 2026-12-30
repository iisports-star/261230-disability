import type { ReactNode, Ref } from 'react'
import { Link, NavLink } from 'react-router'
import { useSession } from '../app/session'
import { Button } from './ui'

function AccountBar() {
  const { email, isProfessor, logout } = useSession()
  return (
    <div className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2 sm:px-6">
        <p className="min-w-0">
          <span className="font-semibold">{isProfessor ? '교수' : '학생'}</span> {email}
        </p>
        <Button onClick={logout}>로그아웃</Button>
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
      <AccountBar />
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
