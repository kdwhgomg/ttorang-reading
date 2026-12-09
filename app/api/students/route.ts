import { badRequest, readJson, serverError } from "@/lib/api-server";
import { findStudentId, getStudentSummary } from "@/lib/students-server";
import { getSupabase } from "@/lib/supabase-server";
import { validateNickname } from "@/lib/validate";

// POST /api/students  { nickname }
// 별명으로 학생을 찾고, 없으면 새로 만든다. 총점·마지막 단계·활동·단계별 진행을 돌려준다.
export async function POST(request: Request) {
  const body = (await readJson(request)) as { nickname?: unknown } | null;
  const nickname = validateNickname(body?.nickname);
  if (!nickname.ok) return badRequest(nickname.error);

  try {
    let id = await findStudentId(nickname.value);
    let isNew = false;

    if (!id) {
      const { data, error } = await getSupabase()
        .from("students")
        .insert({ nickname: nickname.value })
        .select("id")
        .single<{ id: string }>();
      if (error) {
        // 같은 별명이 동시에 만들어진 경우(unique 위반) → 다시 찾는다
        if (error.code !== "23505") throw error;
        id = await findStudentId(nickname.value);
        if (!id) throw error;
      } else {
        id = data.id;
        isNew = true;
      }
    }

    const summary = await getStudentSummary(id);
    return Response.json({ ...summary, isNew });
  } catch (err) {
    return serverError(err);
  }
}
