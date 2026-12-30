import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Lesson } from '../data/types'
import { PublishBadge } from './ui'

/** 주차 번호를 앞세운 수업자료 목록. 강의계획표처럼 한 줄에 한 자료씩 보여 줍니다. */
export function LessonRows({
  lessons,
  showStatus = false,
  detail,
  actions,
}: {
  lessons: Lesson[]
  showStatus?: boolean
  detail?: (lesson: Lesson) => ReactNode
  actions?: (lesson: Lesson) => ReactNode
}) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
      {lessons.map((lesson) => (
        <li key={lesson.id} className="flex">
          <p className="w-20 shrink-0 bg-brand-tint px-2 py-4 text-center font-bold text-brand-dark sm:w-24">
            {lesson.week}주차
          </p>
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3">
                <Link
                  to={`/lessons/${lesson.id}`}
                  className="py-1 text-lg font-semibold underline-offset-4 hover:text-brand hover:underline"
                >
                  {lesson.title}
                </Link>
                {showStatus && <PublishBadge published={lesson.published} />}
              </div>
              {detail && <p className="text-soft">{detail(lesson)}</p>}
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions(lesson)}</div>}
          </div>
        </li>
      ))}
    </ul>
  )
}
