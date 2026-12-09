import { notFound } from "next/navigation";
import Practice from "@/components/practice/Practice";
import { getActivity, STAGES } from "@/lib/stages";

// 단계·활동 조합은 정해져 있으므로 빌드 때 모두 미리 만든다
export function generateStaticParams() {
  return STAGES.flatMap((s) => s.activities.map((a) => ({ stage: String(s.stage), activity: a.id })));
}

export default async function Page({ params }: PageProps<"/practice/[stage]/[activity]">) {
  const { stage, activity } = await params;
  const n = Number(stage);
  if (!Number.isInteger(n) || !getActivity(n, activity)) notFound();
  return <Practice stage={n} activity={activity} />;
}
