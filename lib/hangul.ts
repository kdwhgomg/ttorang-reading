// 자모와 음절은 DB가 아니라 여기서 만든다.
// 음절 = 0xAC00 + (초성 * 21 + 중성) * 28 + 종성

export const CHO = [
  "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ",
  "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
] as const;

export const JUNG = [
  "ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ", "ㅗ", "ㅘ", "ㅙ",
  "ㅚ", "ㅛ", "ㅜ", "ㅝ", "ㅞ", "ㅟ", "ㅠ", "ㅡ", "ㅢ", "ㅣ",
] as const;

export const JONG = [
  "", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ",
  "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
] as const;

/** 초성·중성·(종성) 글자로 음절 하나를 만든다. 예: compose("ㄱ","ㅏ","ㄱ") → "각" */
export function compose(cho: string, jung: string, jong = ""): string {
  const c = CHO.indexOf(cho as (typeof CHO)[number]);
  const j = JUNG.indexOf(jung as (typeof JUNG)[number]);
  const t = JONG.indexOf(jong as (typeof JONG)[number]);
  if (c < 0 || j < 0 || t < 0) throw new Error(`조합할 수 없는 자모: ${cho} ${jung} ${jong}`);
  return String.fromCharCode(0xac00 + (c * 21 + j) * 28 + t);
}

/** 받침 없는 음절에 받침을 붙인다. 예: addBatchim("가","ㄱ") → "각" */
export function addBatchim(syllable: string, jong: string): string {
  const code = syllable.charCodeAt(0) - 0xac00;
  const t = JONG.indexOf(jong as (typeof JONG)[number]);
  if (code < 0 || code > 11171 || code % 28 !== 0 || t < 0) {
    throw new Error(`받침을 붙일 수 없음: ${syllable} ${jong}`);
  }
  return String.fromCharCode(0xac00 + code + t);
}

export type Consonant = { char: string; name: string; sound: string };
export type Vowel = { char: string; sound: string };

// 기본 자음 14개: 이름과 소리(ㅡ를 붙여 읽는 소리)
const CONSONANT_NAMES: [string, string][] = [
  ["ㄱ", "기역"], ["ㄴ", "니은"], ["ㄷ", "디귿"], ["ㄹ", "리을"], ["ㅁ", "미음"],
  ["ㅂ", "비읍"], ["ㅅ", "시옷"], ["ㅇ", "이응"], ["ㅈ", "지읒"], ["ㅊ", "치읓"],
  ["ㅋ", "키읔"], ["ㅌ", "티읕"], ["ㅍ", "피읖"], ["ㅎ", "히읗"],
];

export const CONSONANTS: Consonant[] = CONSONANT_NAMES.map(([char, name]) => ({
  char,
  name,
  sound: compose(char, "ㅡ"),
}));

// 모음은 ㅇ을 붙인 소리 음절로 읽는다: ㅏ → 아
const toVowel = (char: string): Vowel => ({ char, sound: compose("ㅇ", char) });

export const BASIC_VOWELS: Vowel[] = ["ㅏ", "ㅑ", "ㅓ", "ㅕ", "ㅗ", "ㅛ", "ㅜ", "ㅠ", "ㅡ", "ㅣ"].map(toVowel);

export const COMPLEX_VOWELS: Vowel[] = ["ㅐ", "ㅔ", "ㅒ", "ㅖ", "ㅘ", "ㅙ", "ㅚ", "ㅝ", "ㅞ", "ㅟ", "ㅢ"].map(toVowel);

/** 대표 받침 7개 */
export const BATCHIM = ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅇ"] as const;

/** 음절표 한 줄(가로): 자음 하나 × 기본 모음 10개. 예: 가 갸 거 겨 … */
export function syllableRow(cho: string): string[] {
  return BASIC_VOWELS.map((v) => compose(cho, v.char));
}

/** 음절표 한 줄(세로): 자음 14개 × 모음 하나. 예: 가 나 다 라 … */
export function syllableColumn(jung: string): string[] {
  return CONSONANTS.map((c) => compose(c.char, jung));
}

/** 배열을 섞은 새 배열 */
export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 무작위 원소 하나 */
export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
