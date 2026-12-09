"use client";

import { Fragment, useCallback, useEffect, useState } from "react";
import { api, ApiError, errorMessage } from "@/lib/client-api";
import { getActivity, STAGES } from "@/lib/stages";
import { Notice } from "../ui";

type Log = { stage: number; activity: string; item: string; result: "good" | "retry"; points: number; created_at: string };
type StudentRow = {
  id: string;
  nickname: string;
  total: number;
  goodCount: number;
  retryCount: number;
  accuracy: number | null;
  lastStage: number | null;
  lastActivity: string | null;
  lastReadAt: string | null;
  progress: Record<number, { good: number; retry: number }>;
  recent: Log[];
};

const timeFormat = new Intl.DateTimeFormat("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
const formatTime = (iso: string | null) => (iso ? timeFormat.format(new Date(iso)) : "-");

function activityName(stage: number | null, activity: string | null) {
  if (!stage || !activity) return "-";
  return `${stage}단계 ${getActivity(stage, activity)?.title ?? activity}`;
}

export default function StudentTable({ code, onUnauthorized }: { code: string; onUnauthorized: () => void }) {
  const [students, setStudents] = useState<StudentRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await api<{ students: StudentRow[] }>("/api/teacher/students", { headers: { "x-teacher-code": code } });
      setStudents(res.students);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onUnauthorized();
      else setError(errorMessage(err));
    }
  }, [code, onUnauthorized]);

  useEffect(() => {
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-extrabold">학생 {students?.length ?? 0}명</h2>
        <button onClick={() => void load()} className="min-h-14 rounded-2xl border-4 border-slate-200 bg-white px-4 text-lg font-bold">
          🔄 새로고침
        </button>
      </div>

      {!students && !error && <Notice emoji="⏳">기록을 불러오고 있어요…</Notice>}
      {error && <Notice emoji="😢" tone="error">{error}</Notice>}
      {students && students.length === 0 && <Notice emoji="🌱">아직 학생 기록이 없어요.</Notice>}

      {students && students.length > 0 && (
        <div className="overflow-x-auto rounded-3xl border-4 border-slate-200 bg-white">
          <table className="w-full min-w-[900px] text-left text-base">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-3">별명</th>
                <th className="px-3 py-3 text-right">총점</th>
                <th className="px-3 py-3 text-right">⭕</th>
                <th className="px-3 py-3 text-right">🔺</th>
                <th className="px-3 py-3 text-right">정답률</th>
                <th className="px-3 py-3">단계별 진행 (⭕/🔺)</th>
                <th className="px-3 py-3">마지막 활동</th>
                <th className="px-3 py-3">최근 기록</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <Fragment key={s.id}>
                  <tr className="border-t border-slate-100 align-top">
                    <td className="px-3 py-3 text-lg font-bold">{s.nickname}</td>
                    <td className="px-3 py-3 text-right font-bold">{s.total}</td>
                    <td className="px-3 py-3 text-right">{s.goodCount}</td>
                    <td className="px-3 py-3 text-right">{s.retryCount}</td>
                    <td className="px-3 py-3 text-right">{s.accuracy === null ? "-" : `${s.accuracy}%`}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        {STAGES.map((st) => {
                          const p = s.progress[st.stage] ?? { good: 0, retry: 0 };
                          const done = p.good + p.retry > 0;
                          return (
                            <span
                              key={st.stage}
                              title={`${st.stage}단계 ${st.title}`}
                              className={`rounded-lg px-2 py-1 text-sm ${done ? "bg-green-100 text-green-900" : "bg-slate-100 text-slate-400"}`}
                            >
                              {st.stage}: {p.good}/{p.retry}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div>{activityName(s.lastStage, s.lastActivity)}</div>
                      <div className="text-sm text-slate-400">{formatTime(s.lastReadAt)}</div>
                    </td>
                    <td className="px-3 py-3">
                      {s.recent.length === 0 ? (
                        "-"
                      ) : (
                        <button
                          onClick={() => setOpen(open === s.id ? null : s.id)}
                          className="min-h-14 rounded-xl border-4 border-slate-200 px-3 font-bold"
                          aria-expanded={open === s.id}
                        >
                          {open === s.id ? "접기" : `보기 (${s.recent.length})`}
                        </button>
                      )}
                    </td>
                  </tr>
                  {open === s.id && (
                    <tr className="bg-slate-50">
                      <td colSpan={8} className="px-3 py-3">
                        <ul className="flex flex-col gap-1">
                          {s.recent.map((l, i) => (
                            <li key={i} className="flex flex-wrap gap-3">
                              <span className="text-slate-400">{formatTime(l.created_at)}</span>
                              <span>{activityName(l.stage, l.activity)}</span>
                              <span className="font-bold">{l.item}</span>
                              <span>{l.result === "good" ? "⭕" : "🔺"} +{l.points}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-slate-500">최근 기록은 학생마다 최근 5개까지 보여 줍니다.</p>
    </div>
  );
}
