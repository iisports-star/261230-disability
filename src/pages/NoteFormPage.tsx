import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useNotice } from '../app/notice'
import { useSession } from '../app/session'
import { useAsync } from '../app/useAsync'
import { Field, FormActions, inputClass, useSave } from '../components/form'
import { AsyncView, NotFound } from '../components/status'
import { PageTitle } from '../components/ui'
import type { Course, Lesson, ResearchNoteInput } from '../data/types'
import { validateNote } from '../data/validation'

/** 태그는 쉼표로 구분한 글자로 입력받습니다. */
type Draft = Omit<ResearchNoteInput, 'tags'> & { tags: string }

const emptyDraft: Draft = {
  title: '',
  content: '',
  tags: '',
  sourceUrl: '',
  relatedLessonId: null,
}

const parseTags = (text: string) => [
  ...new Set(
    text
      .split(',')
      .map((tag) => tag.trim().replace(/^#/, ''))
      .filter(Boolean),
  ),
]

export function NoteFormPage() {
  const { noteId } = useParams()
  const { repository } = useSession()
  const { state, retry } = useAsync(async () => {
    const [note, courses, lessons] = await Promise.all([
      noteId ? repository.getNote(noteId) : undefined,
      repository.listCourses(),
      repository.listAllLessons(),
    ])
    if (note === null) return null
    const initial: Draft = note
      ? {
          title: note.title,
          content: note.content,
          tags: note.tags.join(', '),
          sourceUrl: note.sourceUrl,
          relatedLessonId: note.relatedLessonId,
        }
      : emptyDraft
    return { initial, courses, lessons }
  })

  return (
    <AsyncView state={state} onRetry={retry}>
      {(data) => (data ? <NoteForm noteId={noteId} {...data} /> : <NotFound />)}
    </AsyncView>
  )
}

function NoteForm({
  noteId,
  initial,
  courses,
  lessons,
}: {
  noteId?: string
  initial: Draft
  courses: Course[]
  lessons: Lesson[]
}) {
  const { repository } = useSession()
  const notify = useNotice()
  const navigate = useNavigate()
  const [draft, setDraft] = useState(initial)
  const { errors, saveError, saving, submit } = useSave()
  const set = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }))

  const input: ResearchNoteInput = { ...draft, tags: parseTags(draft.tags) }

  const onSubmit = submit(
    () => validateNote(input),
    async () => {
      const id = noteId ?? (await repository.createNote(input))
      if (noteId) await repository.updateNote(noteId, input)
      notify('연구노트를 저장했습니다.')
      navigate(`/notes/${id}`)
    },
  )

  return (
    <form noValidate onSubmit={onSubmit} className="max-w-3xl">
      <PageTitle title={noteId ? '연구노트 수정' : '연구노트 추가'} />
      <div className="space-y-6">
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
        <Field id="content" label="내용">
          {(props) => (
            <textarea
              {...props}
              rows={10}
              className={inputClass}
              value={draft.content}
              onChange={(event) => set({ content: event.target.value })}
            />
          )}
        </Field>
        <Field id="tags" label="태그" hint="쉼표로 구분해 주세요. 예: 수업운영, 토론">
          {(props) => (
            <input
              {...props}
              className={inputClass}
              value={draft.tags}
              onChange={(event) => set({ tags: event.target.value })}
            />
          )}
        </Field>
        <Field id="sourceUrl" label="출처 링크" error={errors.sourceUrl}>
          {(props) => (
            <input
              {...props}
              type="url"
              placeholder="https://"
              className={inputClass}
              value={draft.sourceUrl}
              onChange={(event) => set({ sourceUrl: event.target.value })}
            />
          )}
        </Field>
        <Field id="relatedLessonId" label="관련 수업">
          {(props) => (
            <select
              {...props}
              className={inputClass}
              value={draft.relatedLessonId ?? ''}
              onChange={(event) => set({ relatedLessonId: event.target.value || null })}
            >
              <option value="">연결하지 않음</option>
              {courses.map((course) => (
                <optgroup key={course.id} label={`${course.title} (${course.semester})`}>
                  {lessons
                    .filter((lesson) => lesson.courseId === course.id)
                    .map((lesson) => (
                      <option key={lesson.id} value={lesson.id}>
                        {lesson.week}주차 {lesson.title}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          )}
        </Field>
        <FormActions
          saving={saving}
          saveError={saveError}
          onCancel={() => navigate(noteId ? `/notes/${noteId}` : '/notes')}
        />
      </div>
    </form>
  )
}
