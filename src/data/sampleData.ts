import type { Course, Lesson, ResearchNote } from './types'

export interface Database {
  courses: Course[]
  lessons: Lesson[]
  researchNotes: ResearchNote[]
}

/** 처음 열었을 때 보이는 연습용 자료. 논문, 통계, 연구 결과는 일부러 넣지 않았습니다. */
export function createSampleDatabase(): Database {
  const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
  const stamp = (minutes: number) => ({
    createdAt: minutesAgo(minutes),
    updatedAt: minutesAgo(minutes),
  })

  return {
    courses: [
      {
        id: 'sample-course',
        title: '[샘플] 노인체육론',
        semester: '2027학년도 1학기',
        description:
          '연습용 샘플 과목입니다. 노년기의 신체활동을 이해하고, 안전하고 즐거운 운동 지도를 준비하는 과목이라고 가정했습니다.',
        ...stamp(60),
      },
    ],
    lessons: [
      {
        id: 'sample-lesson-1',
        courseId: 'sample-course',
        week: 1,
        title: '[샘플] 수업 안내와 노인체육의 의미',
        objectives:
          '이 과목에서 배울 내용을 말할 수 있다.\n노인체육이 왜 필요한지 자신의 말로 설명할 수 있다.',
        content:
          '이 글은 화면을 확인하기 위한 샘플입니다. 실제 수업 내용으로 바꿔 주세요.\n\n1. 수업 소개\n한 학기 동안 다룰 주제와 수업 방식을 함께 살펴봅니다.\n\n2. 함께 생각하기\n내가 아는 어르신은 어떤 신체활동을 즐기시나요? 옆 사람과 이야기해 봅시다.',
        links: [{ label: '세계보건기구(WHO) 홈페이지 - 링크 예시', url: 'https://www.who.int/' }],
        youtubeUrl: '',
        published: true,
        ...stamp(50),
      },
      {
        id: 'sample-lesson-2',
        courseId: 'sample-course',
        week: 2,
        title: '[샘플] 운동 지도 전 안전 확인',
        objectives:
          '운동 전에 확인할 내용을 스스로 정리할 수 있다.\n참여자에게 쉬운 말로 질문할 수 있다.',
        content:
          '이 글은 화면을 확인하기 위한 샘플입니다. 실제 수업 내용으로 바꿔 주세요.\n\n1. 오늘의 활동\n운동 장소와 참여자의 상태를 확인하는 점검표를 모둠별로 만들어 봅니다.\n\n2. 발표\n모둠별 점검표를 비교하고, 빠진 항목을 서로 알려 줍니다.',
        links: [],
        youtubeUrl: '',
        published: true,
        ...stamp(40),
      },
      {
        id: 'sample-lesson-3',
        courseId: 'sample-course',
        week: 3,
        title: '[샘플] 의자에 앉아서 하는 운동 (준비 중)',
        objectives: '의자를 이용한 운동의 진행 순서를 계획할 수 있다.',
        content:
          '비공개 자료 샘플입니다. 이 글은 교수 화면에서만 보입니다.\n\n준비가 끝나면 교수 관리 화면에서 "공개하기"를 눌러 학생에게 보여 주세요.',
        links: [],
        youtubeUrl: '',
        published: false,
        ...stamp(30),
      },
    ],
    researchNotes: [
      {
        id: 'sample-note-1',
        title: '[샘플] 1주차 토론 진행 메모',
        content:
          '연습용 샘플 메모입니다.\n\n토론 전에 질문을 먼저 보여 주고, 생각할 시간을 준다.\n학생이 낸 의견은 다음 주 수업의 도입에 다시 활용한다.',
        tags: ['수업운영', '토론'],
        sourceUrl: '',
        relatedLessonId: 'sample-lesson-1',
        ...stamp(20),
      },
      {
        id: 'sample-note-2',
        title: '[샘플] 앞으로 찾아볼 주제',
        content:
          '연습용 샘플 메모입니다.\n\n운동을 꾸준히 이어 가게 돕는 방법에 관한 자료를 찾아본다.\n찾은 자료의 주소는 "출처 링크" 칸에 적는다.',
        tags: ['자료조사'],
        sourceUrl: '',
        relatedLessonId: null,
        ...stamp(10),
      },
    ],
  }
}
