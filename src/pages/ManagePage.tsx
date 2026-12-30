import { useState } from 'react'
import { useNotice } from '../app/notice'
import { useSession } from '../app/session'
import { useAsync } from '../app/useAsync'
import { ConfirmDelete, type DeleteRequest } from '../components/ConfirmDelete'
import { LessonRows } from '../components/LessonRows'
import { AsyncView, Empty } from '../components/status'
import { Button, ButtonLink, PageTitle } from '../components/ui'
import { toUserMessage } from '../data/repository'
import type { Course, Lesson } from '../data/types'

export function ManagePage() {
  const { repository } = useSession()
  const notify = useNotice()
  const [deleting, setDeleting] = useState<DeleteRequest | null>(null)
  const { state, retry, refresh } = useAsync(async () => {
    const [courses, lessons] = await Promise.all([
      repository.listCourses(),
      repository.listAllLessons(),
    ])
    return { courses, lessons }
  })

  const togglePublished = async (lesson: Lesson) => {
    try {
      await repository.setLessonPublished(lesson.id, !lesson.published)
      notify(lesson.published ? '비공개로 바꿨습니다.' : '학생에게 공개했습니다.')
      refresh()
    } catch (error) {
      notify(toUserMessage(error))
    }
  }

  const askDeleteLesson = (lesson: Lesson) =>
    setDeleting({
      target: `수업자료 "${lesson.title}"`,
      run: async () => {
        await repository.deleteLesson(lesson.id)
        notify('수업자료를 삭제했습니다.')
        refresh()
      },
    })

  const askDeleteCourse = (course: Course, lessonCount: number) =>
    setDeleting({
      target: `과목 "${course.title}"`,
      warning:
        lessonCount > 0 ? `이 과목의 수업자료 ${lessonCount}개도 함께 삭제됩니다.` : undefined,
      run: async () => {
        await repository.deleteCourse(course.id)
        notify('과목을 삭제했습니다.')
        refresh()
      },
    })

  return (
    <>
      <PageTitle title="교수 관리">
        <p className="mt-3">
          과목과 수업자료를 만들고 고칩니다. 새 수업자료는 비공개로 저장되며, 공개해야 학생에게
          보입니다.
        </p>
        <div className="mt-5">
          <ButtonLink to="/manage/courses/new" tone="primary">
            과목 추가하기
          </ButtonLink>
        </div>
      </PageTitle>
      <AsyncView state={state} onRetry={retry}>
        {({ courses, lessons }) =>
          courses.length === 0 ? (
            <Empty>아직 과목이 없습니다. 위의 "과목 추가하기"를 눌러 시작해 주세요.</Empty>
          ) : (
            <div className="space-y-12">
              {courses.map((course) => {
                const courseLessons = lessons.filter((lesson) => lesson.courseId === course.id)
                return (
                  <section key={course.id} aria-labelledby={`course-${course.id}`}>
                    <div className="mb-4 flex flex-wrap items-end justify-between gap-4 border-t-4 border-brand pt-4">
                      <div className="min-w-0">
                        <h2 id={`course-${course.id}`} className="text-xl font-bold">
                          {course.title}
                        </h2>
                        <p className="text-soft">{course.semester}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <ButtonLink
                          to={`/manage/lessons/new?course=${course.id}`}
                          tone="primary"
                          aria-label={`${course.title}에 수업자료 추가`}
                        >
                          수업자료 추가
                        </ButtonLink>
                        <ButtonLink
                          to={`/manage/courses/${course.id}`}
                          aria-label={`${course.title} 과목 수정`}
                        >
                          과목 수정
                        </ButtonLink>
                        <Button
                          tone="danger"
                          aria-label={`${course.title} 과목 삭제`}
                          onClick={() => askDeleteCourse(course, courseLessons.length)}
                        >
                          과목 삭제
                        </Button>
                      </div>
                    </div>
                    {courseLessons.length === 0 ? (
                      <Empty>아직 수업자료가 없습니다.</Empty>
                    ) : (
                      <LessonRows
                        lessons={courseLessons}
                        showStatus
                        actions={(lesson) => (
                          <>
                            <Button
                              onClick={() => togglePublished(lesson)}
                              aria-label={`${lesson.title} ${lesson.published ? '비공개로 바꾸기' : '공개하기'}`}
                            >
                              {lesson.published ? '비공개로 바꾸기' : '공개하기'}
                            </Button>
                            <ButtonLink
                              to={`/manage/lessons/${lesson.id}`}
                              aria-label={`${lesson.title} 수정`}
                            >
                              수정
                            </ButtonLink>
                            <Button
                              tone="danger"
                              aria-label={`${lesson.title} 삭제`}
                              onClick={() => askDeleteLesson(lesson)}
                            >
                              삭제
                            </Button>
                          </>
                        )}
                      />
                    )}
                  </section>
                )
              })}
            </div>
          )
        }
      </AsyncView>
      <ConfirmDelete request={deleting} onClose={() => setDeleting(null)} />
    </>
  )
}
