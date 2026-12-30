import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { safeHttpsUrl } from '../lib/url'

type Tone = 'primary' | 'secondary' | 'danger'

const base =
  'inline-flex min-h-12 items-center justify-center rounded-lg border-2 px-5 py-2 text-center font-semibold no-underline transition-colors disabled:opacity-60'
const tones: Record<Tone, string> = {
  primary: 'border-brand bg-brand text-white hover:border-brand-dark hover:bg-brand-dark',
  secondary: 'border-edge bg-surface text-ink hover:border-brand hover:bg-brand-tint',
  danger: 'border-danger bg-surface text-danger hover:bg-danger-tint',
}

export function Button({
  tone = 'secondary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return <button type="button" className={`${base} ${tones[tone]} ${className}`} {...props} />
}

export function ButtonLink({ tone = 'secondary', ...props }: LinkProps & { tone?: Tone }) {
  return <Link className={`${base} ${tones[tone]}`} {...props} />
}

export const textLink =
  'font-semibold text-brand underline decoration-2 underline-offset-4 hover:text-brand-dark hover:decoration-4'

/** 새 창으로 여는 바깥 링크. https 주소가 아니면 링크로 만들지 않습니다. */
export function ExternalLink({ url, children }: { url: string; children: ReactNode }) {
  const href = safeHttpsUrl(url)
  if (!href) return <span>{children}</span>
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={textLink}>
      {children}
      <span className="font-normal"> (새 창)</span>
    </a>
  )
}

export function PageTitle({ children, title }: { children?: ReactNode; title: string }) {
  useEffect(() => {
    document.title = `${title} | 실버스포츠 수업자료실`
  }, [title])
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
      {children}
    </div>
  )
}

export function PublishBadge({ published }: { published: boolean }) {
  return (
    <span
      className={`inline-block shrink-0 rounded border-2 px-2 font-semibold ${
        published
          ? 'border-brand bg-brand-tint text-brand-dark'
          : 'border-dashed border-edge bg-surface text-soft'
      }`}
    >
      {published ? '공개' : '비공개'}
    </span>
  )
}
