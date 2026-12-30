import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useNotice } from '../app/notice'
import { useSession } from '../app/session'
import { useAsync } from '../app/useAsync'
import { ConfirmDelete, type DeleteRequest } from '../components/ConfirmDelete'
import { AsyncView, NotFound } from '../components/status'
import { Tags } from '../components/Tags'
import { Button, ButtonLink, ExternalLink, PageTitle, textLink } from '../components/ui'
import { formatDate } from '../lib/format'

export function NotePage() {
  const { noteId = '' } = useParams()
  const { repository } = useSession()
  const notify = useNotice()
  const navigate = useNavigate()
  const [deleting, setDeleting] = useState<DeleteRequest | null>(null)
  const { state, retry } = useAsync(async () => {
    const note = await repository.getNote(noteId)
    if (!note) return null
    const lesson = note.relatedLessonId ? await repository.getLesson(note.relatedLessonId) : null
    return { note, lesson }
  })

  return (
    <AsyncView state={state} onRetry={retry}>
      {(data) => {
        if (!data) return <NotFound />
        const { note, lesson } = data
        return (
          <article className="max-w-3xl">
            <p className="mb-4">
              <Link to="/notes" className={textLink}>
                연구노트 목록으로
              </Link>
            </p>
            <PageTitle title={note.title}>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <Tags tags={note.tags} />
                <span className="text-soft">{formatDate(note.updatedAt)}</span>
              </div>
            </PageTitle>
            <div className="space-y-8">
              {note.content.trim() && <p className="whitespace-pre-wrap">{note.content}</p>}
              {note.sourceUrl && (
                <section>
                  <h2 className="text-xl font-bold">출처 링크</h2>
                  <p className="mt-2">
                    <ExternalLink url={note.sourceUrl}>{note.sourceUrl}</ExternalLink>
                  </p>
                </section>
              )}
              {lesson && (
                <section>
                  <h2 className="text-xl font-bold">관련 수업</h2>
                  <p className="mt-2">
                    <Link to={`/lessons/${lesson.id}`} className={textLink}>
                      {lesson.week}주차 {lesson.title}
                    </Link>
                  </p>
                </section>
              )}
              <div className="flex flex-wrap gap-3 border-t border-line pt-6">
                <ButtonLink to={`/notes/${note.id}/edit`}>수정하기</ButtonLink>
                <Button
                  tone="danger"
                  onClick={() =>
                    setDeleting({
                      target: `연구노트 "${note.title}"`,
                      run: async () => {
                        await repository.deleteNote(note.id)
                        notify('연구노트를 삭제했습니다.')
                        navigate('/notes', { replace: true })
                      },
                    })
                  }
                >
                  삭제하기
                </Button>
              </div>
            </div>
            <ConfirmDelete request={deleting} onClose={() => setDeleting(null)} />
          </article>
        )
      }}
    </AsyncView>
  )
}
