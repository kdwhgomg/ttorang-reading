import { isTeacher, serverError, unauthorized } from "@/lib/api-server";
import { emptyProgress, type StageProgress } from "@/lib/students-server";
import { getSupabase } from "@/lib/supabase-server";

type ScoreRow = {
  student_id: string;
  nickname: string;
  last_stage: number | null;
  last_activity: string | null;
  created_at: string;
  total: number;
  good_count: number;
  retry_count: number;
  last_read_at: string | null;
};
type ProgressRow = { student_id: string; stage: number; good_count: number; retry_count: number };
type LogRow = {
  student_id: string;
  stage: number;
  activity: string;
  item: string;
  result: "good" | "retry";
  points: number;
  created_at: string;
};

const RECENT_PER_STUDENT = 5;

// GET /api/teacher/students  (교사)
// 학생별 총점, ⭕/🔺 개수, 정답률, 단계별 진행, 최근 기록
export async function GET(request: Request) {
  if (!isTeacher(request)) return unauthorized();

  try {
    const db = getSupabase();
    const [scores, progress, logs] = await Promise.all([
      db.from("student_scores").select("*").order("total", { ascending: false }).limit(1000).returns<ScoreRow[]>(),
      db.from("student_stage_progress").select("*").limit(10000).returns<ProgressRow[]>(),
      // 학생마다 최근 5개 (오래 쉰 학생의 기록도 빠지지 않는다)
      db
        .from("student_recent_logs")
        .select("student_id, stage, activity, item, result, points, created_at")
        .order("created_at", { ascending: false })
        .limit(5000)
        .returns<LogRow[]>(),
    ]);
    if (scores.error) throw scores.error;
    if (progress.error) throw progress.error;
    if (logs.error) throw logs.error;

    const progressById = new Map<string, StageProgress>();
    for (const r of progress.data ?? []) {
      const p = progressById.get(r.student_id) ?? emptyProgress();
      p[r.stage] = { good: r.good_count, retry: r.retry_count };
      progressById.set(r.student_id, p);
    }

    const recentById = new Map<string, Omit<LogRow, "student_id">[]>();
    for (const { student_id, ...rest } of logs.data ?? []) {
      const list = recentById.get(student_id) ?? [];
      if (list.length < RECENT_PER_STUDENT) list.push(rest);
      recentById.set(student_id, list);
    }

    const students = (scores.data ?? []).map((s) => {
      const count = s.good_count + s.retry_count;
      return {
        id: s.student_id,
        nickname: s.nickname,
        total: s.total,
        goodCount: s.good_count,
        retryCount: s.retry_count,
        accuracy: count === 0 ? null : Math.round((s.good_count / count) * 100),
        lastStage: s.last_stage,
        lastActivity: s.last_activity,
        lastReadAt: s.last_read_at,
        createdAt: s.created_at,
        progress: progressById.get(s.student_id) ?? emptyProgress(),
        recent: recentById.get(s.student_id) ?? [],
      };
    });

    return Response.json({ students });
  } catch (err) {
    return serverError(err);
  }
}
