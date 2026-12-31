"use server";

import { revalidatePath } from "next/cache";
import { writeProfile } from "@/lib/records";
import { requireUser } from "@/lib/supabase/auth";

export async function saveMyProfile(profile: unknown) {
  const user = await requireUser();
  const ok = user ? await writeProfile(user, profile) : true;
  // 「戻る」で保存前の画面が出ると、古い姿を端末に書き戻してしまう
  if (ok) revalidatePath("/start");
  return { ok };
}
