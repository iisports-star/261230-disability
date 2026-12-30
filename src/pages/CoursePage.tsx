import { useParams } from 'react-router'
import { useSession } from '../app/session'
import { useAsync } from '../app/useAsync'
import { LessonRows } from '../components/LessonRows'
import { AsyncView, Empty, NotFound } from '../components/status'
import { PageTitle } from '../components/ui'

export function CoursePage() {
  const { courseId = '' } = useParams()
  const { repository, isProfessor } = useSession()
  const { state, retry } = useAsync(async () => {
    const [course, lessons] = await Promise.all([
      repository.getCourse(courseId),
      repository.listLessons(courseId),
    ])
    return course && { course, lessons }
  })

  return (
    <AsyncView state={state} onRetry={retry}>
      {(data) => {
        if (!data) return <NotFound />
        const { course, lessons } = data
        return (
          <>
            <PageTitle title={course.title}>
              <p className="mt-1 text-lg text-soft">{course.semester}</p>
              {course.description && (
                <p className="mt-3 max-w-2xl whitespace-pre-wrap">{course.description}</p>
              )}
            </PageTitle>
            <h2 className="mb-4 text-xl font-bold">주차별 수업자료</h2>
            {lessons.length === 0 ? (
              <Empty>
                {isProfessor
                  ? '아직 수업자료가 없습니다. 교수 관리 화면에서 추가할 수 있습니다.'
                  : '아직 공개된 수업자료가 없습니다.'}
              </Empty>
            ) : (
              <LessonRows lessons={lessons} showStatus={isProfessor} />
            )}
          </>
        )
      }}
    </AsyncView>
  )
}
