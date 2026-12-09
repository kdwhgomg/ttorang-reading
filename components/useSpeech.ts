"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type SpeechStatus = "checking" | "ok" | "none";

function findKoreanVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang.toLowerCase().replace("_", "-").startsWith("ko")) ?? null;
}

/**
 * 🔊 소리 내어 읽어 주기 (window.speechSynthesis, ko-KR, 속도 0.8)
 * status 가 "none" 이면 한국어 목소리가 없는 것 → "선생님과 함께 읽어요" 안내
 */
export function useSpeech() {
  const [status, setStatus] = useState<SpeechStatus>("checking");
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      const t = setTimeout(() => setStatus("none"), 0);
      return () => clearTimeout(t);
    }
    const synth = window.speechSynthesis;
    const check = () => {
      const voice = findKoreanVoice();
      voiceRef.current = voice;
      if (voice) setStatus("ok");
      else if (synth.getVoices().length > 0) setStatus("none");
    };
    const first = setTimeout(check, 0);
    // 목소리 목록이 늦게 오는 브라우저가 있어서 조금 기다린다
    const giveUp = setTimeout(() => setStatus((s) => (s === "checking" ? "none" : s)), 3000);
    synth.addEventListener("voiceschanged", check);
    return () => {
      clearTimeout(first);
      clearTimeout(giveUp);
      synth.removeEventListener("voiceschanged", check);
      synth.cancel();
    };
  }, []);

  /** 읽어 주고, 다 읽으면(또는 읽을 수 없으면) 끝나는 Promise */
  const speak = useCallback((text: string): Promise<void> => {
    return new Promise((resolve) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window) || !voiceRef.current) {
        resolve();
        return;
      }
      const synth = window.speechSynthesis;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "ko-KR";
      u.rate = 0.8;
      u.voice = voiceRef.current;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(safety);
        resolve();
      };
      // onend 가 오지 않는 브라우저를 위한 안전장치
      const safety = setTimeout(finish, 1500 + Array.from(text).length * 450);
      u.onend = finish;
      u.onerror = finish;
      synth.speak(u);
    });
  }, []);

  const cancel = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  return { status, speak, cancel };
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
