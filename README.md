# 실버스포츠 수업자료실

실버스포츠학과 교수가 수업자료를 준비하고 학생과 나누는 한국어 웹사이트입니다.

**지금 상태: 3단계(Firebase 연동) 진행 중.** 구글로 로그인하고, 자료는 Firestore에 저장됩니다. 사이트 주소: https://silver-sports-class.netlify.app

## 내 컴퓨터에서 여는 방법 (Windows)

### 처음 한 번만

1. https://nodejs.org 에 들어가 **LTS**라고 적힌 버전(22.22 이상)을 내려받아 설치합니다. 설치 창에서는 계속 "Next"를 누르면 됩니다.
2. 받은 압축 파일을 마우스 오른쪽 버튼으로 누르고 **압축 풀기**를 고릅니다.
3. 압축을 푼 폴더를 열어 `package.json` 파일이 보이는지 확인합니다.
4. 폴더 창 위쪽의 **주소 표시줄**을 누르고 `cmd`라고 적은 뒤 Enter를 누릅니다. 검은 창이 열립니다.
5. 검은 창에 아래 글자를 적고 Enter를 누른 뒤, 끝날 때까지 기다립니다.

```bash
npm install
```

### 열 때마다

위 3~4번처럼 검은 창을 열고 아래 글자를 적은 뒤 Enter를 누릅니다. 브라우저가 저절로 열립니다.

```bash
npm start
```

- 저절로 열리지 않으면 검은 창에 나온 `http://localhost:5173` 같은 주소를 브라우저에 적어 주세요.
- 사이트를 보는 동안에는 검은 창을 닫지 마세요. 끝낼 때는 검은 창을 닫으면 됩니다.

Mac에서는 "터미널" 앱을 열고 `cd ` (뒤에 한 칸 띄기)를 적은 다음, 폴더를 터미널 창으로 끌어다 놓고 Enter를 누릅니다. 그 뒤는 같습니다.

내 컴퓨터에서 로그인까지 쓰려면 아래 "Firebase 연결 방법" 7번의 `.env` 파일이 필요합니다. 내 컴퓨터에서 고친 자료도 **실제 사이트의 자료와 같은 자료**이니 주의해 주세요.

## 누가 무엇을 볼 수 있나요

| | 과목 | 공개 수업자료 | 비공개 수업자료 | 연구노트 |
| --- | --- | --- | --- | --- |
| 로그인하지 않은 사람 | 못 봄 | 못 봄 | 못 봄 | 못 봄 |
| 학생(교수 외 모든 구글 계정) | 보기 | 보기 | 못 봄 | 못 봄 |
| 교수 | 모두 | 모두 | 모두 | 모두 |

- 이 제한은 화면이 아니라 Firestore 보안 규칙(`firestore.rules`)이 서버에서 지킵니다.
- 교수 이메일은 이 저장소와 사이트 파일에 적지 않습니다. Firebase 콘솔에 게시하는 규칙에만 적습니다.
- 과목을 삭제하면 그 과목의 수업자료도 함께 삭제됩니다. 연구노트는 남고 수업 연결만 풀립니다.

## Firebase 연결 방법 (처음 한 번만)

버튼 이름은 Firebase가 화면을 바꾸면 조금 다를 수 있습니다. 카드 등록이나 Blaze 요금제는 필요하지 않습니다.

1. **프로젝트 만들기**: https://console.firebase.google.com 에 교수용 구글 계정으로 로그인 → 프로젝트 만들기 → 이름 입력 → Google 애널리틱스는 끄기 → 만들기
2. **웹 앱 등록**: 프로젝트 첫 화면의 웹 아이콘 `</>` → 앱 별명 입력 → Firebase 호스팅은 체크하지 않기 → 앱 등록 → 화면의 `firebaseConfig` 값 보관
3. **구글 로그인 켜기**: Authentication → 시작하기 → 로그인 방법(Sign-in method) → Google → 사용 설정 → 지원 이메일 선택 → 저장
4. **승인된 도메인**: Authentication → 설정(Settings) → 승인된 도메인 → `silver-sports-class.netlify.app` 추가. 내 컴퓨터에서도 쓰려면 `localhost`도 추가
5. **Firestore 만들기**: Firestore → 데이터베이스 만들기 → Standard 버전 → ID는 `(default)` 그대로 → 위치 `asia-northeast3 (Seoul)` → **프로덕션 모드** → 만들기. 위치는 나중에 바꿀 수 없습니다.
6. **규칙과 색인**
   - 규칙(Rules) 탭의 내용을 모두 지우고 `firestore.rules` 내용을 붙여 넣은 뒤, `PROFESSOR_EMAIL_HERE`를 교수용 이메일로 바꾸고 게시(Publish)
   - 색인(Indexes) 탭 → 복합 색인 만들기 → 컬렉션 ID `lessons`, 필드 `published` 오름차순, `updatedAt` 내림차순, 범위 컬렉션 → 만들기
7. **설정값 넣기**: `.env.example`에 있는 네 항목을 채웁니다.
   - 내 컴퓨터: `.env.example`을 복사해 `.env`로 이름을 바꾸고 값을 붙여 넣습니다.
   - Netlify: 관리(Manage) → 환경변수(Environment variables)에 같은 네 항목을 넣습니다. 추가로 `SECRETS_SCAN_SMART_DETECTION_ENABLED`를 `false`로 넣습니다. 공개되어도 되는 Firebase 웹 키를 Netlify가 비밀 키로 오해해 배포를 멈추는 일을 막습니다.
   - 값을 넣은 뒤 새로 배포해야 적용됩니다.

## 배포 방법 (GitHub + Netlify)

GitHub는 사이트 파일을 보관하는 곳이고, Netlify는 그 파일을 인터넷 주소로 보여 주는 곳입니다.
GitHub의 `main` 브랜치(실제 사이트용 보관함)가 바뀔 때마다 Netlify가 새로 배포합니다.

### 처음 한 번만: Netlify 연결

1. https://app.netlify.com 에 들어가 **GitHub**로 로그인합니다. 요금제를 물으면 **Free**를 고릅니다.
2. **Projects** 화면에서 **Add new project** → **Import an existing project**를 누릅니다.
3. **GitHub**를 누릅니다. 권한을 물으면 **Only select repositories**에서 `261230-disability`만 고르고 설치합니다.
4. 저장소 목록에서 `261230-disability`를 누릅니다.
5. 설정을 확인합니다. `netlify.toml` 덕분에 대부분 저절로 채워집니다.
   - Branch to deploy: `main`
   - Build command: `npm run build`
   - Publish directory: `dist`
   - 환경변수는 위 "Firebase 연결 방법" 7번을 봅니다.
6. **Deploy** 버튼을 누르고 끝날 때까지 기다립니다.
7. 화면에 나온 `https://○○○.netlify.app` 주소가 사이트 주소입니다.

버튼 이름은 Netlify가 화면을 바꾸면 조금 다를 수 있습니다.

### 고칠 때

- 무료 요금제는 한 달 300크레딧이고 실제 배포 한 번에 15크레딧을 씁니다. 한 달에 약 20번입니다. (2026년 12월 확인)
- 크레딧을 다 쓰면 다음 달까지 사이트가 멈출 수 있습니다. 수정은 내 컴퓨터에서 확인한 뒤 모아서 `main`에 올립니다.
- 올리기 전에 반드시 교수님께 먼저 확인합니다.
- `.env` 파일은 `.gitignore`에 등록되어 GitHub에 올라가지 않습니다.

## 다음 단계

1. ~~1단계: 샘플 자료로 작동하는 사이트~~ (완료)
2. ~~2단계: GitHub에 올리고 Netlify로 배포~~ (완료)
3. 3단계: Firebase 구글 로그인과 Firestore 연결 (코드 완료, 콘솔 설정과 실제 확인 진행 중)

## 개발 참고

| 위치 | 하는 일 |
| --- | --- |
| `src/data/repository.ts` | 화면이 자료를 읽고 쓸 때 쓰는 약속(인터페이스) |
| `src/data/firestoreRepository.ts` | Firestore에서 읽고 쓰는 실제 코드 |
| `src/data/firebase.ts` | Firebase 연결 |
| `src/app/session.tsx` | 구글 로그인과 교수/학생 구분 |
| `firestore.rules` | 보안 규칙 (이메일 자리는 비워 둠) |
| `src/data/validation.ts`, `src/lib/url.ts` | 입력 확인, https 링크 검사 |
| `src/pages`, `src/components` | 화면 |

타입 검사와 빌드는 `npm run build`로 한 번에 확인합니다.
