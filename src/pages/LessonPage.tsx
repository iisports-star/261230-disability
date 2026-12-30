import { Link, useParams } from 'react-router'
import { useSession } from '../app/session'
import { useAsync } from '../app/useAsync'
import { AsyncView, NotFound } from '../components/status'
import { ButtonLink, ExternalLink, PageTitle, PublishBadge, textLink } from '../components/ui'
import { splitLines } from '../lib/format'
import { youtubeVideoId } from '../lib/url'

function YoutubeVideo({ url, title }: { url: string; title: string }) {
  const id = youtubeVideoId(url)
  if (!id) return null
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold">영상</h2>
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}`}
        title={`${title} 영상`}
        className="aspect-video w-full rounded-lg bg-ink"
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
      <p className="mt-3">
        <ExternalLink url={`https://www.youtube.com/watch?v=${id}`}>유튜브에서 보기</ExternalLink>
      </p>
    </section>
  )
}

export function LessonPage() {
  const { lessonId = '' } = useParams()
  const { repository, isProfessor } = useSession()
  const { state, retry } = useAsync(async () => {
    const lesson = await repository.getLesson(lessonId)
    if (!lesson) return null
    return { lesson, course: await repository.getCourse(lesson.courseId) }
  })

  return (
    <AsyncView state={state} onRetry={retry}>
      {(data) => {
        if (!data) return <NotFound />
        const { lesson, course } = data
        const objectives = splitLines(lesson.objectives)
        return (
          <article className="max-w-3xl">
            {course && (
              <p className="mb-4">
                <Link to={`/courses/${course.id}`} className={textLink}>
                  {course.title} 목록으로
                </Link>
              </p>
            )}
            <p className="text-lg font-bold text-brand">{lesson.week}주차</p>
            <PageTitle title={lesson.title}>
              {isProfessor && (
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <PublishBadge published={lesson.published} />
                  <ButtonLink to={`/manage/lessons/${lesson.id}`}>이 자료 수정하기</ButtonLink>
                </div>
              )}
            </PageTitle>
            <div className="space-y-10">
              {objectives.length > 0 && (
                <section className="rounded-lg bg-brand-tint p-6">
                  <h2 className="mb-2 text-xl font-bold">학습목표</h2>
                  <ul className="list-disc space-y-1 pl-6">
                    {objectives.map((objective, index) => (
                      <li key={index}>{objective}</li>
                    ))}
                  </ul>
                </section>
              )}
              {lesson.content.trim() && (
                <section>
                  <h2 className="mb-3 text-xl font-bold">수업 내용</h2>
                  <p className="whitespace-pre-wrap">{lesson.content}</p>
                </section>
              )}
              {lesson.links.length > 0 && (
                <section>
                  <h2 className="mb-3 text-xl font-bold">자료 링크</h2>
                  <ul className="space-y-3">
                    {lesson.links.map((link, index) => (
                      <li key={index}>
                        <ExternalLink url={link.url}>{link.label}</ExternalLink>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <YoutubeVideo url={lesson.youtubeUrl} title={lesson.title} />
            </div>
          </article>
        )
      }}
    </AsyncView>
  )
}
