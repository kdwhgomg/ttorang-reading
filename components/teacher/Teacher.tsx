"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, ApiError, errorMessage } from "@/lib/client-api";
import { loadItem, removeItem, saveItem } from "@/lib/storage";
import { Notice, TopBar } from "../ui";
import CardManager from "./CardManager";
import StudentTable from "./StudentTable";

const CODE_KEY = "ttorang-teacher-code";

export default function Teacher() {
  const [code, setCode] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"cards" | "students">("cards");

  async function verify(candidate: string) {
    setChecking(true);
    setError(null);
    try {
      await api("/api/teacher/students", { headers: { "x-teacher-code": candidate } });
      setCode(candidate);
      saveItem(CODE_KEY, candidate, true); // 탭을 닫으면 사라지는 sessionStorage
    } catch (err) {
      removeItem(CODE_KEY, true);
      setError(err instanceof ApiError && err.status === 401 ? "교사 코드가 맞지 않아요." : errorMessage(err));
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    const saved = loadItem(CODE_KEY, true);
    if (!saved) return;
    const t = setTimeout(() => void verify(saved), 0);
    return () => clearTimeout(t);
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!input.trim()) {
      setError("교사 코드를 입력해 주세요.");
      return;
    }
    void verify(input.trim());
  }

  const logout = useCallback(() => {
    removeItem(CODE_KEY, true);
    setCode(null);
    setInput("");
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col">
      <TopBar
        title="👩‍🏫 선생님 화면"
        right={
          code && (
            <button onClick={logout} className="min-h-14 rounded-2xl border-4 border-slate-200 bg-white px-4 text-lg font-bold text-slate-600">
              나가기
            </button>
          )
        }
      />
      <div className="flex flex-col gap-4 px-4 pb-10">
        {!code && (
          <form onSubmit={onSubmit} className="mx-auto flex w-full max-w-md flex-col gap-4 rounded-3xl border-4 border-slate-200 bg-white p-6">
            <label htmlFor="teacher-code" className="text-2xl font-bold">
              교사 코드
            </label>
            <input
              id="teacher-code"
              type="password"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              autoComplete="current-password"
              className="min-h-14 rounded-2xl border-4 border-slate-300 px-4 text-2xl focus:border-sky-400 focus:outline-none"
            />
            <button type="submit" disabled={checking} className="min-h-14 rounded-2xl bg-sky-500 text-2xl font-bold text-white disabled:opacity-60">
              {checking ? "확인하고 있어요…" : "들어가기"}
            </button>
          </form>
        )}

        {error && <Notice emoji="🔒" tone="error">{error}</Notice>}

        {code && (
          <>
            <div className="flex gap-3" role="tablist">
              {(
                [
                  ["cards", "🃏 낱말·문장 카드"],
                  ["students", "📊 학생별 기록"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={`min-h-14 flex-1 rounded-2xl border-4 text-xl font-bold ${
                    tab === id ? "border-sky-400 bg-sky-100 text-sky-900" : "border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {tab === "cards" ? <CardManager code={code} onUnauthorized={logout} /> : <StudentTable code={code} onUnauthorized={logout} />}
          </>
        )}
      </div>
    </main>
  );
}
