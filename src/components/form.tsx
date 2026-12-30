import { useState, type FormEvent, type ReactNode } from 'react'
import { toUserMessage } from '../data/repository'
import type { FieldErrors } from '../data/validation'
import { Button } from './ui'

export const inputClass =
  'block w-full min-h-12 rounded-lg border-2 border-edge bg-surface px-4 py-2 text-ink aria-invalid:border-danger'

/** 입력칸에 이름, 도움말, 오류 문구를 연결합니다. */
export function Field({
  id,
  label,
  required,
  hint,
  error,
  children,
}: {
  id: string
  label: string
  required?: boolean
  hint?: string
  error?: string
  children: (props: {
    id: string
    'aria-describedby'?: string
    'aria-invalid'?: true
    'aria-required'?: true
  }) => ReactNode
}) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ')
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {label}
        {required && <span className="text-danger"> (필수)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mb-2 text-soft">
          {hint}
        </p>
      )}
      {children({
        id,
        'aria-describedby': describedBy || undefined,
        'aria-invalid': error ? true : undefined,
        'aria-required': required ? true : undefined,
      })}
      {error && (
        <p id={`${id}-error`} className="mt-1 font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

/** 저장 과정(입력 확인 → 저장 → 오류 안내)을 모든 입력 화면에서 똑같이 처리합니다. */
export function useSave() {
  const [errors, setErrors] = useState<FieldErrors>({})
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit =
    (validate: () => FieldErrors, save: () => Promise<void>) => async (event: FormEvent) => {
      event.preventDefault()
      const found = validate()
      setErrors(found)
      setSaveError('')
      const firstField = Object.keys(found)[0]
      if (firstField) {
        document.getElementById(firstField)?.focus()
        return
      }
      setSaving(true)
      try {
        await save()
      } catch (error) {
        setSaveError(toUserMessage(error))
        setSaving(false)
      }
    }

  return { errors, saveError, saving, submit }
}

export function FormActions({
  saving,
  saveError,
  onCancel,
}: {
  saving: boolean
  saveError: string
  onCancel: () => void
}) {
  return (
    <div className="border-t border-line pt-6">
      {saveError && (
        <p role="alert" className="mb-4 font-semibold text-danger">
          {saveError}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" tone="primary" disabled={saving}>
          {saving ? '저장하는 중…' : '저장하기'}
        </Button>
        <Button onClick={onCancel}>취소</Button>
      </div>
    </div>
  )
}
