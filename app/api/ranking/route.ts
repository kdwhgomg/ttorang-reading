import { connection } from "next/server";
import { serverError } from "@/lib/api-server";
import { getSupabase } from "@/lib/supabase-server";

// GET /api/ranking  총점 상위 20명 (별명과 점수만)
export async function GET() {
  await connection(); // 빌드 때 미리 만들지 않고, 요청마다 새로 읽는다
  try {
    const { data, error } = await getSupabase()
      .from("student_scores")
      .select("nickname, total")
      .gt("total", 0)
      .order("total", { ascending: false })
      .order("nickname", { ascending: true })
      .limit(20);
    if (error) throw error;
    return Response.json({ ranking: data ?? [] });
  } catch (err) {
    return serverError(err);
  }
}
