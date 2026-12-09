import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// 서버 전용 Supabase 클라이언트.
// 키는 .env.local / Vercel 환경변수에서만 읽는다. (NEXT_PUBLIC_ 접두사 금지)

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL 또는 SUPABASE_SERVICE_ROLE_KEY 환경변수가 없습니다.");
  }
  // 예시 문구(한글 등)를 그대로 둔 경우: 헤더에 넣을 수 없어 알아보기 힘든 오류가 나므로 미리 알려 준다
  if (/[^\x21-\x7e]/.test(url) || /[^\x21-\x7e]/.test(key)) {
    throw new Error("SUPABASE_URL 또는 SUPABASE_SERVICE_ROLE_KEY 에 영어·숫자가 아닌 글자(한글, 공백 등)가 있습니다. 실제 값을 붙여 넣었는지 확인하세요.");
  }
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return client;
}
