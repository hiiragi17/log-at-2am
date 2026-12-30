import { nightPublicSchema } from "@/nights/schema";
import sample from "@/nights/sample/public.json";
import { Duty } from "./Duty";

// 今は作り物の見本の夜だけ。非公開のデータ (secret.json) は読み込まない
const night = nightPublicSchema.parse(sample);

export default function NightPage() {
  return <Duty night={night} />;
}
