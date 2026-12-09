"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, ApiError, errorMessage, type Card } from "@/lib/client-api";
import { getStage, SENTENCE_STAGE, WORD_STAGES } from "@/lib/stages";
import { Notice } from "../ui";

const CARD_STAGES = [...WORD_STAGES, SENTENCE_STAGE];

type Form = { stage: number; level: number; text: string; emoji: string };
const emptyForm = (stage: number): Form => ({ stage, level: 1, text: "", emoji: "" });

const inputClass = "min-h-14 rounded-2xl border-4 border-slate-300 px-3 text-xl focus:border-sky-400 focus:outline-none";

export default function CardManager({ code, onUnauthorized }: { code: string; onUnauthorized: () => void }) {
  const [stage, setStage] = useState<number>(1);
  const [cards, setCards] = useState<Card[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [form, setForm] = useState<Form>(emptyForm(1));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "info" | "error"; text: string } | null>(null);

  const headers = { "x-teacher-code": code };

  const load = useCallback(async (s: number) => {
    setCards(null);
    setLoadError(null);
    try {
      const res = await api<{ cards: Card[] }>(`/api/cards?stage=${s}`);
      setCards(res.cards);
    } catch (err) {
      setLoadError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void load(stage), 0);
    return () => clearTimeout(t);
  }, [stage, load]);

  function handleError(err: unknown) {
    if (err instanceof ApiError && err.status === 401) {
      onUnauthorized();
      return;
    }
    setMessage({ tone: "error", text: errorMessage(err) });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const body = JSON.stringify({
      stage: form.stage,
      level: form.level,
      text: form.text,
      emoji: form.emoji,
    });
    try {
      if (editingId) {
        await api(`/api/cards/${editingId}`, { method: "PATCH", headers, body });
        setMessage({ tone: "info", text: "카드를 고쳤어요." });
      } else {
        await api("/api/cards", { method: "POST", headers, body });
        setMessage({ tone: "info", text: "카드를 등록했어요." });
      }
      setEditingId(null);
      setForm(emptyForm(form.stage));
      if (form.stage !== stage) setStage(form.stage);
      else await load(stage);
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  }

  function startEdit(card: Card) {
    setEditingId(card.id);
    setForm({ stage: card.stage, level: card.level, text: card.text, emoji: card.emoji ?? "" });
    setMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(card: Card) {
    if (!window.confirm(`"${card.text}" 카드를 지울까요?`)) return;
    setBusy(true);
    setMessage(null);
    try {
      await api(`/api/cards/${card.id}`, { method: "DELETE", headers });
      if (editingId === card.id) {
        setEditingId(null);
        setForm(emptyForm(stage));
      }
      setMessage({ tone: "info", text: "카드를 지웠어요." });
      await load(stage);
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  }

  const isSentence = form.stage === SENTENCE_STAGE;

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={onSubmit} className="flex flex-col gap-3 rounded-3xl border-4 border-slate-200 bg-white p-5">
        <h2 className="text-2xl font-extrabold">{editingId ? "✏️ 카드 고치기" : "➕ 새 카드 등록"}</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-[1fr_1fr_3fr_1fr]">
          <label className="flex flex-col gap-1 text-lg font-bold">
            단계
            <select className={inputClass} value={form.stage} onChange={(e) => setForm({ ...form, stage: Number(e.target.value) })}>
              {CARD_STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}단계 {getStage(s)?.title}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-lg font-bold">
            수준
            <select className={inputClass} value={form.level} onChange={(e) => setForm({ ...form, level: Number(e.target.value) })}>
              {[1, 2, 3, 4, 5].map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="col-span-2 flex flex-col gap-1 text-lg font-bold md:col-span-1">
            {isSentence ? "문장 (60자까지, 띄어쓰기대로 ∨ 표시)" : "낱말 (20자까지)"}
            <input
              className={inputClass}
              value={form.text}
              maxLength={isSentence ? 60 : 20}
              onChange={(e) => setForm({ ...form, text: e.target.value })}
              placeholder={isSentence ? "나비가 날아요" : "나비"}
              required
            />
          </label>
          <label className="col-span-2 flex flex-col gap-1 text-lg font-bold md:col-span-1">
            이모지
            <input className={inputClass} value={form.emoji} maxLength={16} onChange={(e) => setForm({ ...form, emoji: e.target.value })} placeholder="🦋" />
          </label>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-14 rounded-2xl bg-sky-500 px-6 text-xl font-bold text-white disabled:opacity-60">
            {editingId ? "고친 내용 저장" : "등록하기"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm(stage));
              }}
              className="min-h-14 rounded-2xl border-4 border-slate-200 px-6 text-xl font-bold text-slate-600"
            >
              취소
            </button>
          )}
        </div>
        {message && (
          <p role="status" className={`text-lg font-bold ${message.tone === "error" ? "text-red-600" : "text-green-700"}`}>
            {message.text}
          </p>
        )}
      </form>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="단계 고르기">
        {CARD_STAGES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={stage === s}
            onClick={() => {
              setStage(s);
              if (!editingId) setForm(emptyForm(s));
            }}
            className={`min-h-14 rounded-2xl border-4 px-4 text-lg font-bold ${
              stage === s ? "border-amber-400 bg-amber-100" : "border-slate-200 bg-white text-slate-500"
            }`}
          >
            {s}단계 {getStage(s)?.title}
          </button>
        ))}
      </div>

      {!cards && !loadError && <Notice emoji="⏳">카드를 불러오고 있어요…</Notice>}
      {loadError && <Notice emoji="😢" tone="error">{loadError}</Notice>}
      {cards && cards.length === 0 && <Notice emoji="📭">이 단계에는 아직 카드가 없어요.</Notice>}

      {cards && cards.length > 0 && (
        <div className="overflow-x-auto rounded-3xl border-4 border-slate-200 bg-white">
          <table className="w-full text-left text-lg">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3">이모지</th>
                <th className="px-4 py-3">글자</th>
                <th className="px-4 py-3">수준</th>
                <th className="px-4 py-3 text-right">관리</th>
              </tr>
            </thead>
            <tbody>
              {cards.map((c) => (
                <tr key={c.id} className={`border-t border-slate-100 ${editingId === c.id ? "bg-sky-50" : ""}`}>
                  <td className="px-4 py-2 text-3xl">{c.emoji}</td>
                  <td className="px-4 py-2 text-xl font-bold">{c.text}</td>
                  <td className="px-4 py-2">{c.level}</td>
                  <td className="px-4 py-2">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => startEdit(c)} disabled={busy} className="min-h-14 rounded-xl border-4 border-sky-200 px-4 font-bold text-sky-800">
                        수정
                      </button>
                      <button onClick={() => void remove(c)} disabled={busy} className="min-h-14 rounded-xl border-4 border-red-200 px-4 font-bold text-red-700">
                        삭제
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
