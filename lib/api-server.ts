import "server-only";
import { timingSafeEqual } from "node:crypto";

// API 공통 도우미 (서버 전용)

export const SERVER_ERROR_MESSAGE = "잠시 후 다시 해 주세요";

export function badRequest(error: string) {
  return Response.json({ error }, { status: 400 });
}

export function serverError(err: unknown) {
  console.error("[api]", err);
  return Response.json({ error: SERVER_ERROR_MESSAGE }, { status: 500 });
}

export function unauthorized() {
  return Response.json({ error: "교사 코드가 맞지 않아요." }, { status: 401 });
}

/** 요청 헤더 x-teacher-code 가 TEACHER_CODE 와 같은지 확인 */
export function isTeacher(request: Request): boolean {
  const expected = process.env.TEACHER_CODE;
  const given = request.headers.get("x-teacher-code");
  if (!expected || !given) return false;
  const a = Buffer.from(given, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** JSON 본문 읽기. 깨진 JSON이면 null */
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
