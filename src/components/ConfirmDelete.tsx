import { useEffect, useId, useRef, useState } from 'react'
import { toUserMessage } from '../data/repository'
import { Button } from './ui'

export interface DeleteRequest {
  /** 무엇을 지우는지. 예: 과목 "노인체육론" */
  target: string
  warning?: string
  run: () => Promise<void>
}

/** 삭제 전에 한 번 더 묻는 창. Esc 키로도 닫힙니다. */
export function ConfirmDelete({
  request,
  onClose,
}: {
  request: DeleteRequest | null
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (request) {
      setError('')
      setBusy(false)
      ref.current?.showModal()
    } else {
      ref.current?.close()
    }
  }, [request])

  const confirm = async () => {
    if (!request) return
    setBusy(true)
    try {
      await request.run()
      onClose()
    } catch (cause) {
      setError(toUserMessage(cause))
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl bg-surface p-6 text-ink sm:p-8"
    >
      <h2 id={titleId} className="text-xl font-bold">
        정말 삭제할까요?
      </h2>
      <p className="mt-3">{request?.target}</p>
      {request?.warning && <p className="mt-2 font-semibold text-danger">{request.warning}</p>}
      <p className="mt-2 text-soft">삭제하면 되돌릴 수 없습니다.</p>
      {error && (
        <p role="alert" className="mt-3 font-semibold text-danger">
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button onClick={onClose}>취소</Button>
        <Button tone="danger" onClick={confirm} disabled={busy}>
          삭제하기
        </Button>
      </div>
    </dialog>
  )
}
