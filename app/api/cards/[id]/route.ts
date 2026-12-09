import { badRequest, isTeacher, readJson, serverError, unauthorized } from "@/lib/api-server";
import { getSupabase } from "@/lib/supabase-server";
import { validateCardInput, validateId } from "@/lib/validate";

const CARD_COLUMNS = "id, stage, kind, level, text, emoji, created_at";

function notFound() {
  return Response.json({ error: "카드를 찾을 수 없어요." }, { status: 404 });
}

// PATCH /api/cards/[id]  (교사)  { stage, level, text, emoji }
export async function PATCH(request: Request, ctx: RouteContext<"/api/cards/[id]">) {
  if (!isTeacher(request)) return unauthorized();

  const id = validateId((await ctx.params).id);
  if (!id.ok) return badRequest(id.error);

  const input = validateCardInput(await readJson(request));
  if (!input.ok) return badRequest(input.error);

  try {
    const { data, error } = await getSupabase()
      .from("cards")
      .update(input.value)
      .eq("id", id.value)
      .select(CARD_COLUMNS)
      .maybeSingle();
    if (error) throw error;
    if (!data) return notFound();
    return Response.json({ card: data });
  } catch (err) {
    return serverError(err);
  }
}

// DELETE /api/cards/[id]  (교사)
export async function DELETE(request: Request, ctx: RouteContext<"/api/cards/[id]">) {
  if (!isTeacher(request)) return unauthorized();

  const id = validateId((await ctx.params).id);
  if (!id.ok) return badRequest(id.error);

  try {
    const { data, error } = await getSupabase().from("cards").delete().eq("id", id.value).select("id");
    if (error) throw error;
    if (!data || data.length === 0) return notFound();
    return Response.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
