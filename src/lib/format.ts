const dateFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'long' })

export const formatDate = (iso: string) => dateFormat.format(new Date(iso))

export const splitLines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
