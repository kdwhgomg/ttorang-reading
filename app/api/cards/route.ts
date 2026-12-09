import type { NextRequest } from "next/server";
import { badRequest, isTeacher, readJson, serverError, unauthorized } from "@/lib/api-server";
import { WORD_STAGES } from "@/lib/stages";
import { getSupabase } from "@/lib/supabase-server";
import { validateCardInput, validateStage } from "@/lib/validate";

const CARD_COLUMNS = "id, stage, kind, level, text, emoji, created_at";

// GET /api/cards?stage=1  단계별 낱말·문장
// 6단계(낱말 종합)는 1·2·4·5단계 낱말을 모두 돌려준다.
export async function GET(request: NextRequest) {
  const stage = validateStage(request.nextUrl.searchParams.get("stage"));
  if (!stage.ok) return badRequest(stage.error);

  try {
    let query = getSupabase().from("cards").select(CARD_COLUMNS);
    query =
      stage.value === 6
        ? query.eq("kind", "word").in("stage", [...WORD_STAGES])
        : query.eq("stage", stage.value);
    const { data, error } = await query
      .order("level", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(1000);
    if (error) throw error;
    return Response.json({ cards: data ?? [] });
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/cards  (교사)  { stage, level, text, emoji }
export async function POST(request: Request) {
  if (!isTeacher(request)) return unauthorized();

  const input = validateCardInput(await readJson(request));
  if (!input.ok) return badRequest(input.error);

  try {
    const { data, error } = await getSupabase().from("cards").insert(input.value).select(CARD_COLUMNS).single();
    if (error) throw error;
    return Response.json({ card: data }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
