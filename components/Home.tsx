"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { api, errorMessage, type StudentInfo } from "@/lib/client-api";
import { getActivity, getStage, NICKNAME_STORAGE_KEY, STAGES } from "@/lib/stages";
import { loadItem, removeItem, saveItem } from "@/lib/storage";
import { validateNickname } from "@/lib/validate";
import { Notice } from "./ui";

export default function Home() {
  const [name, setName] = useState("");
  const [student, setStudent] = useState<StudentInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function login(nickname: string) {
    setLoading(true);
    setError(null);
    try {
      const info = await api<StudentInfo>("/api/students", {
        method: "POST",
        body: JSON.stringify({ nickname }),
      });
      setStudent(info);
      saveItem(NICKNAME_STORAGE_KEY, info.nickname);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  // 기억해 둔 별명이 있으면 바로 불러온다
  useEffect(() => {
    const saved = loadItem(NICKNAME_STORAGE_KEY);
    const t = setTimeout(() => {
      if (saved) {
        setName(saved);
        void login(saved);
      } else {
        setLoading(false);
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const v = validateNickname(name);
    if (!v.ok) {
      setError(v.error);
      return;
    }
    void login(v.value);
  }

  function logout() {
    removeItem(NICKNAME_STORAGE_KEY);
    setStudent(null);
    setName("");
    setError(null);
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6">
      <h1 className="text-center text-4xl font-extrabold text-amber-700 sm:text-5xl">📢 또랑또랑 한글 읽기</h1>

      {!student && (
        <form onSubmit={onSubmit} className="flex flex-col gap-4 rounded-3xl border-4 border-amber-200 bg-white p-6 shadow-sm">
          <label htmlFor="nickname" className="text-center text-3xl font-bold text-slate-700">
            내 별명을 써 주세요 ✏️
          </label>
          <input
            id="nickname"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={10}
            autoComplete="off"
            placeholder="예: 별빛토끼"
            className="min-h-20 rounded-2xl border-4 border-slate-300 px-4 text-center text-4xl font-bold focus:border-amber-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="min-h-16 rounded-2xl bg-amber-400 text-3xl font-extrabold text-slate-900 shadow active:scale-95 disabled:opacity-60"
          >
            {loading ? "잠깐만요…" : "시작하기 🚀"}
          </button>
          <p className="text-center text-lg text-slate-500">처음이면 새로 만들고, 전에 쓴 별명이면 기록을 불러와요.</p>
        </form>
      )}

      {error && <Notice emoji="😢" tone="error">{error}</Notice>}
      {loading && student === null && name !== "" && <Notice emoji="⏳">기록을 불러오고 있어요…</Notice>}

      {student && <StageMap student={student} onLogout={logout} />}

      <nav className="mt-auto flex flex-wrap justify-center gap-3 pt-4">
        <Link href="/ranking" className="flex min-h-14 items-center rounded-2xl border-4 border-yellow-300 bg-yellow-100 px-5 text-2xl font-bold active:scale-95">
          🏆 순위표
        </Link>
        <Link href="/teacher" className="flex min-h-14 items-center rounded-2xl border-4 border-slate-200 bg-white px-5 text-xl font-bold text-slate-500 active:scale-95">
          👩‍🏫 선생님
        </Link>
      </nav>
    </main>
  );
}

function StageMap({ student, onLogout }: { student: StudentInfo; onLogout: () => void }) {
  const last =
    student.lastStage && student.lastActivity && getActivity(student.lastStage, student.lastActivity)
      ? { stage: getStage(student.lastStage)!, activity: getActivity(student.lastStage, student.lastActivity)! }
      : null;

  return (
    <>
      <section className="flex flex-col items-center gap-3 rounded-3xl border-4 border-amber-200 bg-white p-5 text-center">
        <p className="text-3xl font-extrabold">
          {student.isNew ? "처음 만났네요! " : "다시 만나서 반가워요! "}
          <span className="text-amber-600">{student.nickname}</span>
        </p>
        <p className="text-2xl font-bold text-yellow-800">⭐ 내 점수 {student.total}점</p>
        <button onClick={onLogout} className="min-h-14 rounded-2xl border-4 border-slate-200 px-4 text-lg font-bold text-slate-500 active:scale-95">
          내가 아니에요 (별명 바꾸기)
        </button>
      </section>

      {last && (
        <Link
          href={`/practice/${last.stage.stage}/${last.activity.id}`}
          className="flex min-h-20 items-center justify-center gap-3 rounded-3xl bg-green-500 px-4 text-center text-3xl font-extrabold text-white shadow-lg active:scale-95"
        >
          ▶ 이어서 하기
          <span className="text-xl font-bold">
            ({last.stage.stage}단계 {last.activity.title})
          </span>
        </Link>
      )}

      <section aria-label="단계 지도" className="flex flex-col gap-4">
        <h2 className="text-center text-3xl font-extrabold text-slate-700">🗺️ 단계 지도</h2>
        {STAGES.map((s) => {
          const p = student.progress[s.stage] ?? { good: 0, retry: 0 };
          return (
            <div key={s.stage} className={`rounded-3xl border-4 p-4 ${s.color}`}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-3xl font-extrabold">
                  <span aria-hidden>{s.emoji}</span> {s.stage}단계 {s.title}
                </h3>
                {p.good + p.retry > 0 && (
                  <span className="rounded-full bg-white px-3 py-1 text-lg font-bold">⭕ {p.good}</span>
                )}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {s.activities.map((a) => (
                  <Link
                    key={a.id}
                    href={`/practice/${s.stage}/${a.id}`}
                    className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl bg-white px-2 py-2 text-center text-2xl font-bold shadow-sm active:scale-95 sm:text-xl md:text-2xl"
                  >
                    <span aria-hidden className="text-3xl leading-none">
                      {a.emoji}
                    </span>
                    <span className="whitespace-nowrap">{a.title}</span>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}
