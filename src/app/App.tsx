import { useEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import { Layout } from '../components/Layout'
import { NotFound, ProfessorOnly } from '../components/status'
import { CourseFormPage } from '../pages/CourseFormPage'
import { CoursePage } from '../pages/CoursePage'
import { HomePage } from '../pages/HomePage'
import { LessonFormPage } from '../pages/LessonFormPage'
import { LessonPage } from '../pages/LessonPage'
import { ManagePage } from '../pages/ManagePage'
import { NoteFormPage } from '../pages/NoteFormPage'
import { NotePage } from '../pages/NotePage'
import { NotesPage } from '../pages/NotesPage'
import { useSession } from './session'

export function App() {
  const { role, userId } = useSession()
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)

  // 화면을 옮기면 맨 위로 올라가고, 키보드 위치도 본문으로 옮깁니다.
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <Layout mainRef={mainRef}>
      {/* key가 바뀌면 화면을 새로 만들어, 이전 사용자가 읽은 자료가 남지 않습니다. */}
      <Routes key={`${userId}:${role}:${pathname}`}>
        <Route path="/" element={<HomePage />} />
        <Route path="/courses/:courseId" element={<CoursePage />} />
        <Route path="/lessons/:lessonId" element={<LessonPage />} />
        <Route element={<ProfessorOnly />}>
          <Route path="/manage" element={<ManagePage />} />
          <Route path="/manage/courses/new" element={<CourseFormPage />} />
          <Route path="/manage/courses/:courseId" element={<CourseFormPage />} />
          <Route path="/manage/lessons/new" element={<LessonFormPage />} />
          <Route path="/manage/lessons/:lessonId" element={<LessonFormPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/notes/new" element={<NoteFormPage />} />
          <Route path="/notes/:noteId" element={<NotePage />} />
          <Route path="/notes/:noteId/edit" element={<NoteFormPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  )
}
