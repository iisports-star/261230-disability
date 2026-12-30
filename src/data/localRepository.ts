import { DataError, type Repository } from './repository'
import { createSampleDatabase, type Database } from './sampleData'
import type { CourseInput, Lesson, LessonInput, ResearchNoteInput, Role } from './types'
import { validateCourse, validateLesson, validateNote, type FieldErrors } from './validation'

const STORAGE_KEY = 'silver-sports-class:data:v1'

function readDatabase(): Database {
  let raw: string | null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    throw new DataError('이 브라우저에서 저장 공간을 쓸 수 없습니다. 시크릿 창이 아닌 일반 창에서 열어 주세요.')
  }
  if (raw === null) {
    const sample = createSampleDatabase()
    writeDatabase(sample)
    return sample
  }
  try {
    const data = JSON.parse(raw) as Database
    if ([data.courses, data.lessons, data.researchNotes].every(Array.isArray)) return data
  } catch {
    // 아래에서 같은 안내를 보여 줍니다.
  }
  throw new DataError('이 브라우저에 저장된 자료를 읽지 못했습니다. 저장된 내용이 손상된 것 같습니다.')
}

function writeDatabase(data: Database) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    throw new DataError('저장하지 못했습니다. 브라우저의 저장 공간이 부족하거나 막혀 있습니다.')
  }
}

function newId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(10)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}

function assertValid(errors: FieldErrors) {
  const first = Object.values(errors)[0]
  if (first) throw new DataError(first)
}

function findOrThrow<T extends { id: string }>(items: T[], id: string): T {
  const item = items.find((candidate) => candidate.id === id)
  if (!item) throw new DataError('자료를 찾을 수 없습니다. 이미 삭제되었을 수 있습니다.')
  return item
}

const now = () => new Date().toISOString()
const byWeek = (a: Lesson, b: Lesson) => a.week - b.week || a.createdAt.localeCompare(b.createdAt)
const byRecent = (a: { updatedAt: string }, b: { updatedAt: string }) =>
  b.updatedAt.localeCompare(a.updatedAt)

/** 데모 모드용 저장소. 자료는 이 브라우저 안에만 저장됩니다. */
export function createLocalRepository(role: Role): Repository {
  const requireProfessor = () => {
    if (role !== 'professor') throw new DataError('교수만 사용할 수 있는 기능입니다.')
  }
  const canRead = (lesson: Lesson) => role === 'professor' || lesson.published

  /** 교수인지 확인하고, 자료를 고친 뒤 저장합니다. */
  const change = <T>(edit: (data: Database) => T): T => {
    requireProfessor()
    const data = readDatabase()
    const result = edit(data)
    writeDatabase(data)
    return result
  }

  const unlinkNotes = (data: Database, lessonIds: Set<string>) => {
    for (const note of data.researchNotes) {
      if (note.relatedLessonId && lessonIds.has(note.relatedLessonId)) note.relatedLessonId = null
    }
  }

  return {
    async listCourses() {
      return readDatabase().courses.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    },
    async getCourse(id) {
      return readDatabase().courses.find((course) => course.id === id) ?? null
    },
    async createCourse(input: CourseInput) {
      assertValid(validateCourse(input))
      return change((data) => {
        const id = newId()
        const time = now()
        data.courses.push({ ...input, id, createdAt: time, updatedAt: time })
        return id
      })
    },
    async updateCourse(id, input) {
      assertValid(validateCourse(input))
      change((data) => {
        Object.assign(findOrThrow(data.courses, id), input, { updatedAt: now() })
      })
    },
    async deleteCourse(id) {
      change((data) => {
        const removed = data.lessons.filter((lesson) => lesson.courseId === id)
        unlinkNotes(data, new Set(removed.map((lesson) => lesson.id)))
        data.lessons = data.lessons.filter((lesson) => lesson.courseId !== id)
        data.courses = data.courses.filter((course) => course.id !== id)
      })
    },

    async listLessons(courseId) {
      return readDatabase()
        .lessons.filter((lesson) => lesson.courseId === courseId && canRead(lesson))
        .sort(byWeek)
    },
    async listRecentPublishedLessons(count) {
      return readDatabase()
        .lessons.filter((lesson) => lesson.published)
        .sort(byRecent)
        .slice(0, count)
    },
    async getLesson(id) {
      const lesson = readDatabase().lessons.find((candidate) => candidate.id === id)
      return lesson && canRead(lesson) ? lesson : null
    },
    async listAllLessons() {
      requireProfessor()
      return readDatabase().lessons.sort(byWeek)
    },
    async createLesson(input: LessonInput) {
      assertValid(validateLesson(input))
      return change((data) => {
        findOrThrow(data.courses, input.courseId)
        const id = newId()
        const time = now()
        data.lessons.push({ ...input, id, createdAt: time, updatedAt: time })
        return id
      })
    },
    async updateLesson(id, input) {
      assertValid(validateLesson(input))
      change((data) => {
        findOrThrow(data.courses, input.courseId)
        Object.assign(findOrThrow(data.lessons, id), input, { updatedAt: now() })
      })
    },
    async setLessonPublished(id, published) {
      change((data) => {
        Object.assign(findOrThrow(data.lessons, id), { published, updatedAt: now() })
      })
    },
    async deleteLesson(id) {
      change((data) => {
        unlinkNotes(data, new Set([id]))
        data.lessons = data.lessons.filter((lesson) => lesson.id !== id)
      })
    },

    async listNotes() {
      requireProfessor()
      return readDatabase().researchNotes.sort(byRecent)
    },
    async getNote(id) {
      requireProfessor()
      return readDatabase().researchNotes.find((note) => note.id === id) ?? null
    },
    async createNote(input: ResearchNoteInput) {
      assertValid(validateNote(input))
      return change((data) => {
        const id = newId()
        const time = now()
        data.researchNotes.push({ ...input, id, createdAt: time, updatedAt: time })
        return id
      })
    },
    async updateNote(id, input) {
      assertValid(validateNote(input))
      change((data) => {
        Object.assign(findOrThrow(data.researchNotes, id), input, { updatedAt: now() })
      })
    },
    async deleteNote(id) {
      change((data) => {
        data.researchNotes = data.researchNotes.filter((note) => note.id !== id)
      })
    },
  }
}
