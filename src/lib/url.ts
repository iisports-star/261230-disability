/** https 주소일 때만 정리된 주소를 돌려줍니다. javascript:, http: 등은 모두 null입니다. */
export function safeHttpsUrl(value: string): string | null {
  const text = value.trim()
  if (!/^https:\/\//i.test(text)) return null
  try {
    const url = new URL(text)
    return url.protocol === 'https:' && url.hostname.includes('.') ? url.href : null
  } catch {
    return null
  }
}

const YOUTUBE_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com']

/** 유튜브 주소에서 영상 번호만 꺼냅니다. 유튜브 영상 주소가 아니면 null입니다. */
export function youtubeVideoId(value: string): string | null {
  const safe = safeHttpsUrl(value)
  if (!safe) return null
  const url = new URL(safe)
  const parts = url.pathname.split('/').filter(Boolean)
  let id: string | null | undefined = null
  if (url.hostname === 'youtu.be') {
    id = parts[0]
  } else if (YOUTUBE_HOSTS.includes(url.hostname)) {
    if (parts[0] === 'watch') id = url.searchParams.get('v')
    else if (['shorts', 'live', 'embed'].includes(parts[0] ?? '')) id = parts[1]
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null
}
