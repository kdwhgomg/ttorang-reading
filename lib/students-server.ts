import "server-only";
import { getSupabase } from "./supabase-server";

export type StageProgress = Record<number, { good: number; retry: number }>;

export type StudentSummary = {
  nickname: string;
  total: number;
  goodCount: number;
  retryCount: number;
  lastStage: number | null;
  lastActivity: string | null;
  progress: StageProgress;
};

type ScoreRow = {
  student_id: string;
  nickname: string;
  last_stage: number | null;
  last_activity: string | null;
  total: number;
  good_count: number;
  retry_count: number;
};

type ProgressRow = { student_id: string; stage: number; good_count: number; retry_count: number };

export function emptyProgress(): StageProgress {
  const p: StageProgress = {};
  for (let s = 1; s <= 7; s++) p[s] = { good: 0, retry: 0 };
  return p;
}

/** 학생 한 명의 총점·마지막 활동·단계별 진행 */
export async function getStudentSummary(studentId: string): Promise<StudentSummary> {
  const db = getSupabase();
  const [scoreRes, progressRes] = await Promise.all([
    db.from("student_scores").select("*").eq("student_id", studentId).single<ScoreRow>(),
    db.from("student_stage_progress").select("*").eq("student_id", studentId).returns<ProgressRow[]>(),
  ]);
  if (scoreRes.error) throw scoreRes.error;
  if (progressRes.error) throw progressRes.error;

  const progress = emptyProgress();
  for (const r of progressRes.data ?? []) progress[r.stage] = { good: r.good_count, retry: r.retry_count };

  const s = scoreRes.data;
  return {
    nickname: s.nickname,
    total: s.total,
    goodCount: s.good_count,
    retryCount: s.retry_count,
    lastStage: s.last_stage,
    lastActivity: s.last_activity,
    progress,
  };
}

/** 별명으로 학생 찾기 (없으면 null) */
export async function findStudentId(nickname: string): Promise<string | null> {
  const { data, error } = await getSupabase()
    .from("students")
    .select("id")
    .eq("nickname", nickname)
    .maybeSingle<{ id: string }>();
  if (error) throw error;
  return data?.id ?? null;
}
