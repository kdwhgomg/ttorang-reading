import type { Metadata } from "next";
import Ranking from "@/components/Ranking";

export const metadata: Metadata = { title: "순위표 · 또랑또랑 한글 읽기" };

export default function Page() {
  return <Ranking />;
}
