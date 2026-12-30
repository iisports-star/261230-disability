import type {
  Course,
  CourseInput,
  Lesson,
  LessonInput,
  ResearchNote,
  ResearchNoteInput,
} from './types'

/**
 * 화면이 자료를 읽고 쓰는 유일한 통로입니다.
 * 3단계에서는 이 약속(인터페이스)을 지키는 Firestore 버전을 만들어 교체합니다.
 *
 * 구현이 지켜야 할 규칙
 * - 학생용 저장소는 공개된(published) 수업자료만 돌려줍니다.
 * - 볼 수 없는 자료를 하나 요청하면 "없는 자료"와 똑같이 null을 돌려줍니다.
 * - 학생이 교수 전용 기능을 부르면 DataError를 던집니다.
 */
export interface Repository {
  listCourses(): Promise<Course[]>
  getCourse(id: string): Promise<Course | null>
  createCourse(input: CourseInput): Promise<string>
  updateCourse(id: string, input: CourseInput): Promise<void>
  /** 과목에 속한 수업자료도 함께 삭제하고, 연구노트에서는 수업 연결만 해제합니다. */
  deleteCourse(id: string): Promise<void>

  /** 주차 순서로 정렬 */
  listLessons(courseId: string): Promise<Lesson[]>
  /** 공개된 자료만, 최근에 바뀐 순서로 정렬 */
  listRecentPublishedLessons(count: number): Promise<Lesson[]>
  getLesson(id: string): Promise<Lesson | null>
  /** 교수 전용: 비공개를 포함한 모든 과목의 수업자료 */
  listAllLessons(): Promise<Lesson[]>
  createLesson(input: LessonInput): Promise<string>
  updateLesson(id: string, input: LessonInput): Promise<void>
  setLessonPublished(id: string, published: boolean): Promise<void>
  /** 연구노트에서는 수업 연결만 해제합니다. */
  deleteLesson(id: string): Promise<void>

  /** 교수 전용. 최근에 바뀐 순서로 정렬 */
  listNotes(): Promise<ResearchNote[]>
  getNote(id: string): Promise<ResearchNote | null>
  createNote(input: ResearchNoteInput): Promise<string>
  updateNote(id: string, input: ResearchNoteInput): Promise<void>
  deleteNote(id: string): Promise<void>
}

/** 사용자에게 그대로 보여 줘도 되는 쉬운 한국어 문구를 담은 오류 */
export class DataError extends Error {}

export function toUserMessage(error: unknown): string {
  return error instanceof DataError
    ? error.message
    : '알 수 없는 문제가 생겼습니다. 잠시 뒤 다시 시도해 주세요.'
}
