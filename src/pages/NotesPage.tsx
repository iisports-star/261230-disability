import { useState } from 'react'
import { Link } from 'react-router'
import { useSession } from '../app/session'
import { useAsync } from '../app/useAsync'
import { inputClass } from '../components/form'
import { AsyncView, Empty } from '../components/status'
import { Tags } from '../components/Tags'
import { ButtonLink, PageTitle } from '../components/ui'
import type { ResearchNote } from '../data/types'
import { formatDate } from '../lib/format'

/** 띄어쓰기로 나눈 모든 낱말이 제목, 내용, 태그 중 어딘가에 있으면 찾은 것으로 봅니다. */
function matches(note: ResearchNote, query: string) {
  const text = [note.title, note.content, ...note.tags].join('\n').toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word))
}

export function NotesPage() {
  const { repository } = useSession()
  const [query, setQuery] = useState('')
  const { state, retry } = useAsync(() => repository.listNotes())

  return (
    <>
      <PageTitle title="연구노트">
        <p className="mt-3">교수만 볼 수 있는 메모입니다. 학생 화면에는 나오지 않습니다.</p>
        <div className="mt-5">
          <ButtonLink to="/notes/new" tone="primary">
            연구노트 추가하기
          </ButtonLink>
        </div>
      </PageTitle>
      <AsyncView state={state} onRetry={retry}>
        {(notes) => {
          if (notes.length === 0) return <Empty>아직 연구노트가 없습니다.</Empty>
          const found = notes.filter((note) => matches(note, query.trim()))
          return (
            <>
              <label htmlFor="note-search" className="mb-1 block font-semibold">
                검색
              </label>
              <input
                id="note-search"
                type="search"
                placeholder="제목, 내용, 태그에서 찾기"
                className={`${inputClass} max-w-xl`}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <p role="status" className="mt-3 mb-4 text-soft">
                {query.trim()
                  ? `전체 ${notes.length}개 중 ${found.length}개를 찾았습니다.`
                  : `전체 ${notes.length}개`}
              </p>
              {found.length === 0 ? (
                <Empty>찾는 연구노트가 없습니다. 다른 낱말로 검색해 보세요.</Empty>
              ) : (
                <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
                  {found.map((note) => (
                    <li key={note.id} className="p-5">
                      <h2 className="text-lg font-semibold">
                        <Link
                          to={`/notes/${note.id}`}
                          className="underline-offset-4 hover:text-brand hover:underline"
                        >
                          {note.title}
                        </Link>
                      </h2>
                      <p className="line-clamp-2">{note.content}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                        <Tags tags={note.tags} />
                        <span className="text-soft">{formatDate(note.updatedAt)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )
        }}
      </AsyncView>
    </>
  )
}
