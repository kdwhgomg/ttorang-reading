// 단계와 활동 목록 (화면과 서버가 함께 쓴다)

export type Activity = { id: string; title: string; emoji: string };
export type Stage = { stage: number; title: string; emoji: string; color: string; activities: Activity[] };

export const STAGES: Stage[] = [
  {
    stage: 1,
    title: "자음",
    emoji: "🐻",
    color: "bg-rose-100 border-rose-300",
    activities: [
      { id: "order", title: "순서대로", emoji: "➡️" },
      { id: "random", title: "무작위", emoji: "🎲" },
      { id: "words", title: "자음 낱말", emoji: "🦋" },
    ],
  },
  {
    stage: 2,
    title: "모음",
    emoji: "🐰",
    color: "bg-orange-100 border-orange-300",
    activities: [
      { id: "order", title: "순서대로", emoji: "➡️" },
      { id: "random", title: "무작위", emoji: "🎲" },
      { id: "words", title: "모음 낱말", emoji: "🥒" },
    ],
  },
  {
    stage: 3,
    title: "음절표",
    emoji: "🐢",
    color: "bg-yellow-100 border-yellow-300",
    activities: [
      { id: "row", title: "가로 따라 읽기", emoji: "↔️" },
      { id: "column", title: "세로 따라 읽기", emoji: "↕️" },
      { id: "random", title: "무작위 음절", emoji: "🎲" },
    ],
  },
  {
    stage: 4,
    title: "복잡한 모음",
    emoji: "🐸",
    color: "bg-lime-100 border-lime-300",
    activities: [
      { id: "order", title: "하나씩", emoji: "☝️" },
      { id: "random", title: "무작위", emoji: "🎲" },
      { id: "words", title: "복잡한 모음 낱말", emoji: "🐜" },
    ],
  },
  {
    stage: 5,
    title: "받침",
    emoji: "🐳",
    color: "bg-sky-100 border-sky-300",
    activities: [
      { id: "batchim", title: "받침별", emoji: "🧱" },
      { id: "random", title: "무작위", emoji: "🎲" },
      { id: "words", title: "받침 낱말", emoji: "🍚" },
    ],
  },
  {
    stage: 6,
    title: "낱말 종합",
    emoji: "🦄",
    color: "bg-violet-100 border-violet-300",
    activities: [{ id: "mixed", title: "낱말 무작위", emoji: "🎁" }],
  },
  {
    stage: 7,
    title: "문장",
    emoji: "🦉",
    color: "bg-pink-100 border-pink-300",
    activities: [{ id: "sentences", title: "문장 따라 읽기", emoji: "📖" }],
  },
];

export function getStage(stage: number): Stage | undefined {
  return STAGES.find((s) => s.stage === stage);
}

export function getActivity(stage: number, activity: string): Activity | undefined {
  return getStage(stage)?.activities.find((a) => a.id === activity);
}

/** 낱말 카드를 쓰는 단계 (선생님이 등록할 수 있는 낱말 단계) */
export const WORD_STAGES = [1, 2, 4, 5] as const;
/** 문장 카드를 쓰는 단계 */
export const SENTENCE_STAGE = 7;

export const POINTS = { good: 10, retry: 2 } as const;

export const NICKNAME_STORAGE_KEY = "ttorang-nickname";
