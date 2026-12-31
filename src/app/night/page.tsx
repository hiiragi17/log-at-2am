import { requireUser } from "@/lib/supabase/auth";
import { loadNight } from "@/nights/load";
import { Duty } from "./Duty";

// 夜はビルド時ではなく、開くたびに読む
export const dynamic = "force-dynamic";

export default async function NightPage() {
  await requireUser();
  // 画面に渡すのは公開側だけ。secret は渡さない
  const { night, version } = await loadNight();
  return <Duty night={night} version={version} />;
}
