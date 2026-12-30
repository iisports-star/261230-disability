/** 사이트에서 다루는 자료의 모양. 저장 위치(localStorage, Firestore)와 무관합니다. */

export type Role = 'professor' | 'student'

export interface Course {
  id: string
  title: string
  semester: string
  description: string
  createdAt: string
  updatedAt: string
}

export interface LessonLink {
  label: string
  url: string
}

export interface Lesson {
  id: string
  courseId: string
  week: number
  title: string
  /** 한 줄에 학습목표 하나 */
  objectives: string
  content: string
  links: LessonLink[]
  youtubeUrl: string
  published: boolean
  createdAt: string
  updatedAt: string
}

/** 교수 전용. 학생 화면에서는 절대 읽지 않습니다. */
export interface ResearchNote {
  id: string
  title: string
  content: string
  tags: string[]
  sourceUrl: string
  relatedLessonId: string | null
  createdAt: string
  updatedAt: string
}

type Managed = 'id' | 'createdAt' | 'updatedAt'
export type CourseInput = Omit<Course, Managed>
export type LessonInput = Omit<Lesson, Managed>
export type ResearchNoteInput = Omit<ResearchNote, Managed>
