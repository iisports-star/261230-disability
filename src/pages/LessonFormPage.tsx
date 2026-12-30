import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { useNotice } from '../app/notice'
import { useSession } from '../app/session'
import { useAsync } from '../app/useAsync'
import { Field, FormActions, inputClass, useSave } from '../components/form'
import { AsyncView, Empty, NotFound } from '../components/status'
import { Button, ButtonLink, PageTitle } from '../components/ui'
import type { Course, Lesson, LessonInput, LessonLink } from '../data/types'
import { MAX_WEEK, validateLesson } from '../data/validation'

/** 입력 중에는 주차를 글자로 다룹니다. (빈칸 허용) */
type Draft = Omit<LessonInput, 'week'> & { week: string }

function newDraft(courseId: string, lessons: Lesson[]): Draft {
  const lastWeek = Math.max(0, ...lessons.map((lesson) => lesson.week))
  return {
    courseId,
    week: courseId ? String(Math.min(lastWeek + 1, MAX_WEEK)) : '',
    title: '',
    objectives: '',
    content: '',
    links: [],
    youtubeUrl: '',
    published: false,
  }
}

function toDraft(lesson: Lesson): Draft {
  const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...rest } = lesson
  return { ...rest, week: String(lesson.week) }
}

export function LessonFormPage() {
  const { lessonId } = useParams()
  const [searchParams] = useSearchParams()
  const { repository } = useSession()
  const { state, retry } = useAsync(async () => {
    const courses = await repository.listCourses()
    if (lessonId) {
      const lesson = await repository.getLesson(lessonId)
      return lesson && { courses, initial: toDraft(lesson) }
    }
    const requested = searchParams.get('course')
    const course =
      courses.find((candidate) => candidate.id === requested) ??
      (courses.length === 1 ? courses[0] : undefined)
    const lessons = course ? await repository.listLessons(course.id) : []
    return { courses, initial: newDraft(course?.id ?? '', lessons) }
  })

  return (
    <AsyncView state={state} onRetry={retry}>
      {(data) => {
        if (!data) return <NotFound />
        if (data.courses.length === 0) {
          return (
            <>
              <PageTitle title="수업자료 추가" />
              <Empty
                action={
                  <ButtonLink to="/manage/courses/new" tone="primary">
                    과목 추가하기
                  </ButtonLink>
                }
              >
                수업자료를 넣을 과목이 없습니다. 과목을 먼저 만들어 주세요.
              </Empty>
            </>
          )
        }
        return <LessonForm lessonId={lessonId} {...data} />
      }}
    </AsyncView>
  )
}

function LessonForm({
  lessonId,
  courses,
  initial,
}: {
  lessonId?: string
  courses: Course[]
  initial: Draft
}) {
  const { repository } = useSession()
  const notify = useNotice()
  const navigate = useNavigate()
  const [draft, setDraft] = useState(initial)
  const { errors, saveError, saving, submit } = useSave()
  const set = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }))
  const setLink = (index: number, patch: Partial<LessonLink>) =>
    set({ links: draft.links.map((link, i) => (i === index ? { ...link, ...patch } : link)) })

  const input: LessonInput = { ...draft, week: Number(draft.week) }

  const onSubmit = submit(
    () => validateLesson(input),
    async () => {
      if (lessonId) await repository.updateLesson(lessonId, input)
      else await repository.createLesson(input)
      notify(
        input.published ? '저장했습니다. 학생에게 공개된 자료입니다.' : '비공개로 저장했습니다.',
      )
      navigate('/manage')
    },
  )

  return (
    <form noValidate onSubmit={onSubmit} className="max-w-3xl">
      <PageTitle title={lessonId ? '수업자료 수정' : '수업자료 추가'} />
      <div className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-[1fr_10rem]">
          <Field id="courseId" label="과목" required error={errors.courseId}>
            {(props) => (
              <select
                {...props}
                className={inputClass}
                value={draft.courseId}
                onChange={(event) => set({ courseId: event.target.value })}
              >
                <option value="">과목을 골라 주세요</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title} ({course.semester})
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field id="week" label="주차" required error={errors.week}>
            {(props) => (
              <input
                {...props}
                inputMode="numeric"
                className={inputClass}
                value={draft.week}
                onChange={(event) => set({ week: event.target.value })}
              />
            )}
          </Field>
        </div>
        <Field id="title" label="제목" required error={errors.title}>
          {(props) => (
            <input
              {...props}
              className={inputClass}
              value={draft.title}
              onChange={(event) => set({ title: event.target.value })}
            />
          )}
        </Field>
        <Field id="objectives" label="학습목표" hint="한 줄에 하나씩 적어 주세요.">
          {(props) => (
            <textarea
              {...props}
              rows={3}
              className={inputClass}
              value={draft.objectives}
              onChange={(event) => set({ objectives: event.target.value })}
            />
          )}
        </Field>
        <Field
          id="content"
          label="본문"
          hint="공개하면 학생이 읽는 내용입니다. 혼자 볼 메모는 연구노트에 적어 주세요."
        >
          {(props) => (
            <textarea
              {...props}
              rows={12}
              className={inputClass}
              value={draft.content}
              onChange={(event) => set({ content: event.target.value })}
            />
          )}
        </Field>

        <fieldset>
          <legend className="font-semibold">자료 링크</legend>
          <p className="mb-3 text-soft">
            파일은 구글 드라이브 등에 올린 뒤, https:// 로 시작하는 공유 주소를 넣어 주세요.
          </p>
          <div className="space-y-4">
            {draft.links.map((link, index) => (
              <div key={index} className="space-y-4 rounded-lg border border-line bg-surface p-4">
                <Field
                  id={`link-${index}-label`}
                  label={`링크 ${index + 1} 이름`}
                  error={errors[`link-${index}-label`]}
                >
                  {(props) => (
                    <input
                      {...props}
                      className={inputClass}
                      value={link.label}
                      onChange={(event) => setLink(index, { label: event.target.value })}
                    />
                  )}
                </Field>
                <Field
                  id={`link-${index}-url`}
                  label={`링크 ${index + 1} 주소`}
                  error={errors[`link-${index}-url`]}
                >
                  {(props) => (
                    <input
                      {...props}
                      type="url"
                      placeholder="https://"
                      className={inputClass}
                      value={link.url}
                      onChange={(event) => setLink(index, { url: event.target.value })}
                    />
                  )}
                </Field>
                <Button
                  tone="danger"
                  onClick={() => set({ links: draft.links.filter((_, i) => i !== index) })}
                >
                  링크 {index + 1} 빼기
                </Button>
              </div>
            ))}
            <Button onClick={() => set({ links: [...draft.links, { label: '', url: '' }] })}>
              링크 추가
            </Button>
          </div>
        </fieldset>

        <Field
          id="youtubeUrl"
          label="유튜브 영상 주소"
          hint="유튜브에서 공유 → 복사를 눌러 얻은 주소를 넣어 주세요."
          error={errors.youtubeUrl}
        >
          {(props) => (
            <input
              {...props}
              type="url"
              placeholder="https://"
              className={inputClass}
              value={draft.youtubeUrl}
              onChange={(event) => set({ youtubeUrl: event.target.value })}
            />
          )}
        </Field>

        <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border-2 border-edge bg-surface px-4 py-3 font-semibold">
          <input
            type="checkbox"
            className="size-6 shrink-0 accent-brand"
            checked={draft.published}
            onChange={(event) => set({ published: event.target.checked })}
          />
          학생에게 공개하기
        </label>

        <FormActions saving={saving} saveError={saveError} onCancel={() => navigate('/manage')} />
      </div>
    </form>
  )
}
