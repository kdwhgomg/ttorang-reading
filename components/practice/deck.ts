// 단계·활동별 카드 묶음 만들기
import type { Card } from "@/lib/client-api";
import {
  addBatchim,
  BASIC_VOWELS,
  BATCHIM,
  COMPLEX_VOWELS,
  compose,
  CONSONANTS,
  pick,
  shuffle,
  syllableColumn,
  syllableRow,
} from "@/lib/hangul";

export type DeckItem =
  | { type: "letter"; key: string; item: string; big: string; label?: string; speak: string }
  | { type: "word"; key: string; item: string; text: string; emoji: string | null }
  | { type: "line"; key: string; item: string; title: string; cells: string[] }
  | { type: "batchim"; key: string; item: string; jong: string; base: string; result: string; examples: string[] }
  | { type: "sentence"; key: string; item: string; text: string; emoji: string | null; level: number };

/** DB 카드가 필요한 활동인가 */
export function needsCards(stage: number, activity: string): boolean {
  return activity === "words" || activity === "mixed" || activity === "sentences" || stage === 6 || stage === 7;
}

const RANDOM_COUNT = 10;
const MIXED_COUNT = 20;

export function buildDeck(stage: number, activity: string, cards: Card[]): DeckItem[] {
  // 낱말·문장 (DB)
  if (activity === "words" || activity === "mixed") {
    const words = shuffle(cards.filter((c) => c.kind === "word"));
    return (activity === "mixed" ? words.slice(0, MIXED_COUNT) : words).map((c) => ({
      type: "word",
      key: c.id,
      item: c.text,
      text: c.text,
      emoji: c.emoji,
    }));
  }
  if (activity === "sentences") {
    return cards
      .filter((c) => c.kind === "sentence")
      .map((c) => ({ type: "sentence", key: c.id, item: c.text, text: c.text, emoji: c.emoji, level: c.level }));
  }

  // 1단계 자음
  if (stage === 1) {
    const list = activity === "random" ? shuffle(CONSONANTS) : CONSONANTS;
    return list.map((c) => ({
      type: "letter",
      key: c.char,
      item: c.char,
      big: c.char,
      label: `${c.name} · 소리 [${c.sound}]`,
      speak: c.name,
    }));
  }

  // 2단계 모음, 4단계 복잡한 모음 (ㅇ을 붙인 소리로 읽는다)
  if (stage === 2 || stage === 4) {
    const base = stage === 2 ? BASIC_VOWELS : COMPLEX_VOWELS;
    const list = activity === "random" ? shuffle(base) : base;
    return list.map((v) => ({ type: "letter", key: v.char, item: v.char, big: v.char, label: `[${v.sound}]`, speak: v.sound }));
  }

  // 3단계 음절표
  if (stage === 3) {
    if (activity === "row") {
      return CONSONANTS.map((c) => {
        const cells = syllableRow(c.char);
        return { type: "line", key: c.char, item: cells.join(""), title: `${c.char} 줄`, cells };
      });
    }
    if (activity === "column") {
      return BASIC_VOWELS.map((v) => {
        const cells = syllableColumn(v.char);
        return { type: "line", key: v.char, item: cells.join(""), title: `${v.char} 줄`, cells };
      });
    }
    return randomSyllables(false);
  }

  // 5단계 받침
  if (stage === 5) {
    if (activity === "batchim") {
      const bases = ["가", "나", "다", "마", "바"];
      return BATCHIM.map((jong) => {
        const examples = bases.map((b) => addBatchim(b, jong));
        return {
          type: "batchim",
          key: jong,
          item: `${jong} 받침 ${examples.join(" ")}`,
          jong,
          base: "가",
          result: examples[0],
          examples,
        };
      });
    }
    return randomSyllables(true);
  }

  return [];
}

function randomSyllables(withBatchim: boolean): DeckItem[] {
  const seen = new Set<string>();
  const out: DeckItem[] = [];
  while (out.length < RANDOM_COUNT) {
    const s = compose(pick(CONSONANTS).char, pick(BASIC_VOWELS).char, withBatchim ? pick(BATCHIM) : "");
    if (seen.has(s)) continue;
    seen.add(s);
    out.push({ type: "letter", key: s, item: s, big: s, speak: s });
  }
  return out;
}
