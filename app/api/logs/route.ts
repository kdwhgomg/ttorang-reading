import { badRequest, readJson, serverError } from "@/lib/api-server";
import { POINTS } from "@/lib/stages";
import { findStudentId } from "@/lib/students-server";
import { getSupabase } from "@/lib/supabase-server";
import { validateActivity, validateItem, validateNickname, validateResult, validateStage } from "@/lib/validate";

// POST /api/logs  { nickname, stage, activity, item, result }
// 읽기 기록 저장(good +10, retry +2). 점수는 서버가 정한다.
export async function POST(request: Request) {
  const body = (await readJson(request)) as Record<string, unknown> | null;
  if (!body) return badRequest("기록 내용을 보내 주세요.");

  const nickname = validateNickname(body.nickname);
  if (!nickname.ok) return badRequest(nickname.error);
  const stage = validateStage(body.stage);
  if (!stage.ok) return badRequest(stage.error);
  const activity = validateActivity(stage.value, body.activity);
  if (!activity.ok) return badRequest(activity.error);
  const item = validateItem(body.item);
  if (!item.ok) return badRequest(item.error);
  const result = validateResult(body.result);
  if (!result.ok) return badRequest(result.error);

  try {
    const studentId = await findStudentId(nickname.value);
    if (!studentId) return badRequest("처음 화면에서 별명을 다시 써 주세요.");

    const db = getSupabase();
    const points = POINTS[result.value];

    const [logRes, updateRes] = await Promise.all([
      db.from("reading_logs").insert({
        student_id: studentId,
        stage: stage.value,
        activity: activity.value,
        item: item.value,
        result: result.value,
        points,
      }),
      db.from("students").update({ last_stage: stage.value, last_activity: activity.value }).eq("id", studentId),
    ]);
    if (logRes.error) throw logRes.error;
    if (updateRes.error) throw updateRes.error;

    const { data, error } = await db
      .from("student_scores")
      .select("total")
      .eq("student_id", studentId)
      .single<{ total: number }>();
    if (error) throw error;

    return Response.json({ points, total: data.total }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
