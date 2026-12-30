import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useNotice } from '../app/notice'
import { useSession } from '../app/session'
import { useAsync } from '../app/useAsync'
import { Field, FormActions, inputClass, useSave } from '../components/form'
import { AsyncView, NotFound } from '../components/status'
import { PageTitle } from '../components/ui'
import type { CourseInput } from '../data/types'
import { validateCourse } from '../data/validation'

export function CourseFormPage() {
  const { courseId } = useParams()
  const { repository } = useSession()
  const { state, retry } = useAsync(async (): Promise<CourseInput | null> => {
    if (!courseId) return { title: '', semester: '', description: '' }
    const course = await repository.getCourse(courseId)
    return (
      course && {
        title: course.title,
        semester: course.semester,
        description: course.description,
      }
    )
  })

  return (
    <AsyncView state={state} onRetry={retry}>
      {(initial) =>
        initial ? <CourseForm courseId={courseId} initial={initial} /> : <NotFound />
      }
    </AsyncView>
  )
}

function CourseForm({ courseId, initial }: { courseId?: string; initial: CourseInput }) {
  const { repository } = useSession()
  const notify = useNotice()
  const navigate = useNavigate()
  const [input, setInput] = useState(initial)
  const { errors, saveError, saving, submit } = useSave()
  const set = (patch: Partial<CourseInput>) => setInput((current) => ({ ...current, ...patch }))

  const onSubmit = submit(
    () => validateCourse(input),
    async () => {
      if (courseId) await repository.updateCourse(courseId, input)
      else await repository.createCourse(input)
      notify('과목을 저장했습니다.')
      navigate('/manage')
    },
  )

  return (
    <form noValidate onSubmit={onSubmit} className="max-w-3xl">
      <PageTitle title={courseId ? '과목 수정' : '과목 추가'} />
      <div className="space-y-6">
        <Field id="title" label="과목 이름" required error={errors.title}>
          {(props) => (
            <input
              {...props}
              className={inputClass}
              value={input.title}
              onChange={(event) => set({ title: event.target.value })}
            />
          )}
        </Field>
        <Field
          id="semester"
          label="학기"
          required
          hint="예: 2027학년도 1학기"
          error={errors.semester}
        >
          {(props) => (
            <input
              {...props}
              className={inputClass}
              value={input.semester}
              onChange={(event) => set({ semester: event.target.value })}
            />
          )}
        </Field>
        <Field id="description" label="과목 소개">
          {(props) => (
            <textarea
              {...props}
              rows={4}
              className={inputClass}
              value={input.description}
              onChange={(event) => set({ description: event.target.value })}
            />
          )}
        </Field>
        <FormActions saving={saving} saveError={saveError} onCancel={() => navigate('/manage')} />
      </div>
    </form>
  )
}
