export function Tags({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null
  return (
    <ul aria-label="태그" className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li key={tag} className="rounded bg-brand-tint px-2 text-brand-dark">
          #{tag}
        </li>
      ))}
    </ul>
  )
}
