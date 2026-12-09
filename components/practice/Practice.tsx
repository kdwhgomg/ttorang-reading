"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, errorMessage, type Card, type StudentInfo } from "@/lib/client-api";
import { getActivity, getStage, NICKNAME_STORAGE_KEY } from "@/lib/stages";
import { loadItem } from "@/lib/storage";
import { Notice, ScoreBadge, TopBar } from "../ui";
import { useSpeech, wait } from "../useSpeech";
import { buildDeck, needsCards, type DeckItem } from "./deck";

type Phase = "loading" | "ready" | "done" | "no-name" | "error";
type Speed = "slow" | "normal";

export default function Practice({ stage, activity }: { stage: number; activity: string }) {
  const stageInfo = getStage(stage)!;
  const activityInfo = getActivity(stage, activity)!;

  const [phase, setPhase] = useState<Phase>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [nickname, setNickname] = useState<string | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [deck, setDeck] = useState<DeckItem[]>([]);
  const [index, setIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [cheer, setCheer] = useState<string | null>(null);
  const [goodInRound, setGoodInRound] = useState(0);
  const [speed, setSpeed] = useState<Speed>("slow");

  const speech = useSpeech();

  // 처음: 별명 확인 → 점수와 카드 불러오기
  useEffect(() => {
    let alive = true;
    const name = loadItem(NICKNAME_STORAGE_KEY);
    (async () => {
      await wait(0);
      if (!alive) return;
      if (!name) {
        setPhase("no-name");
        return;
      }
      setNickname(name);
      try {
        const [info, cardRes] = await Promise.all([
          api<StudentInfo>("/api/students", { method: "POST", body: JSON.stringify({ nickname: name }) }),
          needsCards(stage, activity)
            ? api<{ cards: Card[] }>(`/api/cards?stage=${stage}`)
            : Promise.resolve({ cards: [] as Card[] }),
        ]);
        if (!alive) return;
        setTotal(info.total);
        setCards(cardRes.cards);
        setDeck(buildDeck(stage, activity, cardRes.cards));
        setPhase("ready");
      } catch (err) {
        if (!alive) return;
        setLoadError(errorMessage(err));
        setPhase("error");
      }
    })();
    return () => {
      alive = false;
    };
  }, [stage, activity]);

  const current = deck[index];

  async function rate(result: "good" | "retry") {
    if (!current || !nickname || saving) return;
    setSaving(true);
    setSaveError(null);
    speech.cancel();
    try {
      const res = await api<{ points: number; total: number }>("/api/logs", {
        method: "POST",
        body: JSON.stringify({ nickname, stage, activity, item: current.item, result }),
      });
      setTotal(res.total);
      if (result === "good") setGoodInRound((n) => n + 1);
      setCheer(result === "good" ? `🎉 잘했어요! +${res.points}점` : `💪 좋아요, 또 해 봐요! +${res.points}점`);
      await wait(900);
      setCheer(null);
      if (index + 1 >= deck.length) setPhase("done");
      else setIndex(index + 1);
    } catch (err) {
      setSaveError(`${errorMessage(err)} (한 번 더 눌러 주세요)`);
    } finally {
      setSaving(false);
    }
  }

  function restart() {
    setDeck(buildDeck(stage, activity, cards));
    setIndex(0);
    setGoodInRound(0);
    setPhase("ready");
  }

  const title = `${stageInfo.emoji} ${stage}단계 ${activityInfo.title}`;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col">
      <TopBar title={<span className="hidden sm:inline">{title}</span>} right={<ScoreBadge total={total} />} />
      <h1 className="px-4 text-center text-3xl font-extrabold text-slate-700 sm:hidden">{title}</h1>

      <div className="flex flex-1 flex-col gap-4 px-4 pb-6 pt-2">
        {speech.status === "none" && (
          <Notice emoji="🧑‍🏫">여기서는 소리가 안 나와요. 선생님과 함께 읽어요!</Notice>
        )}

        {phase === "loading" && <Notice emoji="⏳">카드를 준비하고 있어요…</Notice>}

        {phase === "no-name" && (
          <Notice emoji="✏️">
            먼저 처음 화면에서 별명을 써 주세요.
            <Link href="/" className="mx-auto mt-4 flex min-h-14 w-fit items-center rounded-2xl bg-amber-400 px-6 text-2xl font-extrabold text-slate-900">
              처음 화면으로 가기
            </Link>
          </Notice>
        )}

        {phase === "error" && (
          <Notice emoji="😢" tone="error">
            {loadError}
            <button onClick={() => location.reload()} className="mx-auto mt-4 block min-h-14 rounded-2xl bg-white px-6 text-2xl font-extrabold text-slate-800">
              다시 해 보기 🔄
            </button>
          </Notice>
        )}

        {phase === "ready" && deck.length === 0 && (
          <Notice emoji="📭">아직 카드가 없어요. 선생님께 말해 주세요.</Notice>
        )}

        {phase === "ready" && current && (
          <>
            <Progress index={index} count={deck.length} />

            <CardView
              key={`${current.key}-${index}`}
              item={current}
              speak={speech.speak}
              cancel={speech.cancel}
              canSpeak={speech.status === "ok"}
              speed={speed}
              onSpeed={setSpeed}
            />

            {cheer && (
              <div role="status" className="text-center text-4xl font-extrabold text-green-600">
                {cheer}
              </div>
            )}
            {saveError && <Notice emoji="😢" tone="error">{saveError}</Notice>}

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => rate("good")}
                disabled={saving}
                className="flex min-h-24 flex-col items-center justify-center rounded-3xl border-4 border-green-400 bg-green-100 text-2xl font-extrabold text-green-900 shadow active:scale-95 disabled:opacity-60"
              >
                <span className="text-5xl" aria-hidden>⭕</span>
                잘 읽었어요
              </button>
              <button
                onClick={() => rate("retry")}
                disabled={saving}
                className="flex min-h-24 flex-col items-center justify-center rounded-3xl border-4 border-orange-300 bg-orange-100 text-2xl font-extrabold text-orange-900 shadow active:scale-95 disabled:opacity-60"
              >
                <span className="text-5xl" aria-hidden>🔺</span>
                다시 해 볼래요
              </button>
            </div>
          </>
        )}

        {phase === "done" && (
          <div className="flex flex-col items-center gap-5 rounded-3xl border-4 border-green-300 bg-white p-8 text-center">
            <div className="text-8xl" aria-hidden>🏅</div>
            <p className="text-4xl font-extrabold">다 읽었어요! 최고예요!</p>
            <p className="text-2xl font-bold text-slate-600">
              ⭕ {goodInRound}개 / 전체 {deck.length}개
            </p>
            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
              <button onClick={restart} className="min-h-16 rounded-2xl bg-amber-400 text-2xl font-extrabold text-slate-900 active:scale-95">
                🔄 한 번 더 하기
              </button>
              <Link href="/" className="flex min-h-16 items-center justify-center rounded-2xl bg-sky-400 text-2xl font-extrabold text-white active:scale-95">
                🗺️ 다른 활동 고르기
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function Progress({ index, count }: { index: number; count: number }) {
  const percent = Math.round(((index + 1) / count) * 100);
  return (
    <div className="flex items-center gap-3" aria-label={`${count}개 중 ${index + 1}번째`}>
      <div className="h-5 flex-1 overflow-hidden rounded-full bg-amber-100">
        <div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${percent}%` }} />
      </div>
      <span className="text-2xl font-extrabold text-slate-600">
        {index + 1} / {count}
      </span>
    </div>
  );
}

type CardViewProps = {
  item: DeckItem;
  speak: (text: string) => Promise<void>;
  cancel: () => void;
  canSpeak: boolean;
  speed: Speed;
  onSpeed: (s: Speed) => void;
};

const cardBox = "flex flex-col items-center justify-center gap-4 rounded-[2.5rem] border-4 border-amber-200 bg-white p-6 shadow-md";

function SpeakButton({ onClick, label = "🔊 들어 보기", disabled = false }: { onClick: () => void; label?: string; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-disabled={disabled}
      className="min-h-16 rounded-2xl border-4 border-sky-300 bg-sky-100 px-6 text-2xl font-extrabold text-sky-900 active:scale-95 disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:active:scale-100"
    >
      {label}
    </button>
  );
}

function CardView(props: CardViewProps) {
  const { item, speak, canSpeak } = props;
  switch (item.type) {
    case "letter":
      return (
        <div className={`${cardBox} min-h-80`}>
          <div className="text-[10rem] font-extrabold leading-none text-slate-900 sm:text-[12rem]">{item.big}</div>
          {item.label && <div className="text-4xl font-bold text-slate-600">{item.label}</div>}
          <SpeakButton onClick={() => void speak(item.speak)} disabled={!canSpeak} />
        </div>
      );
    case "word":
      return (
        <div className={`${cardBox} min-h-80`}>
          {item.emoji && <div className="text-7xl" aria-hidden>{item.emoji}</div>}
          <div className="max-w-full break-keep text-center text-7xl font-extrabold leading-tight text-slate-900 [overflow-wrap:anywhere] sm:text-8xl">
            {item.text}
          </div>
          <SpeakButton onClick={() => void speak(item.text)} disabled={!canSpeak} />
        </div>
      );
    case "line":
      return <LineCard {...props} item={item} />;
    case "batchim":
      return <BatchimCard {...props} item={item} />;
    case "sentence":
      return <SentenceCard {...props} item={item} />;
  }
}

/** 순서대로 하나씩 강조하며 읽어 주는 공통 재생기 */
function usePlayer(count: number, cancel: () => void) {
  const [active, setActive] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const runRef = useRef(0);

  useEffect(
    () => () => {
      runRef.current++;
      cancel();
    },
    [cancel],
  );

  const play = useCallback(
    async (step: (i: number) => Promise<void>, onStart?: () => void) => {
      const run = ++runRef.current;
      setPlaying(true);
      onStart?.();
      for (let i = 0; i < count; i++) {
        if (runRef.current !== run) return;
        setActive(i);
        await step(i);
      }
      if (runRef.current !== run) return;
      setPlaying(false);
      setActive(null);
    },
    [count],
  );

  const stop = useCallback(() => {
    runRef.current++;
    cancel();
    setPlaying(false);
    setActive(null);
  }, [cancel]);

  return { active, setActive, playing, play, stop };
}

/** 3단계: 한 칸씩 차례로 강조되는 음절표 한 줄 */
function LineCard({ item, speak, cancel, canSpeak }: CardViewProps & { item: Extract<DeckItem, { type: "line" }> }) {
  const player = usePlayer(item.cells.length, cancel);

  const step = async (i: number) => {
    if (canSpeak) {
      await speak(item.cells[i]);
      await wait(350);
    } else {
      await wait(1100);
    }
  };

  return (
    <div className={cardBox}>
      <div className="text-3xl font-extrabold text-slate-500">{item.title}</div>
      <div className="grid w-full grid-cols-5 gap-2">
        {item.cells.map((c, i) => {
          const on = player.active === i;
          return (
            <button
              key={c}
              onClick={() => {
                player.stop();
                player.setActive(i);
                void speak(c);
              }}
              className={`flex aspect-square items-center justify-center rounded-2xl border-4 text-7xl font-extrabold transition-all ${
                on ? "scale-105 border-amber-500 bg-yellow-200 text-slate-900" : "border-slate-200 bg-slate-50 text-slate-800"
              }`}
              aria-label={c}
            >
              {c}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {player.playing ? (
          <SpeakButton onClick={player.stop} label="⏹ 멈추기" />
        ) : (
          <SpeakButton onClick={() => void player.play(step)} label="▶ 한 칸씩 따라 읽기" />
        )}
      </div>
      <p className="text-xl text-slate-500">글자를 누르면 그 글자만 들을 수 있어요.</p>
    </div>
  );
}

/** 5단계: 가 + ㄱ = 각 */
function BatchimCard({ item, speak, cancel, canSpeak }: CardViewProps & { item: Extract<DeckItem, { type: "batchim" }> }) {
  const player = usePlayer(item.examples.length, cancel);
  const step = async (i: number) => {
    if (canSpeak) {
      await speak(item.examples[i]);
      await wait(350);
    } else {
      await wait(1100);
    }
  };

  return (
    <div className={cardBox}>
      <div className="text-3xl font-extrabold text-slate-500">{item.jong} 받침</div>
      <div className="flex flex-wrap items-center justify-center gap-3 text-7xl font-extrabold sm:text-8xl">
        <span>{item.base}</span>
        <span className="text-sky-500">+</span>
        <span className="text-rose-500">{item.jong}</span>
        <span className="text-sky-500">=</span>
        <span className="rounded-3xl bg-yellow-200 px-4">{item.result}</span>
      </div>
      <div className="grid w-full grid-cols-5 gap-2">
        {item.examples.map((c, i) => (
          <button
            key={c}
            onClick={() => {
              player.stop();
              player.setActive(i);
              void speak(c);
            }}
            className={`flex aspect-square items-center justify-center rounded-2xl border-4 text-7xl font-extrabold transition-all ${
              player.active === i ? "scale-105 border-amber-500 bg-yellow-200" : "border-slate-200 bg-slate-50"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      {player.playing ? (
        <SpeakButton onClick={player.stop} label="⏹ 멈추기" />
      ) : (
        <SpeakButton onClick={() => void player.play(step)} label="▶ 하나씩 따라 읽기" />
      )}
    </div>
  );
}

/** 7단계: ∨ 띄어 읽기 표시 + 어절이 하나씩 밝아지는 따라 읽기 */
function SentenceCard({ item, speak, cancel, canSpeak, speed, onSpeed }: CardViewProps & { item: Extract<DeckItem, { type: "sentence" }> }) {
  const words = useMemo(() => item.text.split(" ").filter(Boolean), [item.text]);
  const player = usePlayer(words.length, cancel);
  const [lit, setLit] = useState<number>(words.length); // 밝게 보이는 어절 수

  const step = async (i: number) => {
    setLit(i + 1);
    if (canSpeak) {
      await speak(words[i]);
      await wait(speed === "slow" ? 900 : 250);
    } else {
      await wait(speed === "slow" ? 1600 : 900);
    }
  };

  return (
    <div className={cardBox}>
      <div className="flex w-full items-center justify-between">
        <span className="rounded-full bg-pink-100 px-4 py-1 text-xl font-bold text-pink-800">수준 {item.level}</span>
        {item.emoji && <span className="text-6xl" aria-hidden>{item.emoji}</span>}
      </div>

      <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-4 py-4 text-center" aria-label={item.text}>
        {words.map((w, i) => {
          const isActive = player.active === i;
          const isLit = i < lit;
          return (
            <span key={`${w}-${i}`} className="flex items-center gap-2">
              <span
                className={`max-w-full break-keep rounded-2xl px-2 [overflow-wrap:anywhere] text-7xl font-extrabold leading-tight transition-all duration-300 ${
                  isActive ? "bg-yellow-200 text-slate-900" : isLit ? "text-slate-900" : "text-slate-300"
                }`}
              >
                {w}
              </span>
              {i < words.length - 1 && (
                <span className="text-5xl font-bold text-pink-400" aria-hidden>
                  ∨
                </span>
              )}
            </span>
          );
        })}
      </p>

      <div className="flex flex-wrap justify-center gap-3" role="group" aria-label="빠르기">
        {(["slow", "normal"] as const).map((s) => (
          <button
            key={s}
            onClick={() => onSpeed(s)}
            aria-pressed={speed === s}
            className={`min-h-14 rounded-2xl border-4 px-5 text-2xl font-bold active:scale-95 ${
              speed === s ? "border-violet-400 bg-violet-200 text-violet-900" : "border-slate-200 bg-white text-slate-500"
            }`}
          >
            {s === "slow" ? "🐢 천천히" : "🐇 보통"}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {player.playing ? (
          <SpeakButton
            onClick={() => {
              player.stop();
              setLit(words.length);
            }}
            label="⏹ 멈추기"
          />
        ) : (
          <SpeakButton onClick={() => void player.play(step, () => setLit(0))} label="▶ 따라 읽기" />
        )}
        <SpeakButton
          onClick={() => {
            player.stop();
            setLit(words.length);
            void speak(item.text);
          }}
          label="🔊 문장 듣기"
          disabled={!canSpeak}
        />
      </div>
    </div>
  );
}
