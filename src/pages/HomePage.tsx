import { Link } from 'react-router'
import { useSession } from '../app/session'
import { useAsync } from '../app/useAsync'
import { LessonRows } from '../components/LessonRows'
import { AsyncView, Empty } from '../components/status'
import { ButtonLink, PageTitle } from '../components/ui'
import { formatDate } from '../lib/format'

export function HomePage() {
  const { repository, isProfessor } = useSession()
  const { state, retry } = useAsync(async () => {
    const [courses, lessons] = await Promise.all([
      repository.listCourses(),
      repository.listRecentPublishedLessons(5),
    ])
    return { courses, lessons }
  })

  return (
    <>
      <PageTitle title="실버스포츠학과 수업자료실">
        <p className="mt-3 max-w-2xl text-lg">
          수업자료를 과목과 주차별로 모아 둔 곳입니다. 과목을 고르면 공개된 자료를 차례대로 볼 수
          있습니다.
        </p>
      </PageTitle>
      <AsyncView state={state} onRetry={retry}>
        {({ courses, lessons }) => {
          const courseTitles = new Map(courses.map((course) => [course.id, course.title]))
          return (
            <div className="space-y-12">
              <section aria-labelledby="courses-heading">
                <h2 id="courses-heading" className="mb-4 text-xl font-bold">
                  과목
                </h2>
                {courses.length === 0 ? (
                  <Empty
                    action={
                      isProfessor && (
                        <ButtonLink to="/manage/courses/new" tone="primary">
                          첫 과목 추가하기
                        </ButtonLink>
                      )
                    }
                  >
                    아직 등록된 과목이 없습니다.
                  </Empty>
                ) : (
                  <ul className="grid gap-4 md:grid-cols-2">
                    {courses.map((course) => (
                      <li key={course.id}>
                        <Link
                          to={`/courses/${course.id}`}
                          className="group block h-full rounded-lg border border-line bg-surface p-6 hover:border-brand"
                        >
                          <h3 className="text-xl font-bold text-brand group-hover:underline group-hover:underline-offset-4">
                            {course.title}
                          </h3>
                          <p className="mt-1 text-soft">{course.semester}</p>
                          {course.description && <p className="mt-3">{course.description}</p>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <section aria-labelledby="recent-heading">
                <h2 id="recent-heading" className="mb-4 text-xl font-bold">
                  최근 공개된 수업자료
                </h2>
                {lessons.length === 0 ? (
                  <Empty>아직 공개된 수업자료가 없습니다.</Empty>
                ) : (
                  <LessonRows
                    lessons={lessons}
                    detail={(lesson) =>
                      [courseTitles.get(lesson.courseId), formatDate(lesson.updatedAt)]
                        .filter(Boolean)
                        .join(', ')
                    }
                  />
                )}
              </section>
            </div>
          )
        }}
      </AsyncView>
    </>
  )
}
