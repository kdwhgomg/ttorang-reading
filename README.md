# 📢 또랑또랑 한글 읽기

초등 1~2학년이 한글을 자음·모음부터 문장까지 단계적으로 소리 내어 읽는 연습 웹앱

- 배포 주소: https://ttorang-reading.vercel.app
- AI 활용 기록: [docs/AI_LOG.md](docs/AI_LOG.md)

## 만든 이유

1학년 말까지도 읽기가 서툴거나 부자연스럽게 끊어 읽는 아이들이 많습니다. 그래서 기초부터 단계적으로 연습하고, 교사가 기록을 확인할 수 있게 만들었습니다.

## 주요 기능

### 학생
- **별명으로 시작:** 로그인 없이 별명(1~10자)을 입력합니다. 처음이면 새로 만들고, 전에 쓴 별명이면 기록을 불러옵니다.
- **이어서 하기:** 마지막으로 연습한 단계와 활동으로 바로 갑니다.
- **7단계 연습**

  | 단계 | 활동 |
  | --- | --- |
  | 1 자음 | 순서대로(ㄱ~ㅎ) / 무작위 / 자음 낱말 |
  | 2 모음 | 순서대로(ㅏ~ㅣ) / 무작위 / 모음 낱말 |
  | 3 음절표 | 가로 따라 읽기 / 세로 따라 읽기 / 무작위 음절 (한 칸씩 차례로 강조) |
  | 4 복잡한 모음 | 하나씩(ㅐ ㅔ ㅒ ㅖ ㅘ ㅙ ㅚ ㅝ ㅞ ㅟ ㅢ) / 무작위 / 복잡한 모음 낱말 |
  | 5 받침 | 받침별(대표 받침 ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ, 가+ㄱ=각) / 무작위 / 받침 낱말 |
  | 6 낱말 종합 | 1~5단계 낱말 무작위 |
  | 7 문장 | 수준 1~5 순서대로, 띄어 읽기 표시(∨), 어절이 하나씩 밝아지는 따라 읽기(천천히/보통) |

- **🔊 듣기:** 브라우저 음성(`speechSynthesis`, ko-KR)으로 읽어 줍니다. 한국어 음성이 없으면 "선생님과 함께 읽어요"라고 안내합니다.
- **⭕/🔺 점수:** ⭕(잘 읽었어요)는 +10점, 🔺(다시 해 볼래요)는 +2점입니다. 누를 때마다 서버에 기록합니다.
- **순위표:** 총점 상위 20명을 보여 줍니다.

### 선생님 (`/teacher`)
- 교사 코드를 입력해야 들어갈 수 있습니다.
- **낱말·문장 카드 관리:** 등록·수정·삭제(CRUD)할 수 있고, 단계·수준·이모지를 정합니다.
- **학생별 기록:** 총점, ⭕/🔺 개수와 정답률, 단계별 진행, 최근 기록을 봅니다.

## 사용 기술

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Supabase (PostgreSQL)
- Vercel 배포

## 폴더 구조

```
app/
  page.tsx                         첫 화면 (별명 입력, 이어서 하기, 단계 지도)
  practice/[stage]/[activity]/     연습 화면
  ranking/                         순위표
  teacher/                         선생님 화면
  api/                             서버 API (DB는 여기서만 다룬다)
components/
  Home.tsx, Ranking.tsx, ui.tsx, useSpeech.ts
  practice/                        연습 카드 (Practice.tsx, deck.ts)
  teacher/                         카드 관리, 학생 기록 표
lib/
  hangul.ts                        자모·음절·받침 조합 (자모와 음절은 DB가 아니라 여기서 만든다)
  stages.ts                        단계·활동 목록
  validate.ts                      입력 검증
  supabase-server.ts               서버 전용 Supabase 클라이언트
  api-server.ts, students-server.ts  서버 전용 도우미
  client-api.ts, storage.ts        브라우저용 도우미
supabase/
  schema.sql                       테이블·뷰·RLS·권한
  seed.sql                         예시 낱말·문장 카드
docs/
  AI_LOG.md                        AI 활용 기록
```

## API

| 메서드 | 주소 | 하는 일 | 교사 코드 |
| --- | --- | --- | --- |
| POST | `/api/students` | 별명으로 찾거나 새로 만들고, 총점·마지막 단계·활동·단계별 진행을 돌려줌 | |
| GET | `/api/cards?stage=` | 단계별 낱말·문장 (6단계는 1·2·4·5단계 낱말 전체) | |
| POST | `/api/logs` | 읽기 기록 저장(⭕ +10, 🔺 +2), 마지막 단계·활동 갱신 | |
| GET | `/api/ranking` | 총점 상위 20명 | |
| POST | `/api/cards` | 카드 등록 | 필요 |
| PATCH | `/api/cards/[id]` | 카드 수정 | 필요 |
| DELETE | `/api/cards/[id]` | 카드 삭제 | 필요 |
| GET | `/api/teacher/students` | 학생별 총점, ⭕/🔺 개수, 정답률, 단계별 진행, 최근 기록 | 필요 |

- **교사 코드:** 교사용 API는 요청 헤더 `x-teacher-code`가 `TEACHER_CODE`와 다르면 401을 돌려줍니다.
- **입력 검증:** 모든 API가 입력을 검사합니다(별명 1~10자, 낱말 1~20자, 문장 1~60자, stage 1~7, level 1~5).
  - 검사에 실패하면 400과 한국어 오류 메시지를 돌려줍니다.
  - 서버 오류가 나면 500과 "잠시 후 다시 해 주세요"를 돌려줍니다.

## DB 테이블

```
students (1) ──< reading_logs (N)        cards (따로)
```

- **students**
  - 컬럼: `id`(uuid), `nickname`(unique), `last_stage`, `last_activity`, `created_at`
- **cards**
  - 컬럼: `id`(uuid), `stage`(1~7), `kind`('word' 또는 'sentence'), `level`(1~5), `text`, `emoji`, `created_at`
- **reading_logs**
  - 컬럼: `id`(uuid), `student_id`, `stage`, `activity`, `item`, `result`('good' 또는 'retry'), `points`, `created_at`
  - `student_id`는 `students(id)`를 참조하며, 학생을 지우면 그 학생의 기록도 함께 지워집니다(`on delete cascade`).
- **집계용 뷰:** `student_scores`(총점), `student_stage_progress`(단계별 진행), `student_recent_logs`(학생별 최근 기록 5개)
- **RLS(행 수준 보안):**
  - 세 테이블 모두 켜 두었고, 정책은 만들지 않았습니다. 그래서 브라우저용 키로는 아무것도 할 수 없습니다.
  - 서버가 `service_role` 키로만 접근합니다. 뷰는 `security_invoker`이고, 브라우저용 역할의 권한은 회수했습니다.

## 실행 방법

1. 패키지를 설치합니다.
   ```bash
   npm install
   ```
2. 프로젝트 폴더에 `.env.local` 파일을 만들고 아래 세 값을 넣습니다. 키는 코드나 README에 쓰지 말고 이 파일과 Vercel 환경변수에만 둡니다. `NEXT_PUBLIC_` 접두사는 붙이지 않습니다.
   ```
   SUPABASE_URL=
   SUPABASE_SERVICE_ROLE_KEY=
   TEACHER_CODE=
   ```
   - `SUPABASE_URL`은 `.supabase.co`로 끝나야 합니다(`/rest/v1`를 붙이지 않음).
3. Supabase 대시보드의 SQL Editor에서 `supabase/schema.sql`을 실행하고, 이어서 `supabase/seed.sql`을 **한 번만** 실행합니다.
4. 개발 서버를 켭니다.
   ```bash
   npm run dev
   ```
   브라우저에서 http://localhost:3000 을 엽니다.

## AI 활용 기록

[docs/AI_LOG.md](docs/AI_LOG.md)
