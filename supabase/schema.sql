-- 또랑또랑 한글 읽기: 테이블 만들기
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 하세요. (처음 한 번)

create extension if not exists pgcrypto;

-- 1) 학생
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  nickname text not null unique check (char_length(nickname) between 1 and 10),
  last_stage smallint check (last_stage between 1 and 7),
  last_activity text check (char_length(last_activity) <= 20),
  created_at timestamptz not null default now()
);

-- 2) 낱말·문장 카드
create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  stage smallint not null check (stage between 1 and 7),
  kind text not null check (kind in ('word', 'sentence')),
  level smallint not null default 1 check (level between 1 and 5),
  text text not null check (
    (kind = 'word' and char_length(text) between 1 and 20)
    or (kind = 'sentence' and char_length(text) between 1 and 60)
  ),
  emoji text check (char_length(emoji) <= 16),
  created_at timestamptz not null default now()
);

create index if not exists cards_stage_level_idx on public.cards (stage, level, created_at);
create index if not exists cards_kind_idx on public.cards (kind);

-- 3) 읽기 기록
create table if not exists public.reading_logs (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  stage smallint not null check (stage between 1 and 7),
  activity text not null check (char_length(activity) between 1 and 20),
  item text not null check (char_length(item) between 1 and 60),
  result text not null check (result in ('good', 'retry')),
  points smallint not null check (points in (2, 10)),
  created_at timestamptz not null default now()
);

create index if not exists reading_logs_student_idx on public.reading_logs (student_id, created_at desc);
create index if not exists reading_logs_student_stage_idx on public.reading_logs (student_id, stage);
create index if not exists reading_logs_created_idx on public.reading_logs (created_at desc);

-- 집계용 뷰 (총점, 단계별 진행)
-- security_invoker = true : 뷰를 부르는 사람의 권한으로 동작 → 아래 RLS가 그대로 적용된다.
create or replace view public.student_scores
with (security_invoker = true) as
select
  s.id as student_id,
  s.nickname,
  s.last_stage,
  s.last_activity,
  s.created_at,
  coalesce(sum(l.points), 0)::int as total,
  count(l.id) filter (where l.result = 'good')::int as good_count,
  count(l.id) filter (where l.result = 'retry')::int as retry_count,
  max(l.created_at) as last_read_at
from public.students s
left join public.reading_logs l on l.student_id = s.id
group by s.id;

create or replace view public.student_stage_progress
with (security_invoker = true) as
select
  student_id,
  stage,
  count(*) filter (where result = 'good')::int as good_count,
  count(*) filter (where result = 'retry')::int as retry_count
from public.reading_logs
group by student_id, stage;

-- 학생마다 최근 기록 5개 (교사 화면용)
create or replace view public.student_recent_logs
with (security_invoker = true) as
select student_id, stage, activity, item, result, points, created_at
from (
  select
    l.*,
    row_number() over (partition by l.student_id order by l.created_at desc) as rn
  from public.reading_logs l
) ranked
where rn <= 5;

-- RLS: 켜기만 하고 정책은 만들지 않는다.
-- → 브라우저용 키(anon)로는 아무것도 읽고 쓸 수 없고, 서버의 service role 키로만 접근한다.
alter table public.students enable row level security;
alter table public.cards enable row level security;
alter table public.reading_logs enable row level security;

-- 뷰도 브라우저용 역할에서는 아예 쓰지 못하게 막는다.
revoke all on public.student_scores from anon, authenticated;
revoke all on public.student_stage_progress from anon, authenticated;
revoke all on public.student_recent_logs from anon, authenticated;

-- 권한: 새 Supabase 프로젝트는 표에 권한을 자동으로 주지 않는다.
-- 이 부분이 없으면 서버에서 "permission denied for table students"(42501) 오류가 난다.
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
