import { notFound } from "next/navigation";
import { listNights, loadNight } from "@/nights/load";
import { Duty } from "./Duty";
import { requireNight } from "./open";

// 夜はビルド時ではなく、開くたびに読む
export const dynamic = "force-dynamic";

/** ?n=2 で第2夜。指定がなければ第1夜 */
export default async function NightPage({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  const no = Number((await searchParams).n ?? 1);
  const user = await requireNight(no);
  const loaded = await loadNight(no);
  if (!loaded) notFound();
  // 次の夜があるかだけを渡す (題名などは渡さない)
  const hasNext = (await listNights()).some((n) => n.night === no + 1);
  // 画面に渡すのは公開側だけ。secret は渡さない
  return <Duty key={no} no={no} night={loaded.night} version={loaded.version} next={hasNext ? no + 1 : null} owner={user?.userId} par={loaded.secret.clear.par} />;
}
