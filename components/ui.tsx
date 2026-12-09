import Link from "next/link";
import type { ReactNode } from "react";

/** 아이도 이해할 수 있는 안내 상자 (로딩·오류·빈 화면) */
export function Notice({ emoji, children, tone = "info" }: { emoji: string; children: ReactNode; tone?: "info" | "error" }) {
  const color = tone === "error" ? "bg-red-50 border-red-300 text-red-800" : "bg-white border-amber-200 text-slate-700";
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-3xl border-4 p-6 text-center text-2xl font-bold ${color}`}>
      <div className="mb-2 text-5xl" aria-hidden>
        {emoji}
      </div>
      {children}
    </div>
  );
}

/** 위쪽 막대: 처음으로 가기 + 오른쪽 내용 */
export function TopBar({ right, title }: { right?: ReactNode; title?: ReactNode }) {
  return (
    <header className="flex items-center justify-between gap-3 px-4 py-3">
      <Link
        href="/"
        className="flex min-h-14 items-center rounded-2xl border-4 border-amber-200 bg-white px-4 text-xl font-bold text-slate-700 active:scale-95"
      >
        🏠 처음으로
      </Link>
      {title && <div className="truncate text-2xl font-extrabold text-slate-800">{title}</div>}
      <div className="flex items-center gap-2">{right}</div>
    </header>
  );
}

export function ScoreBadge({ total }: { total: number | null }) {
  return (
    <div className="flex min-h-14 items-center rounded-2xl border-4 border-yellow-300 bg-yellow-100 px-4 text-xl font-extrabold text-yellow-900">
      ⭐ {total ?? "…"}점
    </div>
  );
}
