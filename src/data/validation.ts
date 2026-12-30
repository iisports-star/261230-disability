import { safeHttpsUrl, youtubeVideoId } from '../lib/url'
import type { CourseInput, LessonInput, ResearchNoteInput } from './types'

/** 입력칸 이름 → 안내 문구. 비어 있으면 문제가 없다는 뜻입니다. */
export type FieldErrors = Record<string, string>

export const MAX_WEEK = 30
const HTTPS_MESSAGE = 'https:// 로 시작하는 주소를 넣어 주세요.'

export function validateCourse(input: CourseInput): FieldErrors {
  const errors: FieldErrors = {}
  if (!input.title.trim()) errors.title = '과목 이름을 적어 주세요.'
  if (!input.semester.trim()) errors.semester = '학기를 적어 주세요. 예: 2027학년도 1학기'
  return errors
}

export function validateLesson(input: LessonInput): FieldErrors {
  const errors: FieldErrors = {}
  if (!input.courseId) errors.courseId = '과목을 골라 주세요.'
  if (!Number.isInteger(input.week) || input.week < 1 || input.week > MAX_WEEK) {
    errors.week = `주차는 1부터 ${MAX_WEEK} 사이의 숫자로 적어 주세요.`
  }
  if (!input.title.trim()) errors.title = '제목을 적어 주세요.'
  input.links.forEach((link, index) => {
    if (!link.label.trim()) errors[`link-${index}-label`] = '자료 이름을 적어 주세요.'
    if (!safeHttpsUrl(link.url)) errors[`link-${index}-url`] = HTTPS_MESSAGE
  })
  if (input.youtubeUrl.trim() && !youtubeVideoId(input.youtubeUrl)) {
    errors.youtubeUrl =
      '유튜브 영상 주소가 아닙니다. 유튜브에서 "공유 → 복사"로 얻은 https 주소를 넣어 주세요.'
  }
  return errors
}

export function validateNote(input: ResearchNoteInput): FieldErrors {
  const errors: FieldErrors = {}
  if (!input.title.trim()) errors.title = '제목을 적어 주세요.'
  if (input.sourceUrl.trim() && !safeHttpsUrl(input.sourceUrl)) errors.sourceUrl = HTTPS_MESSAGE
  return errors
}
