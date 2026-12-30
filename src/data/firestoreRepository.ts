import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocsFromServer,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  addDoc,
  type DocumentReference,
  type DocumentSnapshot,
  type Firestore,
  type Query,
} from 'firebase/firestore'
import { isPermissionDenied, toDataError } from './errors'
import { DataError, type Repository } from './repository'
import type { Course, Lesson, ResearchNote, Role } from './types'
import { validateCourse, validateLesson, validateNote, type FieldErrors } from './validation'

/** 한 번에 묶어 보낼 수 있는 쓰기는 500개, "in" 조건은 30개까지입니다. */
const BATCH_SIZE = 500
const IN_SIZE = 30

const byWeek = (a: Lesson, b: Lesson) => a.week - b.week || a.createdAt.localeCompare(b.createdAt)

function chunk<T>(items: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, (i + 1) * size),
  )
}

/** Firestore 문서를 화면에서 쓰는 모양으로 바꿉니다. 시각은 글자(ISO)로 바꿉니다. */
function read<T>(snapshot: DocumentSnapshot): T {
  const data = Object.entries(snapshot.data() ?? {}).map(([key, value]) => [
    key,
    value instanceof Timestamp ? value.toDate().toISOString() : value,
  ])
  return { ...Object.fromEntries(data), id: snapshot.id } as T
}

function assertValid(errors: FieldErrors) {
  const first = Object.values(errors)[0]
  if (first) throw new DataError(first)
}

/** 모든 요청의 오류를 쉬운 한국어로 바꿉니다. */
async function run<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work()
  } catch (error) {
    throw toDataError(error)
  }
}

export function createFirestoreRepository(db: Firestore, role: Role): Repository {
  const courses = collection(db, 'courses')
  const lessons = collection(db, 'lessons')
  const notes = collection(db, 'researchNotes')

  // 자료는 항상 서버에서 읽습니다. 인터넷이 끊겼을 때 "자료 없음"으로 잘못 보이지 않게 합니다.
  const list = <T>(source: Query) =>
    run(async () => (await getDocsFromServer(source)).docs.map((item) => read<T>(item)))

  const get = <T>(ref: DocumentReference) =>
    run(async () => {
      try {
        const snapshot = await getDocFromServer(ref)
        return snapshot.exists() ? read<T>(snapshot) : null
      } catch (error) {
        // 볼 수 없는 자료는 "없는 자료"와 똑같이 다룹니다.
        if (isPermissionDenied(error)) return null
        throw error
      }
    })

  /** 실제 보안은 firestore.rules가 맡고, 여기서는 불필요한 요청을 미리 막습니다. */
  const write = <T>(work: () => Promise<T>) =>
    run(async () => {
      if (role !== 'professor') throw new DataError('교수만 사용할 수 있는 기능입니다.')
      if (!navigator.onLine) {
        throw new DataError('인터넷에 연결되어 있지 않습니다. 연결한 뒤 다시 저장해 주세요.')
      }
      return work()
    })

  const created = () => ({ createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  const updated = () => ({ updatedAt: serverTimestamp() })

  const notesLinkedTo = async (lessonIds: string[]) => {
    const found = await Promise.all(
      chunk(lessonIds, IN_SIZE).map((ids) =>
        getDocsFromServer(query(notes, where('relatedLessonId', 'in', ids))),
      ),
    )
    return found.flatMap((snapshot) => snapshot.docs.map((item) => item.ref))
  }

  /** 연구노트의 연결을 먼저 풀고, 주어진 순서대로 삭제합니다. */
  const removeWithLinks = async (unlink: DocumentReference[], remove: DocumentReference[]) => {
    const steps = [
      ...unlink.map((ref) => ({ ref, remove: false })),
      ...remove.map((ref) => ({ ref, remove: true })),
    ]
    for (const part of chunk(steps, BATCH_SIZE)) {
      const batch = writeBatch(db)
      for (const step of part) {
        if (step.remove) batch.delete(step.ref)
        else batch.update(step.ref, { relatedLessonId: null })
      }
      await batch.commit()
    }
  }

  return {
    listCourses: () => list<Course>(query(courses, orderBy('createdAt', 'desc'))),
    getCourse: (id) => get<Course>(doc(courses, id)),
    createCourse: (input) =>
      write(async () => {
        assertValid(validateCourse(input))
        return (await addDoc(courses, { ...input, ...created() })).id
      }),
    updateCourse: (id, input) =>
      write(async () => {
        assertValid(validateCourse(input))
        await updateDoc(doc(courses, id), { ...input, ...updated() })
      }),
    deleteCourse: (id) =>
      write(async () => {
        const found = await getDocsFromServer(query(lessons, where('courseId', '==', id)))
        const lessonRefs = found.docs.map((item) => item.ref)
        const linked = await notesLinkedTo(lessonRefs.map((ref) => ref.id))
        await removeWithLinks(linked, [...lessonRefs, doc(courses, id)])
      }),

    listLessons: async (courseId) => {
      const inCourse = where('courseId', '==', courseId)
      const found = await list<Lesson>(
        role === 'professor'
          ? query(lessons, inCourse)
          : query(lessons, inCourse, where('published', '==', true)),
      )
      return found.sort(byWeek)
    },
    listRecentPublishedLessons: (count) =>
      list<Lesson>(
        query(lessons, where('published', '==', true), orderBy('updatedAt', 'desc'), limit(count)),
      ),
    getLesson: (id) => get<Lesson>(doc(lessons, id)),
    listAllLessons: async () => (await list<Lesson>(query(lessons))).sort(byWeek),
    createLesson: (input) =>
      write(async () => {
        assertValid(validateLesson(input))
        return (await addDoc(lessons, { ...input, ...created() })).id
      }),
    updateLesson: (id, input) =>
      write(async () => {
        assertValid(validateLesson(input))
        await updateDoc(doc(lessons, id), { ...input, ...updated() })
      }),
    setLessonPublished: (id, published) =>
      write(() => updateDoc(doc(lessons, id), { published, ...updated() })),
    deleteLesson: (id) =>
      write(async () => removeWithLinks(await notesLinkedTo([id]), [doc(lessons, id)])),

    listNotes: () => list<ResearchNote>(query(notes, orderBy('updatedAt', 'desc'))),
    getNote: (id) => get<ResearchNote>(doc(notes, id)),
    createNote: (input) =>
      write(async () => {
        assertValid(validateNote(input))
        return (await addDoc(notes, { ...input, ...created() })).id
      }),
    updateNote: (id, input) =>
      write(async () => {
        assertValid(validateNote(input))
        await updateDoc(doc(notes, id), { ...input, ...updated() })
      }),
    deleteNote: (id) => write(() => deleteDoc(doc(notes, id))),
  }
}

/**
 * 로그인한 사람이 교수인지 보안 규칙에게 물어봅니다.
 * 연구노트 읽기는 교수에게만 허용되므로, 거절되면 학생입니다.
 * 이렇게 하면 교수 이메일을 사이트 파일에 적지 않아도 됩니다.
 */
export const fetchRole = (db: Firestore): Promise<Role> =>
  run(async () => {
    try {
      await getDocFromServer(doc(db, 'researchNotes', 'role-check'))
      return 'professor'
    } catch (error) {
      if (isPermissionDenied(error)) return 'student'
      throw error
    }
  })
