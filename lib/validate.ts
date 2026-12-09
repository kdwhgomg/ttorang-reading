// 입력 검증. 실패하면 아이·선생님이 읽을 수 있는 한국어 메시지를 돌려준다.
import { getActivity, SENTENCE_STAGE, WORD_STAGES } from "./stages";

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

const ok = <T,>(value: T): Result<T> => ({ ok: true, value });
const fail = <T,>(error: string): Result<T> => ({ ok: false, error });

/** 글자 수(이모지·한글을 한 글자로 센다) */
export function charLength(s: string): number {
  return Array.from(s).length;
}

const NICKNAME_RE = /^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9 ]+$/;

export function validateNickname(input: unknown): Result<string> {
  if (typeof input !== "string") return fail("별명을 써 주세요.");
  const v = input.trim().replace(/\s+/g, " ");
  if (charLength(v) < 1) return fail("별명을 써 주세요.");
  if (charLength(v) > 10) return fail("별명은 10글자까지 쓸 수 있어요.");
  if (!NICKNAME_RE.test(v)) return fail("별명은 한글, 영어, 숫자로만 써 주세요.");
  return ok(v);
}

export function validateStage(input: unknown): Result<number> {
  const n = typeof input === "string" && input.trim() !== "" ? Number(input) : input;
  if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 7) {
    return fail("단계는 1부터 7까지예요.");
  }
  return ok(n);
}

export function validateLevel(input: unknown): Result<number> {
  const n = typeof input === "string" && input.trim() !== "" ? Number(input) : input;
  if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 5) {
    return fail("수준은 1부터 5까지예요.");
  }
  return ok(n);
}

export function validateActivity(stage: number, input: unknown): Result<string> {
  if (typeof input !== "string" || !getActivity(stage, input)) {
    return fail("없는 활동이에요.");
  }
  return ok(input);
}

export function validateResult(input: unknown): Result<"good" | "retry"> {
  if (input === "good" || input === "retry") return ok(input);
  return fail("결과는 '잘 읽었어요' 또는 '다시 해 볼래요'만 고를 수 있어요.");
}

/** 읽은 글자(기록용): 1~60자 */
export function validateItem(input: unknown): Result<string> {
  if (typeof input !== "string") return fail("읽은 글자가 없어요.");
  const v = input.trim();
  if (charLength(v) < 1 || charLength(v) > 60) return fail("읽은 글자는 1~60자여야 해요.");
  return ok(v);
}

export type CardKind = "word" | "sentence";
export type CardInput = { stage: number; kind: CardKind; level: number; text: string; emoji: string | null };

/** 카드 등록·수정 입력. 7단계는 문장(1~60자), 1·2·4·5단계는 낱말(1~20자). */
export function validateCardInput(body: unknown): Result<CardInput> {
  if (!body || typeof body !== "object") return fail("카드 내용을 보내 주세요.");
  const b = body as Record<string, unknown>;

  const stage = validateStage(b.stage);
  if (!stage.ok) return stage;

  let kind: CardKind;
  if (stage.value === SENTENCE_STAGE) kind = "sentence";
  else if ((WORD_STAGES as readonly number[]).includes(stage.value)) kind = "word";
  else return fail("낱말은 1·2·4·5단계, 문장은 7단계에만 등록할 수 있어요.");
  if (b.kind !== undefined && b.kind !== kind) {
    return fail(kind === "sentence" ? "7단계에는 문장만 등록할 수 있어요." : "이 단계에는 낱말만 등록할 수 있어요.");
  }

  const level = validateLevel(b.level ?? 1);
  if (!level.ok) return level;

  if (typeof b.text !== "string") return fail("글자를 써 주세요.");
  const text = b.text.trim().replace(/\s+/g, " ");
  const max = kind === "word" ? 20 : 60;
  if (charLength(text) < 1) return fail("글자를 써 주세요.");
  if (charLength(text) > max) {
    return fail(kind === "word" ? "낱말은 20글자까지 쓸 수 있어요." : "문장은 60글자까지 쓸 수 있어요.");
  }

  let emoji: string | null = null;
  if (b.emoji !== undefined && b.emoji !== null) {
    if (typeof b.emoji !== "string") return fail("이모지가 올바르지 않아요.");
    const e = b.emoji.trim();
    if (e.length > 16) return fail("이모지는 하나만 넣어 주세요.");
    emoji = e === "" ? null : e;
  }

  return ok({ stage: stage.value, kind, level: level.value, text, emoji });
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function validateId(input: unknown): Result<string> {
  if (typeof input !== "string" || !UUID_RE.test(input)) return fail("카드 번호가 올바르지 않아요.");
  return ok(input);
}
