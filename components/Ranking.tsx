"use client";

import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/client-api";
import { NICKNAME_STORAGE_KEY } from "@/lib/stages";
import { loadItem } from "@/lib/storage";
import { Notice, TopBar } from "./ui";

type Row = { nickname: string; total: number };
const MEDALS = ["🥇", "🥈", "🥉"];

export default function Ranking() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [me, setMe] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const name = loadItem(NICKNAME_STORAGE_KEY);
      try {
        const res = await api<{ ranking: Row[] }>("/api/ranking");
        if (!alive) return;
        setMe(name);
        setRows(res.ranking);
      } catch (err) {
        if (alive) setError(errorMessage(err));
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col">
      <TopBar />
      <div className="flex flex-col gap-4 px-4 pb-8">
        <h1 className="text-center text-5xl font-extrabold text-amber-700">🏆 순위표</h1>
        <p className="text-center text-xl text-slate-500">점수가 높은 친구 20명이에요.</p>

        {!rows && !error && <Notice emoji="⏳">순위를 불러오고 있어요…</Notice>}
        {error && <Notice emoji="😢" tone="error">{error}</Notice>}
        {rows && rows.length === 0 && <Notice emoji="🌱">아직 기록이 없어요. 첫 번째 주인공이 되어 볼까요?</Notice>}

        {rows && rows.length > 0 && (
          <ol className="flex flex-col gap-3">
            {rows.map((r, i) => {
              const mine = me === r.nickname;
              return (
                <li
                  key={r.nickname}
                  className={`flex min-h-16 items-center gap-4 rounded-3xl border-4 px-5 py-3 text-2xl font-bold ${
                    mine ? "border-green-400 bg-green-100" : i < 3 ? "border-yellow-300 bg-yellow-50" : "border-slate-200 bg-white"
                  }`}
                >
                  <span className="w-14 text-center text-3xl">{MEDALS[i] ?? `${i + 1}`}</span>
                  <span className="flex-1 truncate text-3xl">
                    {r.nickname}
                    {mine && <span className="ml-2 text-xl text-green-700">(나)</span>}
                  </span>
                  <span className="text-3xl font-extrabold text-amber-700">{r.total}점</span>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </main>
  );
}
