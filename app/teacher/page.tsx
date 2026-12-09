import type { Metadata } from "next";
import Teacher from "@/components/teacher/Teacher";

export const metadata: Metadata = { title: "선생님 · 또랑또랑 한글 읽기" };

export default function Page() {
  return <Teacher />;
}
