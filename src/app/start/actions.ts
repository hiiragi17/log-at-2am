"use server";

import { writeProfile } from "@/lib/records";
import { requireUser } from "@/lib/supabase/auth";

export async function saveMyProfile(profile: unknown) {
  const user = await requireUser();
  return { ok: user ? await writeProfile(user, profile) : true };
}
