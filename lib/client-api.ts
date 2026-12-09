// 브라우저에서 우리 서버 API를 부르는 도우미 (DB에는 직접 접근하지 않는다)

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function api<T>(url: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: { "content-type": "application/json", ...init.headers },
      cache: "no-store",
    });
  } catch {
    throw new ApiError("인터넷이 잠깐 끊겼어요. 선생님께 말해 주세요.", 0);
  }
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const message = (data as { error?: string } | null)?.error ?? "잠시 후 다시 해 주세요";
    throw new ApiError(message, res.status);
  }
  return data as T;
}

export function errorMessage(err: unknown): string {
  return err instanceof ApiError ? err.message : "잠시 후 다시 해 주세요";
}

// 화면에서 쓰는 응답 모양
export type StudentInfo = {
  nickname: string;
  total: number;
  goodCount: number;
  retryCount: number;
  lastStage: number | null;
  lastActivity: string | null;
  progress: Record<number, { good: number; retry: number }>;
  isNew: boolean;
};

export type Card = {
  id: string;
  stage: number;
  kind: "word" | "sentence";
  level: number;
  text: string;
  emoji: string | null;
  created_at: string;
};
